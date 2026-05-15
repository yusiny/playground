import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

export const mb = (bytes) => bytes / 1024 / 1024;
export const round = (value, digits = 2) => Number(value.toFixed(digits));

export async function loadBrowser(options) {
    return await chromium.launch({
        headless: !options.headful,
        args: ["--js-flags=--expose-gc"],
        channel: "chrome",
    });
}

export async function setupPage(browser, options) {
    const context = await browser.newContext({
        viewport: {
            width: options.width,
            height: options.height,
        },
    });
    const page = await context.newPage();
    const client = await context.newCDPSession(page);

    await client.send("Performance.enable");
    await installProductListMock(page, options.itemCount);

    return { context, page, client };
}

export async function closeMeasuredPage(page, context) {
    await page.unrouteAll({ behavior: "ignoreErrors" }).catch(() => {});
    await context.close();
}

export async function loadCase(page, options) {
    const url = new URL(options.baseUrl);
    url.searchParams.set("mode", String(options.mode));
    url.searchParams.set("itemCount", String(options.itemCount));

    const startedAt = performance.now();
    await page.goto(url.toString(), {
        waitUntil: "domcontentloaded",
        timeout: options.timeout,
    });
    await page.waitForSelector("article", { timeout: options.timeout });
    await page.waitForTimeout(options.settleMs);

    return {
        url: url.toString(),
        loadMs: round(performance.now() - startedAt),
    };
}

export async function runTest(browser, options, scenario) {
    const { context, page, client } = await setupPage(browser, options);

    try {
        const loaded = await loadCase(page, options);

        await collectGarbage(page, client);
        const before = await collectMetrics(page, client);

        const frames = await measureFrameScenario(page, scenario, options);

        await page.waitForTimeout(options.settleMs);
        await collectGarbage(page, client);
        const after = await collectMetrics(page, client);

        return {
            itemCount: options.itemCount,
            mode: options.mode,
            scenario,
            url: loaded.url,
            viewport: `${options.width}x${options.height}`,
            loadMs: loaded.loadMs,
            before,
            after,
            frames,
        };
    } finally {
        await closeMeasuredPage(page, context);
    }
}

/** 부하 테스트를 위해 expanded mock 아이템 리턴 */
export async function installProductListMock(page, itemCount) {
    await page.route("https://dummyjson.com/products?*", async (route) => {
        const response = await route.fetch();
        const data = await response.json();

        await route.fulfill({
            response,
            json: {
                ...data,
                products: expandProducts(data.products ?? [], itemCount),
                total: itemCount,
                limit: itemCount,
                skip: 0,
            },
        });
    });
}

export function expandProducts(products, itemCount) {
    if (!Array.isArray(products) || products.length === 0) return [];
    if (itemCount <= products.length) return products.slice(0, itemCount);

    return Array.from({ length: itemCount }, (_, index) => {
        const product = products[index % products.length];
        const copyIndex = Math.floor(index / products.length);

        if (copyIndex === 0) return product;

        return {
            ...product,
            id: product.id + copyIndex * 100000,
            title: `${product.title} #${copyIndex + 1}`,
        };
    });
}

export async function collectGarbage(page, client) {
    try {
        await client.send("HeapProfiler.collectGarbage");
    } catch {
        await page.evaluate(() => {
            globalThis.gc?.();
        });
    }
}

