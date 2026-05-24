import { fetchProducts } from "@/api/productApi";
import ProductCard, { ProductSkeleton } from "@/components/ProductCard";
import useRouteCallback from "@/hooks/useRouteCallback";
import {
    dynamicScrollManager,
    getScrollAnchorProps,
} from "@/libs/DynamicScrolllManager";
import { PRODUCT_KEYS } from "@/queries/queryKeys";
import type { ProductPage } from "@/types/product";
import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import {
    type VirtualItem,
    useWindowVirtualizer,
} from "@tanstack/react-virtual";
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useLocation } from "react-router-dom";

const PAGE_SIZE = 20;
const queryKey = PRODUCT_KEYS.list({
    limit: PAGE_SIZE,
});

type ProductInfiniteData = InfiniteData<ProductPage, number>;

type InfiniteVirtualizedScrollMeta = {
    queryData: ProductInfiniteData;
    scrollOffset: number | null;
    measurements: VirtualItem[];
};

export default function InfiniteVirtualizedListPage() {
    const location = useLocation();
    const listRef = useRef<HTMLDivElement | null>(null);
    const [scrollMargin, setScrollMargin] = useState(0);

    // 이전 snapshot 복원
    const initialSnapshot = useMemo(() => {
        const snapshot =
            dynamicScrollManager.getSnapshot<InfiniteVirtualizedScrollMeta>(
                location.key,
            );

        if (snapshot) console.log("[CASE 2]: 스냅샷으로 스크롤");
        return snapshot;
    }, [location.key]);

    const query = useInfiniteQuery<
        ProductPage,
        Error,
        ProductInfiniteData,
        typeof queryKey,
        number
    >({
        queryKey,
        initialData: initialSnapshot?.meta?.queryData,
        queryFn: ({ pageParam }) =>
            fetchProducts({ page: pageParam, limit: PAGE_SIZE }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.hasNextPage ? lastPage.page + 1 : undefined,
        gcTime: 0,
        staleTime: Infinity,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });

    const products = useMemo(
        () => query.data?.pages.flatMap((page) => page.items) ?? [],
        [query.data],
    );

    const itemCount =
        products.length > 0
            ? products.length + (query.hasNextPage ? 1 : 0)
            : PAGE_SIZE;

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
        count: itemCount,
        estimateSize: () => 148,
        overscan: 6,
        scrollMargin,
        initialOffset:
            initialSnapshot?.meta?.scrollOffset ?? initialSnapshot?.scrollY,
        initialMeasurementsCache: initialSnapshot?.meta?.measurements,
    });

    const virtualItems = rowVirtualizer.getVirtualItems();
    const loaderRowIndex = products.length;
    const isLoaderRowVisible = virtualItems.some(
        (item) => item.index === loaderRowIndex,
    );

    const loadMore = useCallback(() => {
        if (query.hasNextPage && !query.isFetchingNextPage) {
            void query.fetchNextPage();
        }
    }, [query]);

    useEffect(() => {
        if (products.length > 0 && isLoaderRowVisible) {
            loadMore();
        }
    }, [isLoaderRowVisible, loadMore, products.length]);

    useRouteCallback({
        enabled: true,
        onRouteLeave(locationKey) {
            if (!query.data) return;

            dynamicScrollManager.save<InfiniteVirtualizedScrollMeta>(
                locationKey,
                {
                    queryData: query.data,
                    scrollOffset: rowVirtualizer.scrollOffset,
                    measurements: rowVirtualizer.takeSnapshot(),
                },
            );
        },
        onEnter(locationKey) {
            if (!dynamicScrollManager.getSnapshot(locationKey)) {
                console.log("[CASE 1]: 최상단 위치로 스크롤");
                window.scrollTo(0, 0);
            }
        },
    });

    return (
        <section>
            <div className="mb-6">
                <p className="text-sm font-semibold text-blue-700">Case 5</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-950">
                    무한 가상 리스트
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    페이지 단위로 로드한 상품을 window virtualizer로
                    렌더링합니다.
                </p>
            </div>

            {query.isError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
                    상품 목록을 불러오지 못했습니다.
                </div>
            ) : null}

            <div className="rounded-lg" ref={listRef}>
                <div
                    className="relative w-full"
                    style={{ height: rowVirtualizer.getTotalSize() }}
                >
                    {virtualItems.map((virtualItem) => {
                        const product = products[virtualItem.index];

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
                                {product ? (
                                    <div {...getScrollAnchorProps(product.id)}>
                                        <ProductCard
                                            index={virtualItem.index}
                                            product={product}
                                        />
                                    </div>
                                ) : (
                                    <ProductSkeleton />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
