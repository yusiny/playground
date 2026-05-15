import type { Product } from "@/services/post";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

export const PRODUCT_ITEM_HEIGHT = 240;

interface ProductItemProps {
    product: Product;
}

export default function ProductItem({ product }: ProductItemProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setTick((current) => current + 1);
        }, 250);

        return () => clearInterval(intervalId);
    }, []);

    const liveSnapshot = useMemo(() => {
        const volatility = Math.sin((product.id * 5 + tick) / 5);

        return {
            priceDelta: volatility * product.discountPercentage,
            cells: Array.from({ length: 48 }, (_, index) => ({
                id: index,
                value: Math.abs(
                    Math.sin((product.id * 13 + index * 17 + tick) / 9),
                ),
            })),
        };
    }, [tick, product.discountPercentage, product.id]);

    return (
        <article className="rounded-md border border-zinc-200 bg-white p-4 transition hover:border-emerald-500 hover:shadow-sm">
            <div className="grid grid-cols-[96px_1fr] gap-4 sm:grid-cols-[128px_1fr]">
                <Link
                    to={`/post/${product.id}`}
                    className="block self-start"
                    aria-label={`${product.title} 상세 보기`}
                >
                    <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="aspect-square w-24 rounded-md bg-zinc-100 object-cover sm:w-32"
                    />
                </Link>

                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                            {product.category}
                        </span>
                        <span className="text-sm text-zinc-500">
                            평점 {product.rating} · 재고 {product.stock}
                        </span>
                    </div>

                    <Link to={`/post/${product.id}`} className="block">
                        <h2 className="mt-3 text-lg font-semibold tracking-normal text-zinc-950 hover:text-emerald-700 sm:text-xl">
                            {product.title}
                        </h2>
                    </Link>

                    <p
                        className={`mt-2 text-sm leading-6 text-zinc-600 ${
                            isExpanded ? "" : "line-clamp-2"
                        }`}
                    >
                        {product.description}
                    </p>

                    {isExpanded && (
                        <dl className="mt-4 grid gap-2 text-sm text-zinc-600 sm:grid-cols-2">
                            {product.brand && (
                                <div>
                                    <dt className="font-medium text-zinc-950">
                                        브랜드
                                    </dt>
                                    <dd>{product.brand}</dd>
                                </div>
                            )}
                            <div>
                                <dt className="font-medium text-zinc-950">
                                    카테고리
                                </dt>
                                <dd>{product.category}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-zinc-950">
                                    평점
                                </dt>
                                <dd>{product.rating}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-zinc-950">
                                    재고
                                </dt>
                                <dd>{product.stock}</dd>
                            </div>
                        </dl>
                    )}

                    <footer className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <strong className="text-lg text-zinc-950">
                                ${product.price.toLocaleString()}
                            </strong>
                            <span className="text-sm text-zinc-500">
                                {product.discountPercentage}% 할인
                            </span>
                        </div>

                        <button
                            type="button"
                            className="rounded border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:border-emerald-500 hover:text-emerald-700"
                            aria-expanded={isExpanded}
                            onClick={() => setIsExpanded((current) => !current)}
                        >
                            {isExpanded ? "접기" : "자세히 보기"}
                        </button>
                    </footer>

                    <div className="mt-4 border-t border-zinc-100 pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                            <span>라이브 판매 흐름</span>
                            <span
                                className={
                                    liveSnapshot.priceDelta >= 0
                                        ? "font-medium text-red-600"
                                        : "font-medium text-sky-600"
                                }
                            >
                                {liveSnapshot.priceDelta >= 0 ? "+" : ""}
                                {liveSnapshot.priceDelta.toFixed(1)}%
                            </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                            <span>최근 1분 판매량</span>
                        </div>

                        <div className="mt-2 grid grid-cols-12 gap-1">
                            {liveSnapshot.cells.map((cell) => (
                                <span
                                    key={cell.id}
                                    className="h-2 rounded-sm bg-emerald-200"
                                    style={{
                                        opacity: 0.25 + cell.value * 0.75,
                                        transform: `scaleY(${0.5 + cell.value})`,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}
