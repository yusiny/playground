import FixedVirtualizedList from "@/components/FixedVirtualizedList";
import Spinner from "@/components/Spinner";
import VirtualizedList from "@/components/VirtualizedList";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useMeasure } from "@/hooks/useMeasure";
import ProductItem, {
    PRODUCT_ITEM_HEIGHT,
} from "@/pages/Home/components/ProductItem";
import type { Product } from "@/services/post";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useCallback, useRef } from "react";
import { Virtuoso } from "react-virtuoso";

const OVERSCAN = 5;
const GAP = 16;

interface VListProps {
    products?: Product[];
    isLoading: boolean;
    isError: boolean;
    isFetchingNextPage: boolean;
    hasNextPage: boolean;
    fetchNextPage: () => void;
}

// 가상 리스트 (Custom)
export const VList = ({
    products,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
}: VListProps) => {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const {
        ref: containerRef,
        size: { height },
    } = useMeasure<HTMLDivElement>();

    const loadMore = useCallback(() => {
        if (isLoading || isFetchingNextPage || !hasNextPage) return;

        fetchNextPage();
    }, [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]);

    useInfiniteScroll({
        ref: scrollRef,
        disabled: !hasNextPage,
        onLoadMore: loadMore,
    });

    if (isLoading) {
        return (
            <div className="p-6 text-zinc-600">
                상품 목록을 불러오는 중입니다.
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-red-700">
                상품 목록을 불러오지 못했습니다.
            </div>
        );
    }

    if (!products) {
        return <div className="p-6 text-zinc-600">상품 목록이 없습니다.</div>;
    }

    return (
        <div ref={containerRef} className="w-full min-h-0 flex-1">
            <VirtualizedList
                ref={scrollRef}
                items={products}
                containerHeight={height}
                defaultItemHeight={PRODUCT_ITEM_HEIGHT}
                renderItem={(product) => <ProductItem product={product} />}
                gap={GAP}
                overscan={OVERSCAN}
                footer={
                    isFetchingNextPage
                        ? {
                              height: 64,
                              render: () => (
                                  <div className="w-full h-full flex items-center justify-center ">
                                      <Spinner />
                                  </div>
                              ),
                          }
                        : undefined
                }
            />
        </div>
    );
};

// 가상 리스트 (Custom Fixed)
export const VListF = ({
    products,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
}: VListProps) => {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const {
        ref: containerRef,
        size: { height },
    } = useMeasure<HTMLDivElement>();

    const loadMore = useCallback(() => {
        if (isLoading || isFetchingNextPage || !hasNextPage) return;

        fetchNextPage();
    }, [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]);

    useInfiniteScroll({
        ref: scrollRef,
        disabled: !hasNextPage,
        onLoadMore: loadMore,
    });

    if (isLoading) {
        return (
            <div className="p-6 text-zinc-600">
                상품 목록을 불러오는 중입니다.
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-red-700">
                상품 목록을 불러오지 못했습니다.
            </div>
        );
    }

    if (!products) {
        return <div className="p-6 text-zinc-600">상품 목록이 없습니다.</div>;
    }

    return (
        <div ref={containerRef} className="w-full min-h-0 flex-1">
            <FixedVirtualizedList
                ref={scrollRef}
                items={products}
                containerHeight={height}
                itemHeight={PRODUCT_ITEM_HEIGHT}
                renderItem={(product) => <ProductItem product={product} />}
                gap={GAP}
                overscan={OVERSCAN}
                footer={
                    isFetchingNextPage
                        ? {
                              height: 64,
                              render: () => (
                                  <div className="w-full h-full flex items-center justify-center ">
                                      <Spinner />
                                  </div>
                              ),
                          }
                        : undefined
                }
            />
        </div>
    );
};

// 가상 리스트 (Tanstack-virtual 이용)
export const VListTV = ({
    products,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
}: VListProps) => {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const loadMore = useCallback(() => {
        if (isLoading || isFetchingNextPage || !hasNextPage) return;

        fetchNextPage();
    }, [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]);

    useInfiniteScroll({
        ref: scrollRef,
        disabled: !hasNextPage,
        onLoadMore: loadMore,
    });

    // eslint-disable-next-line react-hooks/incompatible-library
    const rowVirtualizer = useVirtualizer({
        count: products?.length ?? 0,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => PRODUCT_ITEM_HEIGHT,
        getItemKey: (index) => products?.[index].id ?? index,
        overscan: OVERSCAN,
        gap: GAP,
    });

    if (isLoading) {
        return (
            <div className="p-6 text-zinc-600">
                상품 목록을 불러오는 중입니다.
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-red-700">
                상품 목록을 불러오지 못했습니다.
            </div>
        );
    }

    if (!products) {
        return <div className="p-6 text-zinc-600">상품 목록이 없습니다.</div>;
    }

    return (
        <div
            ref={scrollRef}
            className="min-h-0 flex-1 w-full overflow-y-auto mx-auto max-w-5xl px-5 pt-4"
        >
            <div
                style={{
                    height: rowVirtualizer.getTotalSize() + 64,
                    position: "relative",
                }}
            >
                {rowVirtualizer
                    .getVirtualItems()
                    .map(({ index, key, start }) => {
                        const product = products[index];

                        if (!product) return null;

                        return (
                            <div
                                key={key}
                                data-index={index}
                                ref={rowVirtualizer.measureElement}
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    transform: `translateY(${start}px)`,
                                }}
                            >
                                <ProductItem product={product} />
                            </div>
                        );
                    })}

                {isFetchingNextPage && (
                    <div
                        style={{
                            position: "absolute",
                            top: rowVirtualizer.getTotalSize(),
                            left: 0,
                            right: 0,
                            height: 64,
                        }}
                        className="flex items-center justify-center"
                    >
                        <Spinner />
                    </div>
                )}
            </div>
        </div>
    );
};

// 가상 리스트 (Virtuso 이용)
export const VListVS = ({
    products,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
}: VListProps) => {
    const loadMore = useCallback(() => {
        if (isLoading || isFetchingNextPage || !hasNextPage) return;

        fetchNextPage();
    }, [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]);

    if (isLoading) {
        return (
            <div className="p-6 text-zinc-600">
                상품 목록을 불러오는 중입니다.
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-red-700">
                상품 목록을 불러오지 못했습니다.
            </div>
        );
    }

    if (!products) {
        return <div className="p-6 text-zinc-600">상품 목록이 없습니다.</div>;
    }

    return (
        <Virtuoso
            className="min-h-0 flex-1 w-full"
            data={products}
            totalCount={products.length}
            defaultItemHeight={PRODUCT_ITEM_HEIGHT}
            overscan={PRODUCT_ITEM_HEIGHT * OVERSCAN}
            computeItemKey={(_, product) => product.id}
            endReached={loadMore}
            itemContent={(index, product) => (
                <div
                    className={"mx-auto w-full max-w-5xl px-5 pb-4"}
                    style={index === 0 ? { paddingTop: GAP } : undefined}
                >
                    <ProductItem product={product} />
                </div>
            )}
            components={{
                Footer: () =>
                    isFetchingNextPage ? (
                        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-center px-5">
                            <Spinner />
                        </div>
                    ) : null,
            }}
        />
    );
};
