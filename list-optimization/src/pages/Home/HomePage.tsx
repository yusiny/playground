import Header from "@/pages/Home/components/Header";
import List from "@/pages/Home/components/List";
import { VList, VListF, VListTV, VListVS } from "@/pages/Home/components/VList";
import { POST_KEYS } from "@/queries/queryKeys";
import { postService } from "@/services/post";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

const PAGE_SIZE = 20;

// eslint-disable-next-line react-refresh/only-export-components
export const options = [
    { label: "일반", value: "normal" },
    { label: "가상화", value: "virtualized" },
    { label: "가상화(fixed)", value: "virtualized-fixed" },
    { label: "가상화(tanstack-virtual)", value: "tanstack-virtual" },
    { label: "가상화(virtuoso)", value: "virtuoso" },
] as const;

export type Option = (typeof options)[number]["value"];

export default function HomePage() {
    const [searchParams] = useSearchParams();

    const {
        data,
        isError,
        isLoading,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
    } = useInfiniteQuery({
        queryKey: POST_KEYS.list({ pageSize: PAGE_SIZE }),
        initialPageParam: 1,
        queryFn: ({ pageParam }) =>
            postService.getProductList({
                pageSize: PAGE_SIZE,
                page: pageParam,
            }),
        getNextPageParam: (lastPage) => {
            if (lastPage.page >= lastPage.totalPages) return undefined;
            return lastPage.page + 1;
        },
    });

    const products = data?.pages.flatMap((page) => page.products ?? []);
    const lastPage = data?.pages.at(-1);

    const [mode, setMode] = useState<Option>(
        (searchParams.get("mode") ?? "normal") as Option,
    );

    const Component = useMemo(() => {
        if (mode === "virtualized") return VList;
        if (mode === "virtualized-fixed") return VListF;
        if (mode === "tanstack-virtual") return VListTV;
        if (mode === "virtuoso") return VListVS;
        return List;
    }, [mode]);

    return (
        <main className="flex h-dvh flex-col overflow-hidden bg-zinc-50 text-zinc-950">
            <Header
                products={products}
                lastPage={lastPage}
                mode={mode}
                setMode={setMode}
            />

            <Component
                products={products}
                isLoading={isLoading}
                isError={isError}
                isFetchingNextPage={isFetchingNextPage}
                hasNextPage={hasNextPage}
                fetchNextPage={fetchNextPage}
            />
        </main>
    );
}
