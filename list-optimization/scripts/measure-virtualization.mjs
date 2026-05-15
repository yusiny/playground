#!/usr/bin/env node

/**
 * yarn test
 * 일반, 가상화 3종의 기본 성능 테스트를 위한 스크립트입니다.
 * DOM 개수, heap 변화, FPS, reLayout, reStyle
 */

import {
    average,
    formatMetric,
    metricDelta,
    round,
    loadBrowser,
    runTest,
} from "./utils.mjs";

const CONFIG = {
    baseUrl: "http://localhost:5173/",
    itemCounts: [1000, 5000, 10000],
    durationMs: 5000,
    scrollPixels: 12000,
    maxScrollRatio: 0.9,
    settleMs: 700,
    width: 1280,
    height: 800,
    timeout: 30000,
    headful: false,
    modes: ["normal", "virtualized"],
    scenario: "scroll",
};

async function main() {
    const browser = await loadBrowser(CONFIG);

    try {
        const rows = [];

        for (const itemCount of CONFIG.itemCounts) {
            for (const mode of CONFIG.modes) {
                const result = await runTest(
                    browser,
                    {
                        ...CONFIG,
                        itemCount,
                        mode,
                    },
                    CONFIG.scenario,
                );

                rows.push(result);
                printResult(result);
            }
        }

        printSummary(rows);
    } finally {
        await browser.close();
    }
}

function printResult(result) {
    const heapDelta = round(result.after.usedHeapMB - result.before.usedHeapMB);
    const layoutDelta = metricDelta(
        result.before.layoutCount,
        result.after.layoutCount,
    );
    const recalcStyleDelta = metricDelta(
        result.before.recalcStyleCount,
        result.after.recalcStyleCount,
    );

    console.log(
        [
            `${result.itemCount} ${result.mode}`,
            `DOM ${result.before.domElements} -> ${result.after.domElements}`,
            `heap ${result.before.usedHeapMB}MB -> ${result.after.usedHeapMB}MB (${formatSigned(heapDelta)}MB)`,
            `layout Δ ${formatMetric(layoutDelta)}`,
            `reStyle Δ ${formatMetric(recalcStyleDelta)}`,
            `FPS ${result.frames.fps}`,
            `longFrames >50ms ${result.frames.over50ms}`,
            `dropped~ ${result.frames.estimatedDroppedFrames}`,
        ].join(" | "),
    );
}

function printSummary(rows) {
    const summarized = rows.map((row) => ({
        itemCount: row.itemCount,
        mode: row.mode,
        domBefore: row.before.domElements,
        domAfter: row.after.domElements,
        heapBeforeMB: row.before.usedHeapMB,
        heapAfterMB: row.after.usedHeapMB,
        heapDeltaMB: round(row.after.usedHeapMB - row.before.usedHeapMB),
        fps: row.frames.fps,
        framesOver50ms: row.frames.over50ms,
        droppedFramesEstimate: row.frames.estimatedDroppedFrames,
        layoutDelta: metricDelta(row.before.layoutCount, row.after.layoutCount),
        recalcStyleDelta: metricDelta(
            row.before.recalcStyleCount,
            row.after.recalcStyleCount,
        ),
    }));

    console.log("\nSummary");
    console.table(summarized);
}

function formatSigned(value) {
    return value > 0 ? `+${value}` : String(value);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
