import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { getCompanyInfo } from "@/lib/supabase-client";
import { isValidGaId } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "신우아이앤씨 | 분양대행·부동산 개발 전문기업 SINWOO Inc.",
  description: "서울 마곡 기반 전문 부동산 솔루션 프로바이더. 분양대행, 개발컨설팅, 투자자문, PM 서비스. 11년 32건 성공 프로젝트.",
  keywords: "분양대행, 부동산개발, 분양대행사, 마곡분양, 투자자문, 개발PM, 신우아이앤씨, SINWOO",
  openGraph: {
    title: "신우아이앤씨 SINWOO Inc. — 전문 부동산 솔루션",
    description: "분양대행·개발컨설팅·투자자문·PM. Above & Beyond — 기대를 뛰어넘는 부동산 파트너",
    type: "website",
    locale: "ko_KR",
  },
  icons: { icon: "/favicon.ico" },
};

/*
 * 히어로 인트로 게이트 — 첫 페인트 전에 html.intro-pending 을 걸어둔다.
 * React 가 하이드레이션된 뒤에 숨기면 "다 보였다가 갑자기 숨는" 역순 깜빡임이 생긴다.
 * HeroIntro 컴포넌트가 재생을 끝내면 클래스를 지우고, 스크립트가 실패해도 4초 뒤엔 스스로 풀린다.
 */
const INTRO_GATE = `try{if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("intro-pending");setTimeout(function(){document.documentElement.classList.remove("intro-pending")},4000)}}catch(e){}`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  /* GA4 ID를 Supabase에서 서버사이드로 읽어옴 */
  let gaId: string | undefined;
  try {
    const company = await getCompanyInfo();
    const raw = String(company?.ga_tracking_id ?? "").trim();
    /* 형식이 맞는 ID 만 인라인 스크립트에 넣는다 (DB 값 그대로 주입 금지) */
    gaId = isValidGaId(raw) ? raw : undefined;
  } catch {
    /* DB 미연결 시 GA 없이 정상 렌더 */
  }

  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Pretendard — 한글 다이내믹 서브셋 (필요한 글자 범위만 내려받음) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
        {/* Google Analytics 4 — 관리자에서 ID 입력 시 자동 활성화 */}
        {gaId && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
