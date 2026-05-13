import { POST_KEYS } from "@/queries/queryKeys";
import { postService } from "@/services/post";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import ProductItem from "./components/ProductItem";

const PAGE_SIZE = 20;

export default function HomePage() {
    const [page] = useState(1);

    const listParams = useMemo(() => {
        return {
            page,
            pageSize: PAGE_SIZE,
        };
    }, [page]);

    const { data, isError, isLoading } = useQuery({
        queryKey: POST_KEYS.list(listParams),
        queryFn: () => postService.getProductList(listParams),
        placeholderData: (previousData) => previousData,
    });

    return (
        <main className="min-h-screen bg-zinc-50 text-zinc-950">
            <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-emerald-700">
                                Mock Product API
                            </p>
                            <h1 className="mt-1 text-3xl font-bold tracking-normal">
                                상품 목록
                            </h1>
                        </div>

                        <dl className="grid grid-cols-3 gap-3 text-sm text-zinc-600">
                            <div>
                                <dt className="font-medium text-zinc-900">
                                    페이지
                                </dt>
                                <dd>
                                    {data?.page ?? page}/{data?.totalPages ?? 0}
                                </dd>
                            </div>
                            <div>
                                <dt className="font-medium text-zinc-900">
                                    조회
                                </dt>
                                <dd>
                                    {data ? `${data.products.length}개` : "-"}
                                </dd>
                            </div>
                            <div>
                                <dt className="font-medium text-zinc-900">
                                    전체
                                </dt>
                                <dd>{data ? `${data.total}개` : "-"}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </header>

            <section className="mx-auto max-w-5xl px-5 py-6">
                {isLoading && (
                    <div className="rounded-md border border-zinc-200 bg-white p-6 text-zinc-600">
                        상품 목록을 불러오는 중입니다.
                    </div>
                )}

                {isError && (
                    <div className="rounded-md border border-red-200 bg-red-50 p-6 text-red-700">
                        상품 목록을 불러오지 못했습니다.
                    </div>
                )}

                {data && (
                    <ul className="grid gap-4">
                        {data.products.map((product) => (
                            <ProductItem key={product.id} product={product} />
                        ))}
                    </ul>
                )}
            </section>
        </main>
    );
}
