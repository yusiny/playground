import Layout from "@/components/Layout";
import BasicListPage from "@/pages/BasicList/BasicListPage";
import DefferedListPage from "@/pages/DefferedList/DefferedListPage";
import HomePage from "@/pages/Home/HomePage";
import InfiniteListPage from "@/pages/InfiniteList/InfiniteListPage";
import InfiniteVirtualizedListPage from "@/pages/InfiniteVirtualizedList/InfiniteVirtualizedListPage";
import ProductDetailPage from "@/pages/ProductDetail/ProductDetailPage";
import VirtualizedListPage from "@/pages/VirtualizedList/VirtualizedListPage";
import { createBrowserRouter, useMatches } from "react-router-dom";

const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                index: true,
                element: <HomePage />,
            },
            {
                path: "basic",
                element: <BasicListPage />,
            },
            {
                path: "deffered",
                element: <DefferedListPage />,
                handle: { scrollRestoration: false },
            },
            {
                path: "infinite",
                element: <InfiniteListPage />,
                handle: { scrollRestoration: false },
            },
            {
                path: "virtualized",
                element: <VirtualizedListPage />,
                handle: { scrollRestoration: false },
            },
            {
                path: "infinite-virtualized",
                element: <InfiniteVirtualizedListPage />,
                handle: { scrollRestoration: false },
            },
            {
                path: "products/:id",
                element: <ProductDetailPage />,
            },
        ],
    },
]);

export default router;

export type RouteHandle = {
    scrollRestoration?: boolean;
};

export function useRouteHandle() {
    const matches = useMatches();
    return matches.at(-1)?.handle as RouteHandle | undefined;
}
