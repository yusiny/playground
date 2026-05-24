import type { Product } from "@/types/product";
import { Link } from "react-router-dom";

type ProductCardProps = {
    product: Product;
    index?: number;
};

export const FALLBACK_SKELETON_ITEM_HEIGHT = 180;
export const SKELETON_ITEM_GAP = 12;
export const FALLBACK_SKELETON_ITEM_SIZE =
    FALLBACK_SKELETON_ITEM_HEIGHT + SKELETON_ITEM_GAP;

export function ProductSkeleton() {
    return (
        <div
            aria-hidden="true"
            className="grid animate-pulse grid-cols-[88px_1fr] gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
        >
            <div className="h-22 w-22 rounded-md bg-slate-100" />

            <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                    <span className="truncate rounded bg-slate-100 text-xs font-medium text-transparent">
                        카테고리
                    </span>
                </div>

                <p className="truncate rounded bg-slate-100 text-sm font-semibold text-transparent">
                    Round Lab
                </p>
                <h2 className="truncate rounded bg-slate-100 text-base font-bold text-transparent">
                    수분 진정 세럼 10000
                </h2>
                <p className="mt-2 line-clamp-2 rounded bg-slate-100 text-sm text-transparent">
                    CSR 목록에서 상세로 이동한 뒤 다시 돌아오는 흐름을
                    테스트하기 위한 mock 상품입니다.
                </p>

                <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="rounded bg-slate-100 text-sm font-bold text-transparent">
                        130,000원
                    </span>
                    <span className="rounded bg-slate-100 text-xs font-semibold text-transparent">
                        Rating 4.5
                    </span>
                </div>
            </div>
        </div>
    );
}

export default function ProductCard({ product, index }: ProductCardProps) {
    return (
        <Link
            className="group grid grid-cols-[88px_1fr] gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            data-product-id={product.id}
            to={`/products/${product.id}`}
        >
            <img
                alt=""
                className="h-22 w-22 rounded-md bg-slate-100 object-cover"
                loading="lazy"
                src={product.thumbnailUrl}
            />

            <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                    {typeof index === "number" ? (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                            #{index + 1}
                        </span>
                    ) : null}
                    <span className="truncate text-xs font-medium text-blue-700">
                        {product.category}
                    </span>
                </div>

                <p className="truncate text-sm font-semibold text-slate-500">
                    {product.brand}
                </p>
                <h2 className="truncate text-base font-bold text-slate-950 group-hover:text-blue-700">
                    {product.name}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {product.description}
                </p>

                <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-slate-950">
                        {product.price.toLocaleString()}원
                    </span>
                    <span className="text-xs font-semibold text-amber-600">
                        Rating {product.rating}
                    </span>
                </div>
            </div>
        </Link>
    );
}
