import { fetchProductById } from "@/api/productApi";
import { PRODUCT_KEYS } from "@/queries/queryKeys";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function ProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const query = useQuery({
        queryKey: PRODUCT_KEYS.detail(id ?? ""),
        queryFn: () => fetchProductById(id ?? ""),
        enabled: Boolean(id),
    });

    if (query.isLoading) {
        return (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm font-medium text-slate-600">
                Loading...
            </div>
        );
    }

    if (!query.data) {
        return (
            <div className="rounded-lg border border-slate-200 bg-white p-6">
                <h1 className="text-xl font-bold text-slate-950">
                    상품을 찾을 수 없습니다.
                </h1>
                <Link
                    className="mt-4 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white"
                    to="/"
                >
                    홈으로 이동
                </Link>
            </div>
        );
    }

    const product = query.data;

    return (
        <article className="grid gap-6 lg:grid-cols-[360px_1fr]">
            <img
                alt=""
                className="aspect-square w-full rounded-lg border border-slate-200 bg-white object-cover"
                src={product.thumbnailUrl}
            />

            <div className="rounded-lg border border-slate-200 bg-white p-6">
                <p className="text-sm font-semibold text-blue-700">
                    {product.category}
                </p>
                <h1 className="mt-2 text-3xl font-bold text-slate-950">
                    {product.name}
                </h1>
                <p className="mt-2 text-base font-semibold text-slate-500">
                    {product.brand}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Price
                        </p>
                        <p className="mt-1 text-lg font-bold text-slate-950">
                            {product.price.toLocaleString()}원
                        </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Rating
                        </p>
                        <p className="mt-1 text-lg font-bold text-amber-600">
                            {product.rating}
                        </p>
                    </div>
                </div>

                <p className="mt-6 text-sm leading-7 text-slate-600">
                    {product.description}
                </p>

                <div className="mt-8 flex gap-3">
                    <button
                        className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        type="button"
                        onClick={() => navigate(-1)}
                    >
                        Back
                    </button>
                </div>
            </div>
        </article>
    );
}
