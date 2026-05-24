import type { Product } from "@/types/product";

const brands = [
    "Round Lab",
    "Torriden",
    "Dr.G",
    "Aestura",
    "Anua",
    "Abib",
    "Beauty of Joseon",
    "Manyo",
];

const categories = ["스킨케어", "선케어", "클렌징", "마스크팩", "메이크업"];

const productNames = [
    "수분 진정 세럼",
    "약산성 클렌징 폼",
    "장벽 크림",
    "시카 토너 패드",
    "선크림",
    "앰플 마스크",
    "비타민 에센스",
    "포어 젤",
];

export const mockProducts: Product[] = Array.from({ length: 10000 }, (_, index) => {
    const sequence = index + 1;
    const brand = brands[index % brands.length];
    const category = categories[index % categories.length];
    const name = productNames[index % productNames.length];

    return {
        id: `product-${sequence}`,
        name: `${name} ${sequence}`,
        brand,
        price: 9000 + (index % 90) * 430,
        rating: Number((3.6 + (index % 15) * 0.09).toFixed(1)),
        thumbnailUrl: `https://picsum.photos/seed/scroll-product-${sequence}/240/240`,
        description:
            "CSR 목록에서 상세로 이동한 뒤 다시 돌아오는 흐름을 테스트하기 위한 mock 상품입니다.",
        category,
    };
});