export async function collectMetrics(page, client) {
    const [pageMetrics, performanceMetrics, domCounters] = await Promise.all([
        page.evaluate(() => {
            const scrollContainer = getScrollContainer();
            const memory = performance.memory
                ? {
                      usedJSHeapSize: performance.memory.usedJSHeapSize,
                      totalJSHeapSize: performance.memory.totalJSHeapSize,
                      jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
                  }
                : null;

            return {
                domElements: document.querySelectorAll("*").length,
                renderedRows: document.querySelectorAll("article").length,
                scrollTop: scrollContainer?.scrollTop ?? 0,
                scrollHeight: scrollContainer?.scrollHeight ?? 0,
                clientHeight: scrollContainer?.clientHeight ?? 0,
                memory,
            };

            function getScrollContainer() {
                const candidates = [
                    ...document.querySelectorAll("main, main *"),
                    document.scrollingElement,
                ].filter(Boolean);

                return candidates
                    .filter(
                        (element) =>
                            element.scrollHeight > element.clientHeight + 8,
                    )
                    .sort(
                        (a, b) =>
                            b.scrollHeight -
                            b.clientHeight -
                            (a.scrollHeight - a.clientHeight),
                    )[0];
            }
        }),
        client.send("Performance.getMetrics"),
        client.send("Memory.getDOMCounters").catch(() => null),
    ]);

    const cdp = Object.fromEntries(
        performanceMetrics.metrics.map((metric) => [metric.name, metric.value]),
    );

    const usedHeapBytes =
        pageMetrics.memory?.usedJSHeapSize ?? cdp.JSHeapUsedSize ?? 0;
    const totalHeapBytes =
        pageMetrics.memory?.totalJSHeapSize ?? cdp.JSHeapTotalSize ?? 0;

    return {
        domElements: pageMetrics.domElements,
        cdpNodes: domCounters?.nodes ?? cdp.Nodes ?? null,
        eventListeners: domCounters?.jsEventListeners ?? null,
        renderedRows: pageMetrics.renderedRows,
        usedHeapMB: round(mb(usedHeapBytes)),
        totalHeapMB: round(mb(totalHeapBytes)),
        scrollTop: round(pageMetrics.scrollTop, 0),
        scrollHeight: round(pageMetrics.scrollHeight, 0),
        clientHeight: round(pageMetrics.clientHeight, 0),
        layoutCount: cdp.LayoutCount ?? null,
        recalcStyleCount: cdp.RecalcStyleCount ?? null,
        layoutDurationMs: cdp.LayoutDuration
            ? round(cdp.LayoutDuration * 1000)
            : null,
        recalcStyleDurationMs: cdp.RecalcStyleDuration
            ? round(cdp.RecalcStyleDuration * 1000)
            : null,
        scriptDurationMs: cdp.ScriptDuration
            ? round(cdp.ScriptDuration * 1000)
            : null,
        taskDurationMs: cdp.TaskDuration
            ? round(cdp.TaskDuration * 1000)
            : null,
    };
}

/** 시나리오에 따른 측정 시도 (idle, scroll) */
export async function measureFrameScenario(page, scenario, options) {
    if (scenario === "idle") {
        return normalizeFrameStats(
            await page.evaluate(runIdleFrameMeasurement, {
                durationMs: options.durationMs,
            }),
        );
    }

    return normalizeFrameStats(
        await page.evaluate(runScrollMeasurement, {
            durationMs: options.durationMs,
            scrollPixels: options.scrollPixels,
            maxScrollRatio: options.maxScrollRatio,
        }),
    );
}

function runIdleFrameMeasurement({ durationMs }) {
    return new Promise((resolve) => {
        const start = performance.now();
        let lastFrameAt = start;
        let frameCount = 0;
        let maxFrameMs = 0;
        let totalFrameMs = 0;
        let over16ms = 0;
        let over33ms = 0;
        let over50ms = 0;
        let estimatedDroppedFrames = 0;

        const frame = (now) => {
            const delta = now - lastFrameAt;

            if (frameCount > 0) {
                totalFrameMs += delta;
                maxFrameMs = Math.max(maxFrameMs, delta);

                if (delta > 16.7) over16ms += 1;
                if (delta > 33.3) over33ms += 1;
                if (delta > 50) over50ms += 1;

                estimatedDroppedFrames += Math.max(
                    0,
                    Math.round(delta / 16.7) - 1,
                );
            }

            frameCount += 1;
            lastFrameAt = now;

            if (now - start < durationMs) {
                requestAnimationFrame(frame);
                return;
            }

            const elapsedMs = now - start;
            const measuredFrames = Math.max(0, frameCount - 1);

            resolve({
                elapsedMs,
                frameCount: measuredFrames,
                fps: measuredFrames / (elapsedMs / 1000),
                avgFrameMs:
                    measuredFrames > 0 ? totalFrameMs / measuredFrames : 0,
                maxFrameMs,
                over16ms,
                over33ms,
                over50ms,
                estimatedDroppedFrames,
            });
        };

        requestAnimationFrame(frame);
    });
}

