const PRODUCT_KEYS = {
    all: ["products"] as const,

    lists: () => [...PRODUCT_KEYS.all, "list"] as const,
    list: (filters: object) => [...PRODUCT_KEYS.lists(), { filters }] as const,

    details: () => [...PRODUCT_KEYS.all, "detail"] as const,
    detail: (id: string) => [...PRODUCT_KEYS.details(), id] as const,
};

export { PRODUCT_KEYS };
