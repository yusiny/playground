import type { Product } from "@/services/post";
import { Link } from "react-router-dom";

interface ProductItemProps {
    product: Product;
}

export default function ProductItem({ product }: ProductItemProps) {
    return (
        <li>
            <Link
                to={`/post/${product.id}`}
                className="grid gap-4 rounded-md border border-zinc-200 bg-white p-4 transition hover:border-emerald-500 hover:shadow-sm sm:grid-cols-[128px_1fr]"
            >
                <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="aspect-square w-full rounded-md bg-zinc-100 object-cover sm:w-32"
                />

                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                            {product.category}
                        </span>
                        <span className="text-sm text-zinc-500">
                            평점 {product.rating} · 재고 {product.stock}
                        </span>
                    </div>

                    <h2 className="mt-3 text-xl font-semibold tracking-normal text-zinc-950">
                        {product.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600">
                        {product.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <strong className="text-lg text-zinc-950">
                            ${product.price.toLocaleString()}
                        </strong>
                        <span className="text-sm text-zinc-500">
                            {product.discountPercentage}% 할인
                        </span>
                    </div>
                </div>
            </Link>
        </li>
    );
}
