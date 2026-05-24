import ProductCard, {
    FALLBACK_SKELETON_ITEM_HEIGHT,
    FALLBACK_SKELETON_ITEM_SIZE,
    ProductSkeleton,
} from "@/components/ProductCard";
import { mockProducts as _mockProducts } from "@/data/mockProducts";
import useRouteCallback from "@/hooks/useRouteCallback";
import {
    dynamicScrollManager,
    getScrollAnchorProps,
    nextFrame,
} from "@/libs/DynamicScrolllManager";
import { Product } from "@/types/product";
import { useEffect, useRef, useState } from "react";

const mockProducts = _mockProducts.slice(0, 100);

export default function DefferedListPage() {
    const locationKeyRef = useRef<string | null>(null);
    const [products, setProducts] = useState<Product[] | null>(null);

    const [skeletonCount, setSkeletonCount] = useState(() =>
        Math.ceil(window.innerHeight / FALLBACK_SKELETON_ITEM_SIZE),
    );

    useRouteCallback({
        enabled: true,
        onRouteLeave(locationKey) {
            dynamicScrollManager.save(locationKey);
        },
        onEnter: async (locationKey) => {
            const snapshot = dynamicScrollManager.getSnapshot(locationKey);
            locationKeyRef.current = locationKey;

            if (!snapshot) {
                console.log("[CASE 1]: 최상단 위치로 스크롤");
                window.scrollTo(0, 0);
                return;
            }

            console.log("[CASE 2]: 스냅샷으로 스크롤");

            // 1. skeleton 생성
            const minHeight = window.innerHeight + snapshot.scrollY;
            setSkeletonCount(
                Math.ceil(minHeight / FALLBACK_SKELETON_ITEM_HEIGHT),
            );
            await nextFrame();

            // 2. skeleton으로 공간 확보 후 복구
            dynamicScrollManager.restoreByScrollY(locationKey);
        },
    });

    useEffect(() => {
        const timerId = setTimeout(async () => {
            setProducts(mockProducts.slice(0, 100));
        }, 1000);

        return () => {
            clearTimeout(timerId);
        };
    }, []);

    return (
        <section>
            <div className="mb-6">
                <p className="text-sm font-semibold text-blue-700">Case 2</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-950">
                    지연 리스트
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    100개 상품을 1초 후 조회합니다.
                </p>
            </div>

            <div className="grid gap-3">
                {!products ? (
                    <div
                        aria-busy="true"
                        aria-label="상품 목록 로딩 중"
                        className="grid gap-3"
                    >
                        {Array.from({ length: skeletonCount }, (_, index) => (
                            <div key={index}>
                                <ProductSkeleton />
                            </div>
                        ))}
                    </div>
                ) : (
                    products.map((product, index) => (
                        <div
                            key={product.id}
                            {...getScrollAnchorProps(product.id)}
                        >
                            <ProductCard index={index} product={product} />
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
