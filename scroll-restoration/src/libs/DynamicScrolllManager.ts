export type DynamicScrollSnapshot<TMeta = unknown> = {
    anchorId: string;
    anchorOffset: number;
    scrollY: number;
    meta?: TMeta;
};

const SCROLL_ANCHOR_ATTRIBUTE = "data-scroll-anchor-id";
const SCROLL_ANCHOR_SELECTOR = `[${SCROLL_ANCHOR_ATTRIBUTE}]`;

/**
 * DynamicScrollManager가 스크롤 위치를 저장/복구할 기준 앵커를 만듭니다.
 *
 * @example
 * ```tsx
 * products.map((product) => (
 *     <div key={product.id} {...getScrollAnchorProps(product.id)}>
 *         <ProductCard product={product} />
 *     </div>
 * ));
 * ```
 */
export const getScrollAnchorProps = (anchorId: string | number) => ({
    [SCROLL_ANCHOR_ATTRIBUTE]: String(anchorId),
});

class DynamicScrollManager {
    private snapshots = new Map<string, DynamicScrollSnapshot>();

    getSnapshot<TMeta>(pageKey: string) {
        return this.snapshots.get(pageKey) as
            | DynamicScrollSnapshot<TMeta>
            | undefined;
    }

    save<TMeta>(pageKey: string, meta?: TMeta) {
        const anchor = this.findFirstVisibleItem();
        if (!anchor) {
            console.error(
                `[DynamicScrollManager] 스크롤 스냅샷을 저장하려면 보이는 항목에 ${SCROLL_ANCHOR_ATTRIBUTE}가 필요합니다.`,
            );
            return;
        }

        const anchorId = anchor.dataset.scrollAnchorId;
        if (!anchorId) {
            console.error(
                `[DynamicScrollManager] ${SCROLL_ANCHOR_ATTRIBUTE} 값이 비어 있어 스크롤 스냅샷을 저장하지 못했습니다.`,
            );
            return;
        }

        this.snapshots.set(pageKey, {
            anchorId,
            anchorOffset: anchor.getBoundingClientRect().top,
            scrollY: window.scrollY,
            meta,
        });

        console.log("📸 save", this.snapshots);
    }

    restoreByScrollY(pageKey: string) {
        const snapshot = this.snapshots.get(pageKey);
        if (!snapshot) return false;

        window.scrollTo(0, snapshot.scrollY);
        return true;
    }

    restoreByAnchor(pageKey: string) {
        const snapshot = this.snapshots.get(pageKey);
        if (!snapshot) return false;

        const anchor = this.findAnchor(snapshot.anchorId);
        if (anchor) {
            anchor.scrollIntoView({ block: "start" });
            window.scrollBy(0, -snapshot.anchorOffset);
            return true;
        } else {
            window.scrollTo(0, snapshot.scrollY);
            console.error(
                `[DynamicScrollManager] ${SCROLL_ANCHOR_ATTRIBUTE}="${snapshot.anchorId}" 앵커를 찾지 못해 scrollY로 복구했습니다.`,
            );
            return false;
        }
    }

    hasAnchor(pageKey: string) {
        const snapshot = this.snapshots.get(pageKey);
        if (!snapshot) return false;

        return Boolean(this.findAnchor(snapshot.anchorId));
    }

    private findAnchor(anchorId: string) {
        return document.querySelector<HTMLElement>(
            `[${SCROLL_ANCHOR_ATTRIBUTE}="${CSS.escape(anchorId)}"]`,
        );
    }

    private findFirstVisibleItem() {
        const items = Array.from(
            document.querySelectorAll<HTMLElement>(SCROLL_ANCHOR_SELECTOR),
        );

        return items.find((item) => item.getBoundingClientRect().bottom > 0);
    }
}

export const dynamicScrollManager = new DynamicScrollManager();

export const nextFrame = () => {
    return new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
            resolve();
        });
    });
};
