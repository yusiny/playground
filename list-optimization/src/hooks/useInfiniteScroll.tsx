import { useEffect, type RefObject } from "react";

interface UseInfiniteScrollProps {
    ref: RefObject<HTMLElement | null>;
    disabled?: boolean;
    threshold?: number;
    onLoadMore: () => void;
}

/** Scroll Event Listener를 이용한 무한 스크롤 훅 */
export function useInfiniteScroll({
    ref,
    disabled = false,
    threshold = 300,
    onLoadMore,
}: UseInfiniteScrollProps) {
    useEffect(() => {
        const el = ref.current;
        if (disabled || !el) return;

        const handleScroll = () => {
            const scrollTop = el.scrollTop;
            const viewportHeight = el.clientHeight;
            const scrollHeight = el.scrollHeight;

            if (scrollTop + viewportHeight >= scrollHeight - threshold) {
                onLoadMore();
            }
        };

        el.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => {
            el.removeEventListener("scroll", handleScroll);
        };
    }, [disabled, threshold, onLoadMore, ref]);
}
