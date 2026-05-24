import { useRouteHandle } from "@/router/Router";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";

const navItems = [
    { to: "/basic", label: "Basic" },
    { to: "/deffered", label: "Deffered" },
    { to: "/infinite", label: "Infinite" },
    { to: "/virtualized", label: "Virtualized" },
    { to: "/infinite-virtualized", label: "Infinite Virtualized" },
];

export default function Layout() {
    const meta = useRouteHandle();
    const isDefaultScrollRestoration = meta?.scrollRestoration ?? true;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-950">
            {isDefaultScrollRestoration ? <ScrollRestoration /> : null}

            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
                    <Link className="text-base font-bold" to="/">
                        Scroll Restoration
                    </Link>

                    <nav className="flex flex-wrap items-center justify-end gap-1">
                        {navItems.map((item) => (
                            <NavLink
                                className={({ isActive }) =>
                                    [
                                        "rounded-md px-3 py-2 text-sm font-medium transition",
                                        isActive
                                            ? "bg-blue-50 text-blue-700"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                                    ].join(" ")
                                }
                                key={item.to}
                                to={item.to}
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-8">
                <Outlet />
            </main>
        </div>
    );
}
