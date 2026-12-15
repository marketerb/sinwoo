import type { Metadata, Viewport } from "next";
import { Nanum_Myeongjo } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { getCompanyInfo } from "@/lib/supabase-client";
import {
  isValidGaId,
  SITE_URL,
  SITE_NAME,
  SITE_TITLE,
  SITE_DESCRIPTION,
  OG_TITLE,
  OG_DESCRIPTION,
} from "@/lib/site";

/* 명조 — 인용구 · 슬로건에만 쓰므로 프리로드하지 않는다 (CSS @import 체인 제거) */
const nanumMyeongjo = Nanum_Myeongjo({
  weight: ["400", "700", "800"],
  display: "swap",
  preload: false,
  variable: "--font-nanum-myeongjo",
});

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const naverVerification = process.env.NAVER_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { telephone: false },
  ...((googleVerification || naverVerification) && {
    verification: {
      ...(googleVerification && { google: googleVerification }),
      ...(naverVerification && { other: { "naver-site-verification": naverVerification } }),
    },
  }),
};

export const viewport: Viewport = {
  themeColor: "#0a0c10",
};

/*
 * 히어로 인트로 게이트 — 첫 페인트 전에 html.intro-pending 을 걸어둔다.
 * React 가 하이드레이션된 뒤에 숨기면 "다 보였다가 갑자기 숨는" 역순 깜빡임이 생긴다.
 * HeroIntro 컴포넌트가 재생을 끝내면 클래스를 지우고, 스크립트가 실패해도 4초 뒤엔 스스로 풀린다.
 * (h1 · 소개문은 게이트와 무관하게 바로 보인다 — LCP 보호, globals.css 참고)
 */
const INTRO_GATE = `try{if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("intro-pending");setTimeout(function(){document.documentElement.classList.remove("intro-pending")},4000)}}catch(e){}`;

const PRETENDARD_CSS =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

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
      className={`${nanumMyeongjo.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Pretendard — 한글 다이내믹 서브셋 (필요한 글자 범위만 내려받음) */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href={PRETENDARD_CSS} crossOrigin="anonymous" />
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