function runScrollMeasurement({ durationMs, scrollPixels, maxScrollRatio }) {
    const container = (() => {
        const candidates = [
            ...document.querySelectorAll("main, main *"),
            document.scrollingElement,
        ].filter(Boolean);

        return candidates
            .filter(
                (element) => element.scrollHeight > element.clientHeight + 8,
            )
            .sort(
                (a, b) =>
                    b.scrollHeight -
                    b.clientHeight -
                    (a.scrollHeight - a.clientHeight),
            )[0];
    })();

    if (!container) {
        throw new Error("Scrollable container was not found.");
    }

    return new Promise((resolve) => {
        const start = performance.now();
        let lastFrameAt = start;
        let frameCount = 0;
        let maxFrameMs = 0;
        let totalFrameMs = 0;
        let over16ms = 0;
        let over33ms = 0;
        let over50ms = 0;
        let estimatedDroppedFrames = 0;

        const tickMs = 16;
        const scrollStep = scrollPixels / (durationMs / tickMs);
        let direction = 1;

        const scrollTimer = setInterval(() => {
            const maxScrollTop =
                Math.max(0, container.scrollHeight - container.clientHeight) *
                maxScrollRatio;

            if (container.scrollTop >= maxScrollTop) {
                direction = -1;
            } else if (container.scrollTop <= 0) {
                direction = 1;
            }

            container.scrollTop = Math.min(
                maxScrollTop,
                Math.max(0, container.scrollTop + scrollStep * direction),
            );
        }, tickMs);

        const frame = (now) => {
            const delta = now - lastFrameAt;

            if (frameCount > 0) {
                totalFrameMs += delta;
                maxFrameMs = Math.max(maxFrameMs, delta);

                if (delta > 16.7) over16ms += 1;
                if (delta > 33.3) over33ms += 1;
                if (delta > 50) over50ms += 1;

                estimatedDroppedFrames += Math.max(
                    0,
                    Math.round(delta / 16.7) - 1,
                );
            }

            frameCount += 1;
            lastFrameAt = now;

            if (now - start < durationMs) {
                requestAnimationFrame(frame);
                return;
            }

            clearInterval(scrollTimer);

            const elapsedMs = now - start;
            const measuredFrames = Math.max(0, frameCount - 1);

            resolve({
                elapsedMs,
                frameCount: measuredFrames,
                fps: measuredFrames / (elapsedMs / 1000),
                avgFrameMs:
                    measuredFrames > 0 ? totalFrameMs / measuredFrames : 0,
                maxFrameMs,
                over16ms,
                over33ms,
                over50ms,
                estimatedDroppedFrames,
                finalScrollTop: container.scrollTop,
                finalScrollHeight: container.scrollHeight,
            });
        };

        requestAnimationFrame(frame);
    });
}

export function normalizeFrameStats(stats) {
    return {
        elapsedMs: round(stats.elapsedMs),
        fps: round(stats.fps),
        frames: stats.frameCount,
        over16ms: stats.over16ms,
        over33ms: stats.over33ms,
        over50ms: stats.over50ms,
        estimatedDroppedFrames: stats.estimatedDroppedFrames,
        finalScrollTop:
            stats.finalScrollTop === undefined
                ? null
                : round(stats.finalScrollTop, 0),
        finalScrollHeight:
            stats.finalScrollHeight === undefined
                ? null
                : round(stats.finalScrollHeight, 0),
    };
}

export function metricDelta(before, after) {
    if (before === null || after === null) return null;
    if (before === undefined || after === undefined) return null;

    return round(after - before);
}

export function formatMetric(value) {
    return value === null ? "-" : String(value);
}

export function average(rows, selector) {
    if (rows.length === 0) return null;

    const values = rows.map(selector).filter((value) => value !== null);
    if (values.length === 0) return null;

    return round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function parseInteger(value, fallback) {
    if (!value) return fallback;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.floor(parsed) : fallback;
}

export function parseIntegerList(value, fallback) {
    if (!value) return fallback;

    const parsed = value
        .split(",")
        .map((item) => parseInteger(item.trim(), null))
        .filter((item) => item !== null && item > 0);

    return parsed.length > 0 ? parsed : fallback;
}

export function parseStringList(value, fallback) {
    if (!value) return fallback;

    const parsed = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    return parsed.length > 0 ? parsed : fallback;
}

export function parseBoolean(value, fallback) {
    if (value === undefined) return fallback;

    return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}
