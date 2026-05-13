const PRODUCT_API_URL = "https://dummyjson.com/products";

export type Product = {
    id: number;
    title: string;
    description: string;
    category: string;
    price: number;
    discountPercentage: number;
    rating: number;
    stock: number;
    brand?: string;
    thumbnail: string;
    images: string[];
};

export type ProductListResponse = {
    products: Product[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
};

type ProductListParams = {
    page?: number;
    pageSize?: number;
    search?: string;
};

const request = async <T>(url: string) => {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    return (await response.json()) as T;
};

export const postService = {
    /**
     * 상품 목록 조회
     * DummyJSON mock API: https://dummyjson.com/docs/products
     */
    async getProductList(params: ProductListParams = {}) {
        const { page = 1, pageSize = 20, search } = params;
        const skip = (page - 1) * pageSize;
        const url = new URL(
            search ? `${PRODUCT_API_URL}/search` : PRODUCT_API_URL,
        );

        url.searchParams.set("limit", String(pageSize));
        url.searchParams.set("skip", String(skip));

        if (search) {
            url.searchParams.set("q", search);
        }

        const data = await request<{
            products: Product[];
            total: number;
            skip: number;
            limit: number;
        }>(url.toString());

        return {
            products: data.products,
            total: data.total,
            page,
            pageSize,
            totalPages: Math.ceil(data.total / pageSize),
        } satisfies ProductListResponse;
    },

    /**
     * 상품 상세 조회
     * @param id 상품 ID
     */
    async getProductDetail(id: number) {
        return await request<Product>(`${PRODUCT_API_URL}/${id}`);
    },
};
