import router from "@/router/Router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { RouterProvider } from "react-router-dom";

export default function App() {
    const queryClient = new QueryClient();

    return (
        <ErrorBoundary fallbackRender={() => <div>오류가 발생했습니다</div>}>
            <QueryClientProvider client={queryClient}>
                <RouterProvider router={router} />
            </QueryClientProvider>
        </ErrorBoundary>
    );
}
