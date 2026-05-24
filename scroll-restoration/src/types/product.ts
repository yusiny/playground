export type Product = {
    id: string;
    name: string;
    brand: string;
    price: number;
    rating: number;
    thumbnailUrl: string;
    description: string;
    category: string;
};

export type ProductPage = {
    items: Product[];
    page: number;
    limit: number;
    total: number;
    hasNextPage: boolean;
};
