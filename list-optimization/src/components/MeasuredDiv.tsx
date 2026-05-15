import { useLayoutEffect, useRef, type PropsWithChildren } from "react";

interface MeasuredDivProps {
    onMeasure: (height: number) => void;
}

/** ResizeObserver를 이용하여 사이즈 변경 시 콜백 함수로 전달하는 Measure 컴포넌트 */
const MeasuredDiv = ({
    children,
    onMeasure,
}: PropsWithChildren<MeasuredDivProps>) => {
    const onMeasureRef = useRef(onMeasure);
    const ref = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
        onMeasureRef.current = onMeasure;
    }, [onMeasure]);

    useLayoutEffect(() => {
        if (!ref.current) return;

        let rafId: number | null = null;

        const observer = new ResizeObserver(([entry]) => {
            if (rafId !== null) cancelAnimationFrame(rafId);

            rafId = requestAnimationFrame(() => {
                onMeasureRef.current(Math.ceil(entry.contentRect.height));
                rafId = null;
            });
        });

        observer.observe(ref.current);

        return () => {
            observer.disconnect();
            if (rafId !== null) cancelAnimationFrame(rafId);
        };
    }, []);

    return <div ref={ref}>{children}</div>;
};

export default MeasuredDiv;
