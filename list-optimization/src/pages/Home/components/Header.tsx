import { options, type Option } from "@/pages/Home/HomePage";
import type { Product, ProductListResponse } from "@/services/post";

interface HeaderProps {
    products?: Product[];
    lastPage?: ProductListResponse;
    mode: Option;
    setMode: (mode: Option) => void;
}

const Header = ({ products, lastPage, mode, setMode }: HeaderProps) => {
    return (
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-5">
                <div className="flex items-end justify-between">
                    <div>
                        <div className="flex flex-row gap-4">
                            <p className="text-sm font-medium text-emerald-700">
                                Mock Product API
                            </p>

                            <div className="text-[12px]">
                                <select
                                    value={mode}
                                    onChange={(e) =>
                                        setMode(e.target.value as Option)
                                    }
                                >
                                    {options.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <h1 className="mt-1 text-3xl font-bold tracking-normal">
                            상품 목록
                        </h1>
                    </div>

                    <dl className="grid grid-cols-3 gap-3 text-sm text-zinc-600">
                        <div>
                            <dt className="font-medium text-zinc-900">
                                페이지
                            </dt>
                            <dd>
                                {lastPage?.page ?? 1}/
                                {lastPage?.totalPages ?? 0}
                            </dd>
                        </div>
                        <div>
                            <dt className="font-medium text-zinc-900">조회</dt>
                            <dd>{products ? `${products.length}개` : "-"}</dd>
                        </div>
                        <div>
                            <dt className="font-medium text-zinc-900">전체</dt>
                            <dd>{lastPage ? `${lastPage.total}개` : "-"}</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </header>
    );
};

export default Header;
