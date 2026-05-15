const POST_KEYS = {
    all: ["posts"] as const,

    lists: () => [...POST_KEYS.all, "list"] as const, // ["posts", "list"]
    list: (filters: object) => [...POST_KEYS.lists(), { filters }] as const, // ["posts", "list", "..."]

    details: () => [...POST_KEYS.all, "detail"] as const, // ["posts", "detail"]
    detail: (id: string) => [...POST_KEYS.details(), id] as const, // ["posts", "detail", "id"]
};

export { POST_KEYS };
