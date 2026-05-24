import { useEffect, useRef } from "react";

type UseIntersectionObserverParams = {
    enabled?: boolean;
    root?: Element | null;
    rootMargin?: string;
    threshold?: number;
    onIntersect: () => void;
};

export function useIntersectionObserver<TElement extends Element>({
    enabled = true,
    root = null,
    rootMargin = "240px",
    threshold = 0,
    onIntersect,
}: UseIntersectionObserverParams) {
    const ref = useRef<TElement | null>(null);

    useEffect(() => {
        const target = ref.current;

        if (!target || !enabled) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    onIntersect();
                }
            },
            { root, rootMargin, threshold },
        );

        observer.observe(target);

        return () => {
            observer.disconnect();
        };
    }, [enabled, onIntersect, root, rootMargin, threshold]);

    return ref;
}
