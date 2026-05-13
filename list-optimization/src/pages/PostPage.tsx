import { POST_KEYS } from "@/queries/queryKeys";
import { postService } from "@/services/post";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

type PostPageParams = {
    id: string;
};

export default function PostPage() {
    const { id } = useParams<PostPageParams>();
    const productId = Number(id);
    const isValidProductId = Number.isInteger(productId) && productId > 0;

    const { data, isError, isLoading } = useQuery({
        queryKey: POST_KEYS.detail(id ?? ""),
        queryFn: () => postService.getProductDetail(productId),
        enabled: isValidProductId,
    });

    if (!isValidProductId) {
        return (
            <main className="min-h-screen bg-zinc-50 px-5 py-10 text-zinc-950">
                <section className="mx-auto max-w-5xl rounded-md border border-red-200 bg-red-50 p-6 text-red-700">
                    올바르지 않은 상품 ID입니다.
                </section>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-zinc-50 text-zinc-950">
            <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5">
                    <Link
                        to="/"
                        className="shrink-0 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:border-emerald-500"
                    >
                        돌아가기
                    </Link>

                    <div>
                        <p className="text-sm font-medium text-emerald-700">
                            상품 상세
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-normal">
                            {data?.title ?? "상품 정보를 불러오는 중"}
                        </h1>
                    </div>
                </div>
            </header>

            <section className="mx-auto max-w-5xl px-5 py-6">
                {isLoading && (
                    <div className="rounded-md border border-zinc-200 bg-white p-6 text-zinc-600">
                        상품 정보를 불러오는 중입니다.
                    </div>
                )}

                {isError && (
                    <div className="rounded-md border border-red-200 bg-red-50 p-6 text-red-700">
                        상품 정보를 불러오지 못했습니다.
                    </div>
                )}

                {data && (
                    <article className="grid gap-6 md:grid-cols-[minmax(0,420px)_1fr]">
                        <div className="rounded-md border border-zinc-200 bg-white p-4">
                            <img
                                src={data.thumbnail}
                                alt={data.title}
                                className="aspect-square w-full rounded-md bg-zinc-100 object-cover"
                            />
                        </div>

                        <div className="rounded-md border border-zinc-200 bg-white p-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                                    {data.category}
                                </span>
                                {data.brand && (
                                    <span className="text-sm text-zinc-500">
                                        {data.brand}
                                    </span>
                                )}
                            </div>

                            <h2 className="mt-4 text-3xl font-bold tracking-normal">
                                {data.title}
                            </h2>
                            <p className="mt-4 leading-7 text-zinc-600">
                                {data.description}
                            </p>

                            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-zinc-100 pt-6 text-sm sm:grid-cols-4">
                                <div>
                                    <dt className="text-zinc-500">가격</dt>
                                    <dd className="mt-1 text-lg font-semibold text-zinc-950">
                                        ${data.price.toLocaleString()}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">할인</dt>
                                    <dd className="mt-1 font-medium text-zinc-950">
                                        {data.discountPercentage}%
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">평점</dt>
                                    <dd className="mt-1 font-medium text-zinc-950">
                                        {data.rating}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">재고</dt>
                                    <dd className="mt-1 font-medium text-zinc-950">
                                        {data.stock}개
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {data.images.length > 0 && (
                            <div className="md:col-span-2">
                                <h3 className="mb-3 text-lg font-semibold tracking-normal">
                                    이미지
                                </h3>
                                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                    {data.images.map((image) => (
                                        <li key={image}>
                                            <img
                                                src={image}
                                                alt={data.title}
                                                className="aspect-square w-full rounded-md border border-zinc-200 bg-white object-cover"
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </article>
                )}
            </section>
        </main>
    );
}
