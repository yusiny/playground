import { fetchProducts } from "@/api/productApi";
import ProductCard from "@/components/ProductCard";
import Spinner from "@/components/Spinner";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import useRouteCallback from "@/hooks/useRouteCallback";
import {
    dynamicScrollManager,
    getScrollAnchorProps,
    nextFrame,
} from "@/libs/DynamicScrolllManager";
import { PRODUCT_KEYS } from "@/queries/queryKeys";
import type { ProductPage } from "@/types/product";

import { type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

const PAGE_SIZE = 20;
const queryKey = PRODUCT_KEYS.list({ limit: PAGE_SIZE });

type ProductInfiniteData = InfiniteData<ProductPage, number>;

type InfiniteScrollMeta = {
    queryData: ProductInfiniteData;
};

export default function InfiniteListPage() {
    const location = useLocation();
    const [isRestoring, setIsRestoring] = useState(false);

    // 1. meta 정보로 Query Cache 복원
    const initialSnapshot = useMemo(() => {
        return dynamicScrollManager.getSnapshot<InfiniteScrollMeta>(
            location.key,
        );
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
        gcTime: 0, // 스크롤 복원 테스트 용
    });

    /**
     * 1. 데이터 먼저 복구 후 anchor 복원
     * 필요한 pages fetch 동안 DOM 렌더 대기 & anchor 기준 scroll 복원하는 방식
     * (단점) fetch 동안 대기하는 동안 UX가 어색함
     *
     * 2. skeleton으로 scrollY 먼저 복원 후 anchor 보정
     * skeleton으로 높이 확보 &  scrollY로 먼저 이동 -> 필요한 pages fetch & anchor 기준 최종 보정
     * (단점) 1보다는 UX가 낫긴 하지만 동일하게 이전 페이지 돌아왔음에도 로딩 마주함 & 실제 페치 후 미세 이동으로 튀는 것처럼 느껴질 수 있음
     *
     * 3. Query cache 자체를 저장 ✅
     * pages + pageParams + anchor 모든 정보를 보관한 후, 이를 query cache로 넣어 한번에 복원
     * (단점) scroll manager가 서버 상태까지 들고 있게 되어 책임이 커짐 (session storage 까지 저장 시 과도한 메모리 사용 가능성)
     */
    useRouteCallback({
        enabled: true,
        onRouteLeave(locationKey) {
            if (!query.data) return;

            const meta = {
                queryData: query.data,
            } satisfies InfiniteScrollMeta;

            dynamicScrollManager.save<InfiniteScrollMeta>(locationKey, meta);
        },
        onEnter: async (locationKey) => {
            const snapshot =
                dynamicScrollManager.getSnapshot<InfiniteScrollMeta>(
                    locationKey,
                );

            if (!snapshot) {
                console.log("[CASE 1]: 최상단 위치로 스크롤");
                window.scrollTo(0, 0);
                return;
            }

            setIsRestoring(true);

            console.log("[CASE 2]: 스냅샷으로 스크롤");
            try {
                await nextFrame();

                // 2. DOM 렌더링 후 앵커 기반 스크롤 복원
                dynamicScrollManager.restoreByAnchor(locationKey);
            } finally {
                setIsRestoring(false);
            }
        },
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
        enabled: !isRestoring && query.hasNextPage && !query.isFetchingNextPage,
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
                    <div key={product.id} {...getScrollAnchorProps(product.id)}>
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

            {isRestoring && (
                <div className="flex items-center justify-center z-40 bg-black/30 absolute left-0 right-0 top-0 bottom-0">
                    <Spinner />
                </div>
            )}
        </section>
    );
}
