import HomePage from "@/pages/Home/HomePage";
import PostPage from "@/pages/PostPage";
import { createBrowserRouter } from "react-router-dom";

const router = createBrowserRouter([
    {
        path: "/",
        children: [
            {
                path: "/",
                element: <HomePage />,
            },
            {
                path: "/post/:id",
                element: <PostPage />,
            },
        ],
    },
]);

export default router;
