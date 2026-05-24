import ProductCard from "@/components/ProductCard";
import { mockProducts } from "@/data/mockProducts";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { useLayoutEffect, useRef, useState } from "react";

export default function VirtualizedListPage() {
    const listRef = useRef<HTMLDivElement | null>(null);
    const [scrollMargin, setScrollMargin] = useState(0);

    useLayoutEffect(() => {
        const updateScrollMargin = () => {
            const list = listRef.current;

            if (!list) return;

            setScrollMargin(list.getBoundingClientRect().top + window.scrollY);
        };

        updateScrollMargin();
        window.addEventListener("resize", updateScrollMargin);

        return () => {
            window.removeEventListener("resize", updateScrollMargin);
        };
    }, []);

    const rowVirtualizer = useWindowVirtualizer({
        count: mockProducts.length,
        estimateSize: () => 148,
        overscan: 2,
        scrollMargin,
    });

    const virtualItems = rowVirtualizer.getVirtualItems();

    return (
        <section>
            <div className="mb-6">
                <p className="text-sm font-semibold text-blue-700">Case 4</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-950">
                    가상 리스트
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    10,000개 상품 중 현재 보이는 범위만 DOM에 렌더링합니다.
                </p>
            </div>

            <div className="rounded-lg" ref={listRef}>
                <div
                    className="relative w-full"
                    style={{ height: rowVirtualizer.getTotalSize() }}
                >
                    {virtualItems.map((virtualItem) => {
                        const product = mockProducts[virtualItem.index];

                        return (
                            <div
                                className="absolute left-0 top-0 w-full py-2"
                                data-index={virtualItem.index}
                                key={virtualItem.key}
                                ref={rowVirtualizer.measureElement}
                                style={{
                                    transform: `translateY(${
                                        virtualItem.start - scrollMargin
                                    }px)`,
                                }}
                            >
                                <ProductCard
                                    index={virtualItem.index}
                                    product={product}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
