import { useCallback, useLayoutEffect, useState } from "react";

type Size = Pick<DOMRectReadOnly, "width" | "height">;

/** ResizeObserver를 이용하여 사이즈 변경 시 내부 state에 업데이트하는 Measure 훅 */
export function useMeasure<T extends HTMLElement>() {
    const [size, setSize] = useState<Size>({
        width: 0,
        height: 0,
    });
    const [element, setElement] = useState<T | null>(null);

    const ref = useCallback((node: T | null) => {
        setElement(node);
    }, []);

    useLayoutEffect(() => {
        if (!element) return;

        let rafId: number | null = null;

        const updateSize = ({ width, height }: Size) => {
            setSize((prev) => {
                if (prev.width === width && prev.height === height) {
                    return prev;
                }

                return { width, height };
            });
        };

        updateSize(element.getBoundingClientRect());

        const observer = new ResizeObserver(([entry]) => {
            if (rafId !== null) cancelAnimationFrame(rafId);

            const { width, height } = entry.contentRect;

            rafId = requestAnimationFrame(() => {
                updateSize({ width, height });
                rafId = null;
            });
        });

        observer.observe(element);

        return () => {
            observer.disconnect();
            if (rafId !== null) cancelAnimationFrame(rafId);
        };
    }, [element]);

    return { ref, size };
}
