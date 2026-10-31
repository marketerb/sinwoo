"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const MENUS = [
  {
    href: "/dashboard/portfolio",
    title: "분양실적 관리",
    desc: "현장 · 시행사 · 완판 여부 · 홈페이지 노출",
    icon: "M2 19h20M4.5 19V6a1 1 0 011-1h13a1 1 0 011 1v13M9 19v-5h6v5M9 9h.01M12 9h.01M15 9h.01M9 13h.01M12 13h.01M15 13h.01",
  },
  {
    href: "/dashboard/history",
    title: "연혁 관리",
    desc: "회사 연혁 및 주요 이력",
    icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z",
  },
  {
    href: "/dashboard/company",
    title: "기본정보 수정",
    desc: "대표전화 · 이메일 · 주소 · 카카오채널",
    icon: "M12 2a10 10 0 100 20 10 10 0 000-20zM12 16v-4M12 8h.01",
  },
];

export default function Dashboard() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#f6f5f2]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold tracking-[3px] text-[#b8935a] uppercase">Sinwoo Admin</div>
            <h1 className="text-[17px] font-bold text-gray-900 leading-tight">신우아이앤씨 관리자</h1>
          </div>
          <button onClick={handleLogout} className="h-10 px-4 rounded-full text-[14px] font-semibold text-gray-600 hover:bg-gray-100">
            로그아웃
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-3">
        {MENUS.map((m) => (
          <Link key={m.href} href={m.href} className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 p-5 hover:border-[#b8935a]/40 active:scale-[.995] transition">
            <span className="h-12 w-12 shrink-0 rounded-xl bg-[#faf5ec] text-[#b8935a] flex items-center justify-center">
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d={m.icon} /></svg>
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[16px] font-bold text-gray-900">{m.title}</span>
              <span className="block text-[13px] text-gray-500 truncate">{m.desc}</span>
            </span>
            <svg width="20" height="20" fill="none" stroke="#9ca3af" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        ))}
        <Link href="/" className="block text-center text-[13px] text-gray-500 py-4 hover:text-gray-700">홈페이지 보기 →</Link>
      </main>
    </div>
  );
}
