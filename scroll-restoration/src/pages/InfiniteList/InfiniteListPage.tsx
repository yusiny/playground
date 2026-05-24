import { fetchProducts } from "@/api/productApi";
import ProductCard from "@/components/ProductCard";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { PRODUCT_KEYS } from "@/queries/queryKeys";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

const PAGE_SIZE = 20;

export default function InfiniteListPage() {
    const query = useInfiniteQuery({
        queryKey: PRODUCT_KEYS.list({ type: "infinite", limit: PAGE_SIZE }),
        queryFn: ({ pageParam }) =>
            fetchProducts({ page: pageParam, limit: PAGE_SIZE }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.hasNextPage ? lastPage.page + 1 : undefined,
    });

    const products = useMemo(
        () => query.data?.pages.flatMap((page) => page.items) ?? [],
        [query.data],
    );

    const loadMore = useCallback(() => {
        if (query.hasNextPage && !query.isFetchingNextPage) {
            void query.fetchNextPage();
        }
    }, [query]);

    const sentinelRef = useIntersectionObserver<HTMLDivElement>({
        enabled: query.hasNextPage && !query.isFetchingNextPage,
        onIntersect: loadMore,
    });

    return (
        <section>
            <div className="mb-6">
                <p className="text-sm font-semibold text-blue-700">Case 3</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-950">
                    무한 스크롤 리스트
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    20개씩 상품을 무한 스크롤 방식으로 조회합니다.
                </p>
            </div>

            {query.isError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
                    상품 목록을 불러오지 못했습니다.
                </div>
            ) : null}

            <div className="grid gap-3">
                {products.map((product, index) => (
                    <div key={product.id}>
                        <ProductCard index={index} product={product} />
                    </div>
                ))}
            </div>

            <div
                className="mt-6 flex h-16 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-sm font-medium text-slate-500"
                ref={sentinelRef}
            >
                {query.isFetchingNextPage || query.isLoading
                    ? "Loading..."
                    : query.hasNextPage
                      ? "Scroll to load more"
                      : "No more products"}
            </div>
        </section>
    );
}
