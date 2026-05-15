import { useEffect, useRef, type PropsWithChildren } from "react";

interface Props {
    /** @default 300 */
    rootMargin?: number;
    disable?: boolean;
    onIntersect: () => void;
}

/** InterSection Observer API를 이용한 무한 스크롤 컴포넌트 */
export default function InfiniteScroll({
    children,
    rootMargin = 300,
    disable,
    onIntersect,
}: PropsWithChildren<Props>) {
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!ref.current || disable) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    onIntersect();
                }
            },
            {
                rootMargin: `${rootMargin}px`,
            },
        );

        observer.observe(ref.current);

        return () => {
            observer.disconnect();
        };
    }, [onIntersect, rootMargin, disable]);

    return <div ref={ref}>{children}</div>;
}
