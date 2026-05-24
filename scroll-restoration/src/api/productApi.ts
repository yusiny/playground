import { mockProducts } from "@/data/mockProducts";
import type { Product, ProductPage } from "@/types/product";

type FetchProductsParams = {
    page?: number;
    limit?: number;
    delay?: number;
    shouldFail?: boolean;
};

type FetchProductParams = {
    delay?: number;
};

const wait = (delay: number) =>
    new Promise((resolve) => {
        window.setTimeout(resolve, delay);
    });

export async function fetchProducts({
    page = 1,
    limit = 20,
    delay = 450,
    shouldFail = false,
}: FetchProductsParams = {}): Promise<ProductPage> {
    await wait(delay);

    if (shouldFail) {
        throw new Error("상품 목록을 불러오지 못했습니다.");
    }

    const start = (page - 1) * limit;
    const end = start + limit;
    const items = mockProducts.slice(start, end);

    return {
        items,
        page,
        limit,
        total: mockProducts.length,
        hasNextPage: end < mockProducts.length,
    };
}

export async function fetchProductById(
    id: string,
    { delay = 250 }: FetchProductParams = {},
): Promise<Product | null> {
    await wait(delay);

    return mockProducts.find((product) => product.id === id) ?? null;
}
