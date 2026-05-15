import type { Product } from "@/services/post";
import { forwardRef, useMemo, useState } from "react";

interface FixedVirtualizedListProps {
    items: Product[];
    containerHeight: number;
    itemHeight: number;
    overscan?: number;
    renderItem: (item: Product, index: number) => React.ReactElement;
    footer?: {
        height: number;
        render: () => React.ReactElement;
    } | null;
    gap?: number;
}

const FixedVirtualizedList = forwardRef<
    HTMLDivElement,
    FixedVirtualizedListProps
>(
    (
        {
            items,
            containerHeight,
            itemHeight,
            overscan = 1,
            renderItem,
            footer,
            gap = 16,
        },
        ref,
    ) => {
        const [scrollTop, setScrollTop] = useState(0);

        const footerHeight = footer?.height ?? 0;
        const rowHeight = itemHeight + gap;

        const totalHeight = useMemo(() => {
            let height = 0;

            if (items.length) height += items.length * rowHeight - gap;
            if (footerHeight) height += (items.length ? gap : 0) + footerHeight;

            return height;
        }, [items.length, gap, footerHeight, rowHeight]);

        const range = useMemo(() => {
            const startIndex = Math.floor(scrollTop / rowHeight);
            const visibleCount = Math.ceil(containerHeight / rowHeight);
            const endIndex = startIndex + visibleCount - 1;

            return {
                start: Math.max(0, startIndex - overscan),
                end: Math.min(items.length - 1, endIndex + overscan),
            };
        }, [scrollTop, items.length, containerHeight, overscan, rowHeight]);

        const visibleItems = items.slice(range.start, range.end + 1);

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
                                    transform: `translateY(${itemIndex * rowHeight}px)`,
                                    paddingBottom,
                                    height: itemHeight,
                                    overflow: "hidden",
                                }}
                            >
                                {renderItem(item, itemIndex)}
                            </div>
                        );
                    })}

                    {footer && (
                        <div
                            style={{
                                position: "absolute",
                                top: items.length * rowHeight,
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

export default FixedVirtualizedList;
