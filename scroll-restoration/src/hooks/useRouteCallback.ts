import { useEffect, useLayoutEffect, useRef } from "react";
import { useBlocker, useLocation } from "react-router-dom";

interface UseRouteCallbackProps {
    enabled?: boolean;
    /** 라우트 변경 전 실행할 콜백 함수 (useBlocker 이용) */
    onRouteLeave: (locationKey: string) => void;
    /** 라우트 변경 후 실행할 콜백 함수 (useLocation 이용) */
    onEnter: (locationKey: string) => void;
}

/**
 * React Router 환경에서 라우트 변경 전/후를 감지하는 콜백 함수
 * [Warning!] 공식 제공되는 콜백 및 리스너가 없어 tricky한 방식으로 확인하므로, 실제 시점과 차이가 있을 수 있음.
 * @param onRouteLeave - 라우트 변경 전
 * @param onEnter - 라우트 변경 후
 */
const useRouteCallback = ({
    enabled = true,
    onRouteLeave,
    onEnter,
}: UseRouteCallbackProps) => {
    const location = useLocation();

    const onRouteLeaveRef = useRef(onRouteLeave);
    const onEnterRef = useRef(onEnter);
    const lastLocationKeyRef = useRef<string | null>(null);

    useEffect(() => {
        onRouteLeaveRef.current = onRouteLeave;
        onEnterRef.current = onEnter;
    }, [onRouteLeave, onEnter]);

    const blocker = useBlocker(({ currentLocation, nextLocation }) => {
        if (!enabled) return false;

        lastLocationKeyRef.current = currentLocation.key;
        return currentLocation.key !== nextLocation.key;
    });

    useLayoutEffect(() => {
        if (!enabled) return;
        if (blocker.state !== "blocked") return;

        if (lastLocationKeyRef.current) {
            onRouteLeaveRef.current(lastLocationKeyRef.current);
        }

        blocker.proceed();
    }, [blocker, enabled]);

    useLayoutEffect(() => {
        if (!enabled) return;

        onEnterRef.current(location.key);
    }, [location.key, enabled]);
};
export default useRouteCallback;
