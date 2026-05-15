import Spinner from "@/components/Spinner";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import ProductItem from "@/pages/Home/components/ProductItem";
import type { Product } from "@/services/post";
import { useCallback, useRef } from "react";

interface ListProps {
    products?: Product[];
    isLoading: boolean;
    isError: boolean;
    isFetchingNextPage: boolean;
    hasNextPage: boolean;
    fetchNextPage: () => void;
}

const List = ({
    products,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
}: ListProps) => {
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
            className="w-full mx-auto max-w-5xl px-5 overflow-y-auto pt-4 flex flex-col gap-4"
        >
            {products.map((product) => (
                <ProductItem product={product} key={product.id} />
            ))}

            {isFetchingNextPage && (
                <div className="w-full h-16 flex items-center justify-center ">
                    <Spinner />
                </div>
            )}
        </div>
    );
};

export default List;
