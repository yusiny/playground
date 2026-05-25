import MeasuredDiv from "@/components/MeasuredDiv";
import type { Product } from "@/services/post";
import { forwardRef, useCallback, useEffect, useMemo, useState } from "react";

interface VirtualizedListProps {
    items: Product[];
    containerHeight: number;
    defaultItemHeight: number;
    overscan?: number;
    renderItem: (item: Product, index: number) => React.ReactElement;
    footer?: {
        height: number;
        render: () => React.ReactElement;
    } | null;
    gap?: number;
    endReachedThreshold?: number;
    onEndReached?: () => void;
}

const VirtualizedList = forwardRef<HTMLDivElement, VirtualizedListProps>(
    (
        {
            items,
            containerHeight,
            defaultItemHeight,
            overscan = 1,
            renderItem,
            footer,
            gap = 16,
            endReachedThreshold = overscan,
            onEndReached,
        },
        ref,
    ) => {
        const [scrollTop, setScrollTop] = useState(0);

        const [heights, setHeights] = useState(new Map());

        const footerHeight = footer?.height ?? 0;

        const { offsets, totalHeight } = useMemo(() => {
            const next = new Array(items.length + 1);
            next[0] = 0;

            for (let i = 0; i < items.length; i++) {
                next[i + 1] =
                    next[i] + // 누적합
                    (heights.get(i) ?? defaultItemHeight) + // 높이
                    (i === items.length - 1 ? 0 : gap); // 간격
            }

            return {
                offsets: next,
                totalHeight: next[items.length] + footerHeight,
            };
        }, [items, defaultItemHeight, heights, footerHeight, gap]);

        const range = useMemo(() => {
            const startIndex = findItemIndexByOffset(offsets, scrollTop);

            const endIndex = findItemIndexByOffset(
                offsets,
                scrollTop + containerHeight,
            );

            return {
                start: Math.max(0, startIndex - overscan),
                end: Math.min(items.length - 1, endIndex + overscan),
            };
        }, [scrollTop, items.length, offsets, containerHeight, overscan]);

        const visibleItems = items.slice(range.start, range.end + 1);

        useEffect(() => {
            if (!items.length) return;
            if (range.end < items.length - 1 - endReachedThreshold) return;

            onEndReached?.();
        }, [range.end, items.length, endReachedThreshold, onEndReached]);

        const handleMeasure = useCallback((index: number, height: number) => {
            setHeights((prev) => {
                if (prev.get(index) === height) return prev;

                const next = new Map(prev);
                next.set(index, height);
                return next;
            });
        }, []);

        return (
            <div
                ref={ref}
                style={{
                    height: containerHeight,
                }}
                className="mx-auto max-w-5xl px-5 overflow-y-auto pt-4"
                onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
            >
                <div
                    style={{
                        height: totalHeight,
                        position: "relative",
                    }}
                >
                    {visibleItems.map((item, index) => {
                        const itemIndex = range.start + index;
                        const paddingBottom =
                            itemIndex === items.length - 1 ? 0 : gap;

                        return (
                            <div
                                key={item.id}
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    transform: `translateY(${offsets[itemIndex]}px)`,
                                    paddingBottom,
                                }}
                            >
                                <MeasuredDiv
                                    onMeasure={(height) =>
                                        handleMeasure(itemIndex, height)
                                    }
                                >
                                    {renderItem(item, itemIndex)}
                                </MeasuredDiv>
                            </div>
                        );
                    })}

                    {footer && (
                        <div
                            style={{
                                position: "absolute",
                                top: offsets[items.length],
                                left: 0,
                                right: 0,
                                height: footer.height,
                            }}
                        >
                            {footer.render()}
                        </div>
                    )}
                </div>
            </div>
        );
    },
);

export default VirtualizedList;

const findItemIndexByOffset = (offsets: number[], target: number) => {
    let lo = 0;
    let hi = offsets.length - 2;

    let answer = 0;

    while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);

        if (offsets[mid] <= target) {
            answer = mid;
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }

    return answer;
};
