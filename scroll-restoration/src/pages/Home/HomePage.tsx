import { Link } from "react-router-dom";

const cases = [
    {
        to: "/basic",
        title: "Basic List",
        description: "일반 목록을 확인합니다.",
    },
    {
        to: "/deffered",
        title: "Deffered List",
        description: "데이터가 늦게 로딩되는 환경을 확인합니다.",
    },
    {
        to: "/infinite",
        title: "Infinite List",
        description: "무한 스크롤 환경을 확인합니다.",
    },
    {
        to: "/virtualized",
        title: "Virtualized List",
        description: "가상 리스트 환경을 확인합니다.",
    },
    {
        to: "/infinite-virtualized",
        title: "Infinite Virtualized List",
        description: "무한 로딩과 가상 리스트 조합을 확인합니다.",
    },
];

export default function HomePage() {
    return (
        <section>
            <div className="mb-8">
                <p className="text-sm font-semibold text-blue-700">
                    CSR scroll restoration cases
                </p>
                <h1 className="mt-2 text-3xl font-bold text-slate-950">
                    스크롤 복원 테스트 페이지
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                    실제 복원 로직을 붙이기 전에, 일반 목록과 무한 스크롤,
                    가상화 리스트에서 목록과 상세를 오가는 흐름을 재현합니다.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                {cases.map((item) => (
                    <Link
                        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        key={item.to}
                        to={item.to}
                    >
                        <h2 className="text-lg font-bold text-slate-950">
                            {item.title}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            {item.description}
                        </p>
                    </Link>
                ))}
            </div>
        </section>
    );
}
