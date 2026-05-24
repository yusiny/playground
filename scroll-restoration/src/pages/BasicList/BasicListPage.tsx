import ProductCard from "@/components/ProductCard";
import { mockProducts } from "@/data/mockProducts";

const products = mockProducts.slice(0, 100);

export default function BasicListPage() {
    return (
        <section>
            <div className="mb-6">
                <p className="text-sm font-semibold text-blue-700">Case 1</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-950">
                    일반 리스트
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    100개 상품을 한번에 조회합니다.
                </p>
            </div>

            <div className="grid gap-3">
                {products.map((product, index) => (
                    <ProductCard
                        index={index}
                        key={product.id}
                        product={product}
                    />
                ))}
            </div>
        </section>
    );
}
