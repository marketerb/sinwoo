"use client";

import Navigation from "./Navigation";
import HeroIntro from "./HeroIntro";
import { COMPANY_PROFILE_PDF, COMPANY_PROFILE_FILENAME, DEFAULT_PHONE } from "../config";
import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Portfolio, groupByYear, groupByRegion, saleBadge } from "@/lib/portfolio";
import { heroMapWillRun } from "@/lib/webgl";

/* 본사 3D 지도는 데스크톱·WebGL 환경에서만 필요하므로 클라이언트에서 지연 로드한다 */
const HeroMap = dynamic(() => import("./HeroMap"), { ssr: false });

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 히어로 숫자 최종값 — 서버 HTML 에 그대로 찍히고, 카운트업은 이 값으로 끝난다 */
const UNITS = 11000;
const BRANCHES = 6;

/* 모노크롬 미니멀 — 골드는 극소량 액센트로만 사용 */
const G = {
  gold: "#b8935a", gold2: "#d4ad6e", goldPale: "#faf5ec",
  dark: "#111111",
  dark2: "#333333", muted: "#6b6b6b",
  light: "#FAFAFA",
  lighter: "#F5F5F5",
  border: "rgba(0,0,0,0.08)", borderGold: "rgba(184,147,90,0.35)",
};

/* SVG 아이콘 헬퍼 — Feather/Heroicons 스타일 라인 아이콘 */
const Ico = ({ d, size = 28 }: { d: string | string[]; size?: number }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const icons = {
  building:   ["M2 19h20M4.5 19V6a1 1 0 011-1h13a1 1 0 011 1v13M9 19v-5h6v5M9 9h.01M12 9h.01M15 9h.01M9 13h.01M12 13h.01M15 13h.01"],
  chartBars:  ["M3 3v18h18M7 16V9M12 16V5M17 16v-4"],
  trendUp:    ["M22 7L13.5 15.5 8.5 10.5 2 17M16 7h6v6"],
  clipboard:  ["M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"],
  layers:     ["M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"],
  award:      ["M12 2a6 6 0 100 12 6 6 0 000-12zM15.477 12.89L17 22l-5-3-5 3 1.523-9.11"],
  share:      ["M18 2a3 3 0 100 6 3 3 0 000-6zM6 9a3 3 0 100 6 3 3 0 000-6zM18 16a3 3 0 100 6 3 3 0 000-6zM8.59 13.51l6.83 3.98M15.41 6.51L8.59 10.49"],
  chat:       ["M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"],
  mail:       ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6"],
  mapPin:     ["M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 10a2 2 0 100-4 2 2 0 000 4z"],
  chevronUp:  ["M18 15l-6-6-6 6"],
  arrow:      ["M5 12h14M13 6l6 6-6 6"],
  phone:      ["M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.64A2 2 0 012 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.91a16 16 0 006.18 6.18l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"],
};

/* ─── 콘텐츠 데이터 ─── */

/* 사업영역 — 지명원 기준 4개 영역 */
const SCOPES = [
  {
    tab: "분양대행", en: "Distribution", icon: icons.building,
    title: "현장에 맞는 전략으로, 100% 성공 분양을 목표로 합니다",
    desc: "아파트 · 오피스텔 · 지식산업센터 · 상업시설 등 현장 특성에 적합한 마케팅 방식을 개발하고, 전문 영업조직을 구성·투입해 계약과 고객관리까지 책임집니다.",
    flow: ["사업지 분석 · 타겟 설정 · 상품 컨셉 도출", "마케팅 전략 수립 · 광고홍보 · 가망고객 DB 확보", "전문 영업조직 투입 · 청약 · 계약 · 사후 고객관리"],
    tags: ["아파트", "오피스텔", "지식산업센터", "복합상업시설", "호텔"],
    metricLabel: "누적 분양 세대·실", metric: "11,000+",
  },
  {
    tab: "개발 컨설팅", en: "Consulting", icon: icons.chartBars,
    title: "최유효 이용분석으로 사업의 방향을 먼저 정합니다",
    desc: "입지환경 · 인문사회 환경 · 관련 법규 · 시장 동향을 분석하고, 사업수지와 가격 분석을 통해 고객 이익을 극대화하는 최적의 개발 전략을 제시합니다.",
    flow: ["시장조사 · 입지 및 법규 검토", "SWOT 분석 · 상품 포지셔닝", "사업성 검토 · 전략 수립 · 실행 로드맵"],
    tags: ["시장조사", "SWOT분석", "사업성검토", "전략수립"],
    metricLabel: "분석 기반 의사결정", metric: "Data-driven",
  },
  {
    tab: "투자자문", en: "Investment", icon: icons.trendUp,
    title: "준공 전후 매입·매각의 최적 투자 솔루션",
    desc: "건축물의 매입 · 매각을 위한 가치 평가와 투자 구조 설계, 우량 투자자 매칭까지 투자 전 과정을 자문합니다.",
    flow: ["자산 가치 평가 · 시장 비교 분석", "매입 · 매각 전략 및 투자 구조 설계", "투자자 매칭 · 거래 종결 지원"],
    tags: ["매입자문", "매각자문", "공동주택", "수익형 부동산"],
    metricLabel: "전문 네트워크", metric: "건설사 · 시행사 · 금융",
  },
  {
    tab: "개발 PM", en: "Project Management", icon: icons.clipboard,
    title: "사업지 선정부터 사후관리까지, 프로젝트 전 과정을 대행합니다",
    desc: "사업기획 · 인허가 · 분양 · 준공 이후 관리까지 프로젝트의 일정과 리스크를 통합 관리해 사업의 시작과 끝을 책임집니다.",
    flow: ["사업지 선정 · 사업기획 · 인허가 지원", "분양 · 시공 단계 일정 및 리스크 관리", "준공 · 입주 · 사후관리"],
    tags: ["사업기획", "인허가", "분양", "사후관리"],
    metricLabel: "수행 현장", metric: "{P} Projects",
  },
];

/* 분양 프로세스 — 6단계 */
const PROCESS = [
  { step: "01", title: "분양대행 의뢰", sub: "업무범위 · 대행계약", desc: "사업주와 업무 범위를 협의하고 분양대행 계약을 체결합니다. 현장 전담 TF를 구성해 첫날부터 실행 체계를 갖춥니다.", items: ["업무 범위 결정", "대행 계약 체결", "전담팀 구성"] },
  { step: "02", title: "환경분석 · 검토", sub: "입지 · 법규 · 타당성", desc: "입지환경과 인문·사회 환경, 관련 법규와 시장 동향을 분석해 사업의 타당성을 검토합니다.", items: ["입지환경 · 상권 분석", "관련 법규 검토", "사업 타당성 검토"] },
  { step: "03", title: "타겟 설정", sub: "표적시장 · 상품 컨셉", desc: "표적 시장을 선정하고 상품 컨셉을 도출합니다. 수요를 측정해 분양 전략의 기준을 세웁니다.", items: ["표적시장 선정", "상품 컨셉 도출", "수요 측정"] },
  { step: "04", title: "마케팅 전략 수립", sub: "차별화 · 광고홍보 · DB", desc: "상품 차별화 포인트를 정하고 광고홍보 기획과 가망고객 DB 확보 전략을 수립합니다.", items: ["상품 차별화 전략", "광고 · 홍보 기획", "가망고객 DB 확보"] },
  { step: "05", title: "사전 마케팅", sub: "사업설명회 · 가망고객", desc: "사업설명회와 사전 홍보를 통해 가망고객을 확보하고 본 분양의 열기를 만듭니다.", items: ["사업설명회 개최", "가망고객 확보", "사전 홍보 집행"] },
  { step: "06", title: "분양운영 · 계약", sub: "청약 · 계약 · 고객관리", desc: "청약과 분양 상담, 계약 체결과 고객관리까지 현장 운영 전반을 책임집니다.", items: ["청약 · 분양 상담", "계약 체결", "입주 고객 관리"] },
];

/* 회사 연혁 — 지명원 기준 법인 이력 */
const milestones = [
  { year: "2015", month: "04", title: "하이앤드컴퍼니 설립", desc: "부동산 개발·분양대행 사업 개시" },
  { year: "2017", month: "02", title: "하이앤드컴퍼니 법인변경", desc: "사업 영역 확장 및 조직 재편" },
  { year: "2021", month: "06", title: "주식회사 신우아이앤씨 설립", desc: "현 법인 출범 · 마곡 본사" },
  { year: "현재", month: "",   title: "누적 {P}개 현장 수행", desc: "전국 {R}개 시·도 · 11,000세대·실" },
];

const BRANDS = ["힐스테이트", "아이파크", "자이 Xi", "푸르지오", "한화 포레나", "두산위브", "힘찬건설", "문영건설", "현대 프리미어캠퍼스", "마크폴리스"];

export interface HomeCompany {
  phone?: string;
  address?: string;
  kakao_channel?: string;
}

export default function HomeClient({
  initialProjects,
  initialCompany,
  years,
}: {
  initialProjects: Portfolio[];
  initialCompany: HomeCompany | null;
  /** 업력 (현재 연도 - 2015) — 서버에서 계산해 하이드레이션 불일치를 막는다 */
  years: number;
}) {
  /* 서버 렌더 시엔 최종값을 그대로 보여주고(검색엔진 · 첫 화면), 카운트업이 시작될 때만 0 으로 되돌린다 */
  const [counts, setCounts] = useState({ y: years, p: 1, u: UNITS, b: BRANCHES });
  const countsStarted = useRef(false);
  const [showTop, setShowTop] = useState(false);
  const company = initialCompany;
  /* 히어로 배경영상 — 모바일은 경량 SD, 데스크톱은 HD.
   * 데스크톱 + WebGL 에서는 3D 지도가 영상을 덮으므로 영상을 아예 받지 않고, 지도가 실패할 때만 붙인다. */
  const [heroVideo, setHeroVideo] = useState<string | null>(null);
  const [scope, setScope] = useState(0);
  const [step, setStep] = useState(0);
  /* 상담 신청 폼 상태 */
  const [formState, setFormState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [formError, setFormError] = useState("");
  /* 분양실적 — 서버에서 DB(없으면 지명원 기준 기본값)로 채워 내려온다 (ISR) */
  const projects = initialProjects;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (reducedMotion()) return;          // 모션 최소화: 영상 없이 포스터만
      if (heroMapWillRun()) return;         // 3D 지도가 덮는다 — 실패 시 onMapFallback 에서 붙인다
      setHeroVideo(window.matchMedia("(max-width: 767px)").matches ? "/hero-bg-mobile.mp4" : "/hero-bg.mp4");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const onMapFallback = useCallback(() => {
    if (reducedMotion()) return;
    setHeroVideo((v) => v ?? "/hero-bg.mp4");
  }, []);

  /* 스크롤 리빌 */
  useEffect(() => {
    const items = document.querySelectorAll(".fade-in-on-scroll, .rise");
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    items.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* 스크롤 탑버튼 표시 여부 */
  useEffect(() => {
    const fn = () => setShowTop(window.scrollY > 500);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  /* 히어로 숫자 카운트업 — 인트로가 끝나면 시작 */
  const animateCounts = useCallback(() => {
    if (countsStarted.current) return;
    countsStarted.current = true;
    if (reducedMotion()) return;            // 최종값 그대로 둔다
    /* 지명원 기준: 확인 가능 분양 세대·실 11,000+ · 프로젝트 수는 실적 데이터 기준(p는 진행률) */
    const targets = { y: years, p: 1, u: UNITS, b: BRANCHES };
    setCounts({ y: 0, p: 0, u: 0, b: 0 });
    const dur = 1400, start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setCounts({ y: Math.round(e * targets.y), p: e, u: Math.round(e * targets.u), b: Math.round(e * targets.b) });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [years]);

  /* 상담 신청 → /api/contact 로 전송 (담당자 이메일 발송) */
  async function submitContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (formState === "sending") return;

    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || ""),
      phone: String(fd.get("phone") || ""),
      email: String(fd.get("email") || ""),
      subject: String(fd.get("subject") || ""),
      message: String(fd.get("message") || ""),
    };

    setFormState("sending");
    setFormError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setFormState("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error || "신청 접수에 실패했습니다.");
        setFormState("error");
      }
    } catch {
      setFormError("네트워크 오류로 신청을 보내지 못했습니다.");
      setFormState("error");
    }
  }

  const phone = company?.phone || DEFAULT_PHONE;
  const telHref = `tel:${phone.replace(/[^0-9]/g, "")}`;

  /* 실적 집계 — 건수 · 지역 · 연도별 · 완판 */
  const total = projects.length;
  const regions = groupByRegion(projects);
  const maxRegion = Math.max(1, ...regions.map(r => r.count));
  const timelineGroups = groupByYear(projects);
  const soldOutCount = projects.filter(p => p.sold_out).length;
  const firstYear = timelineGroups.length ? timelineGroups[timelineGroups.length - 1].year : 2015;
  const lastYear = timelineGroups.length ? timelineGroups[0].year : 2026;
  const fill = (t: string) => t.replace("{P}", String(total)).replace("{R}", String(regions.length));

  return (
    <div style={{ background: "#fff" }}>
      <Navigation />

      {/* ═══════════════ HERO ═══════════════ */}
      <section id="home" className="hero">
        {/* 배경: 영상(폴백) → 데스크톱에선 마곡 3D 지도가 이 위를 덮는다 */}
        <div className="hero__media" aria-hidden="true">
          <Image src="/hero-poster.jpg" alt="" fill sizes="100vw" preload className="hero__poster" />
          {heroVideo && (
            <video autoPlay muted loop playsInline preload="metadata" key={heroVideo}>
              <source src={heroVideo} type="video/mp4" />
            </video>
          )}
        </div>
        <HeroMap heroId="home" onFallback={onMapFallback} />
        <div className="hero__shade" aria-hidden="true" />

        {/* 인트로 프레임 — 0→100% 가 오르며 테두리가 그려진다 */}
        <HeroIntro onDone={animateCounts} />

        {/* Side label */}
        <div className="hero__side hidden lg:block" aria-hidden="true">SINWOO Inc. · Est. 2015 · Magok, Seoul</div>

        <div className="shell hero__in">
          <h1>
            <span className="eyebrow hero__kw">분양대행사 신우아이앤씨</span>{" "}
            <em>부동산의 가치를</em><br />설계하고 완성합니다
          </h1>
          <p className="lede">
            2015년부터 전국의 아파트 · 오피스텔 · 지식산업센터 · 상업시설을 맡아온 분양대행사입니다.
            개발 컨설팅부터 투자자문, PM까지 사업의 시작과 끝을 책임지는 <b>부동산 전문 파트너</b>입니다.
          </p>
          <div className="hero__cta">
            <a href="#contact" className="btn btn--white">사업 문의하기</a>
            <Link href="/portfolio" className="btn btn--ghost">실적 {total}건 보기</Link>
            {COMPANY_PROFILE_PDF && (
              <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME} className="btn btn--ghost">
                지명원 내려받기
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 11l5 5 5-5M4 21h16"/></svg>
              </a>
            )}
          </div>

          <dl className="hero__stats num">
            <div><dt>업력</dt><dd>{counts.y}<small>년+</small></dd></div>
            <div><dt>누적 프로젝트</dt><dd>{Math.round(counts.p * total)}<small>건</small></dd></div>
            <div><dt>분양 세대 · 실</dt><dd>{counts.u.toLocaleString()}<small>+</small></dd></div>
            <div><dt>전문 영업본부</dt><dd>{counts.b}<small>개</small></dd></div>
          </dl>
        </div>

        <a className="hero__scroll" href="#about" aria-label="아래로 스크롤">
          <span>SCROLL</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </a>
      </section>

      {/* ═══════════════ PARTNER BRANDS (marquee) ═══════════════ */}
      <section className="sec sec--tight sec--paper" style={{ borderBottom: `1px solid ${G.border}` }}>
        <div className="shell" style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: ".65rem", letterSpacing: "3px", color: G.gold, textTransform: "uppercase", fontWeight: 700, marginBottom: "6px" }}>Partners</div>
          <p style={{ fontSize: ".85rem", color: G.muted }}>신우아이앤씨가 분양을 함께한 주요 브랜드</p>
        </div>
        <div className="marquee" aria-label="협력 브랜드">
          <div className="marquee__track">
            {[...BRANDS, ...BRANDS].map((b, i) => <span key={i} className="brand-chip" aria-hidden={i >= BRANDS.length}>{b}</span>)}
          </div>
        </div>
      </section>

      {/* ═══════════════ ABOUT ═══════════════ */}
      <section id="about" className="sec">
        <div className="shell">
          <div className="grid md:grid-cols-2 gap-14 md:gap-24 items-start">
            <div className="rise">
              <p className="eyebrow">About SINWOO</p>
              <h2 className="h-section">기대를 뛰어넘는<br /><em>부동산 전문 파트너</em></h2>
              <p className="lede" style={{ maxWidth: "46ch" }}>
                <strong style={{ color: G.dark, fontWeight: 700 }}>주식회사 신우아이앤씨</strong>는 2015년부터 전국 {regions.length}개 시·도에서 {total}개 현장을 맡아온 분양대행사입니다.
                전문적인 지식과 경험을 바탕으로 고객의 가치와 신뢰를 최우선으로 삼아, 시장분석 · 개발기획 · 투자자문 · 분양마케팅 · 프로젝트 관리까지 사업 전 과정의 통합 솔루션을 제공합니다.
              </p>
              <div style={{ marginTop: "28px", background: G.light, border: `1px solid ${G.border}`, padding: "22px 26px", borderRadius: "16px" }}>
                <h3 style={{ fontSize: "1.25rem", fontStyle: "italic", fontFamily: "var(--font-serif)", color: G.dark, marginBottom: "6px" }}>&ldquo;Above &amp; Beyond&rdquo;</h3>
                <p style={{ fontSize: ".82rem", color: G.muted, lineHeight: "1.7" }}>기대를 뛰어넘다 — 그 이상을 위해 최선을 다하는 신우아이앤씨의 약속입니다.</p>
              </div>
              <div className="hero__cta" style={{ marginTop: "28px" }}>
                <a href="#business" className="btn btn--ink">사업영역 보기</a>
                <a href={telHref} className="btn btn--line">TEL {phone}</a>
              </div>
            </div>
            <div className="rise" style={{ transitionDelay: "120ms" }}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: icons.layers, title: "맞춤형 전략", desc: "프로젝트별 최적 전략과 이용기획" },
                  { icon: icons.award,  title: "풍부한 경험", desc: `${years}년 ${total}건 성공 프로젝트 노하우` },
                  { icon: icons.share,  title: "전문 네트워크", desc: "건설사·시행사 전문 협력 네트워크" },
                  { icon: icons.chat,   title: "커뮤니케이션", desc: "신속한 소통으로 프로젝트 가속화" },
                ].map((item, i) => (
                  <div key={i} className="feature-tile">
                    <div style={{ color: G.dark, marginBottom: "12px" }}><Ico d={item.icon} size={24} /></div>
                    <div style={{ fontSize: ".9rem", fontWeight: 700, color: G.dark, marginBottom: "4px" }}>{item.title}</div>
                    <div style={{ fontSize: ".76rem", color: G.muted, lineHeight: "1.6" }}>{item.desc}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "12px", padding: "24px 26px", background: G.dark, color: "#fff", borderRadius: "16px" }}>
                <div style={{ fontSize: ".66rem", letterSpacing: "2.5px", color: G.gold2, textTransform: "uppercase", fontWeight: 700, marginBottom: "12px" }}>Why SINWOO?</div>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "8px", fontSize: ".85rem", color: "rgba(255,255,255,.82)" }}>
                  {[`${years}년 분양대행 전문 경험`, `${total}건 성공 프로젝트 실적`, "6개 전문 영업본부 보유", "대형 건설 브랜드 협력 이력", "성공 분양 100% 목표의식"].map((t, i) => (
                    <li key={i} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <span style={{ width: 16, height: 16, borderRadius: "50%", background: "rgba(212,173,110,.18)", color: G.gold2, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                      </span>{t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* ── 분양은 사람이 합니다 — 3 pillars ── */}
          <div style={{ marginTop: "clamp(56px,8vw,88px)" }}>
            <div className="sec__head rise" style={{ marginBottom: "32px" }}>
              <p className="eyebrow">Why SINWOO</p>
              <h2 className="h-section">분양은 사람이 합니다</h2>
            </div>
            <div className="pillars">
              {[
                { t: "분양 전문가로만 구성된 조직", d: "아파트 · 주상복합 · 상업시설 · 오피스텔 · 지식산업센터를 두루 경험한 인력으로 팀을 꾸립니다. 대표이사 직속 개발사업부 · 마케팅기획부 아래 6개 영업본부가 현장에 붙습니다." },
                { t: "시장조사에서 시작하는 전략", d: "입지환경 · 인문사회 환경 · 관련 법규 · 시장 동향을 먼저 분석합니다. 사업수지와 가격 분석으로 숫자를 확인한 다음에 팔기 시작합니다." },
                { t: "시작과 끝을 함께 책임집니다", d: "사업지 선정 · 인허가 · 분양 · 준공 이후 관리까지 PM으로 이어집니다. 분양이 끝나면 사라지는 분양대행사가 아닙니다." },
              ].map((p, i) => (
                <article key={i} className="pillar rise" style={{ transitionDelay: `${i * 90}ms` }}>
                  <div className="pillar__no">0{i + 1}</div>
                  <h3 className="h-card">{p.t}</h3>
                  <p>{p.d}</p>
                </article>
              ))}
            </div>
          </div>

          {/* ── 회사 연혁 ── */}
          <div className="history-block rise">
            <p className="eyebrow">History</p>
            <p style={{ fontSize: "1.1rem", fontWeight: 700, color: G.dark, marginBottom: "28px" }}>2015년부터 이어온 발자취</p>
            <div className="history-grid">
              {milestones.map((m, i) => (
                <div key={i} className={`history-item${i === milestones.length - 1 ? " history-item-now" : ""}`}>
                  <div className="history-dot" />
                  <div className="history-year">{m.year}{m.month && <span>.{m.month}</span>}</div>
                  <div className="history-title">{fill(m.title)}</div>
                  <div className="history-desc">{fill(m.desc)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ BUSINESS SCOPE (다크 · 탐색기) ═══════════════ */}
      <section id="business" className="sec sec--dark">
        <div className="shell">
          <div className="sec__head rise">
            <p className="eyebrow">Business Scope</p>
            <h2 className="h-section">분양대행 · 분양마케팅 · 부동산 개발 컨설팅까지<br className="hidden md:block" /> 종합적인 해결방안을 제시합니다</h2>
            <p className="lede">분양대행 · 개발 컨설팅 · 투자자문 · 개발 PM. 네 가지 영역을 한 팀이 이어서 수행합니다. 영역을 눌러보세요.</p>
          </div>

          <div className="scope rise">
            <div className="scope__tabs" role="tablist" aria-label="사업 영역">
              {SCOPES.map((s, i) => (
                <button key={i} type="button" role="tab" className="scope__tab" aria-selected={scope === i}
                  id={`scope-tab-${i}`} aria-controls={`scope-panel-${i}`}
                  onClick={() => setScope(i)} onMouseEnter={() => setScope(i)}>
                  <b>0{i + 1}</b>
                  <div><strong>{s.tab}</strong><span>{s.en}</span></div>
                  <Ico d={icons.arrow} size={18} />
                </button>
              ))}
            </div>
            {/* 네 영역 모두 HTML 에 렌더하고 선택되지 않은 패널은 hidden 으로 숨긴다 (검색엔진이 전체 내용을 읽도록) */}
            <div className="scope__panel" data-index={`0${scope + 1}`}>
              {SCOPES.map((cur, i) => (
                <div key={i} className="scope__panel-in" role="tabpanel" id={`scope-panel-${i}`}
                  aria-labelledby={`scope-tab-${i}`} hidden={scope !== i}>
                  <div style={{ color: G.gold2, marginBottom: "18px" }}><Ico d={cur.icon} size={34} /></div>
                  <h3 className="h-card">{cur.title}</h3>
                  <p>{cur.desc}</p>
                  <ol className="scope__flow">
                    {cur.flow.map((f, k) => <li key={k}><b>{String(k + 1).padStart(2, "0")}</b><span>{f}</span></li>)}
                  </ol>
                  <div className="scope__tags">{cur.tags.map((t, k) => <span key={k}>{t}</span>)}</div>
                  <div className="scope__metric"><span>{cur.metricLabel}</span><b>{fill(cur.metric)}</b></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ PROCESS ═══════════════ */}
      <section id="process" className="sec sec--paper">
        <div className="shell">
          <div className="sec__head rise">
            <p className="eyebrow">How We Work</p>
            <h2 className="h-section">분양 프로세스</h2>
            <p className="lede">사업지 의뢰부터 계약 · 고객관리까지, 한 팀이 여섯 단계를 이어서 수행합니다. 현장 특성에 적합한 마케팅 방안을 개발하고 전문 영업조직을 투입해 <strong style={{ color: G.dark }}>100% 성공 분양</strong>을 목표로 합니다.</p>
          </div>

          <div className="proc rise">
            <ol className="proc__steps" role="tablist" aria-label="분양 프로세스 단계">
              {PROCESS.map((p, i) => (
                <li key={i}>
                  <button type="button" role="tab" className="proc__step" aria-selected={step === i}
                    id={`proc-tab-${i}`} aria-controls={`proc-panel-${i}`}
                    onClick={() => setStep(i)} onMouseEnter={() => setStep(i)}>
                    <span className="proc__dot num">{p.step}</span>
                    <span className="proc__label">{p.title}</span>
                    <span className="proc__sub">{p.sub}</span>
                  </button>
                </li>
              ))}
            </ol>
            {/* 여섯 단계 모두 HTML 에 렌더하고 선택되지 않은 단계는 hidden */}
            <div className="proc__panel" aria-live="polite">
              {PROCESS.map((st, i) => (
                <div key={i} className="proc__panel-in" role="tabpanel" id={`proc-panel-${i}`}
                  aria-labelledby={`proc-tab-${i}`} hidden={step !== i}>
                  <span className="proc__no num">STEP {st.step} / {String(PROCESS.length).padStart(2, "0")}</span>
                  <h3 className="h-card">{st.title}</h3>
                  <p>{st.desc}</p>
                  <ul className="proc__items">{st.items.map((it, k) => <li key={k}>{it}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>

          {/* 조직 구성 — 지명원 조직도 반영 */}
          <div className="card-white rise" style={{ marginTop: "56px" }}>
            <p className="eyebrow">Organization</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
              <p style={{ fontSize: "1.1rem", fontWeight: 700, color: G.dark }}>현장에 투입되는 전문 조직</p>
              <p style={{ fontSize: ".78rem", color: G.muted }}>대표이사 직속 개발사업부 · 마케팅기획부 + 6개 전문 영업본부</p>
            </div>
            <div className="org-grid">
              {[
                { t: "개발사업부", d: "시장조사 · 타당성조사 · 사업제안 · 부동산개발·시행" },
                { t: "마케팅기획부", d: "분양대행 전문 마케팅 기획" },
                { t: "영업관리팀", d: "영업본부 운영 · 계약 관리" },
                { t: "영업 1~6본부", d: "현장별 전문 영업조직 구성·투입" },
                { t: "법률·세무 고문", d: "프로젝트 리스크 자문" },
              ].map((o, i) => (
                <div key={i} className="org-card">
                  <div style={{ fontSize: ".88rem", fontWeight: 700, color: G.dark, marginBottom: "4px" }}>{o.t}</div>
                  <div style={{ fontSize: ".74rem", color: G.muted, lineHeight: "1.6" }}>{o.d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ PORTFOLIO ═══════════════ */}
      <section id="portfolio" className="sec sec--line">
        <div className="shell">
          <div className="sec__head rise" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "24px" }}>
            <div>
              <p className="eyebrow">Track Record</p>
              <h2 className="h-section">분양대행 실적 · 프로젝트 현황</h2>
              <p className="lede">전국 {regions.length}개 시·도에서 {total}개 현장을 수행했습니다. 수도권을 중심으로 충청 · 영남까지 이어집니다.</p>
            </div>
            <div className="num" style={{ fontSize: "clamp(56px,7vw,100px)", fontWeight: 200, letterSpacing: "-.04em", lineHeight: 1, color: G.dark }}>
              {total}<span style={{ fontSize: "1rem", color: G.gold, letterSpacing: ".1em", fontWeight: 600, marginLeft: "8px" }}>PROJECTS</span>
              {soldOutCount > 0 && <div className="pf-soldout-sum">완판 {soldOutCount}개 현장</div>}
            </div>
          </div>

          {/* ── 전국 현장 분포 지도 ── */}
          <div className="card-white rise" style={{ background: G.light, marginBottom: "20px" }}>
            <div className="map-head">
              <div>
                <div style={{ fontSize: ".65rem", letterSpacing: "3px", color: G.gold, textTransform: "uppercase", marginBottom: "6px", fontWeight: 700 }}>Nationwide Coverage</div>
                <p style={{ fontSize: "1.1rem", fontWeight: 700, color: G.dark }}>전국 {regions.length}개 시·도, {total}개 현장</p>
              </div>
              <p style={{ fontSize: ".78rem", color: G.muted }}>원이 클수록 수행 현장이 많은 지역입니다</p>
            </div>

            <div className="map-wrap">
              <div className="map-canvas">
                <svg viewBox="0 0 380 500" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="신우아이앤씨 전국 현장 분포 지도">
                  <path
                    d="M101 22 Q84 60 75 100 Q80 135 88 167 Q70 178 57 194 Q74 218 88 239
                       Q94 262 97 283 Q86 320 79 355 Q75 385 75 411 Q86 440 97 461
                       Q128 455 158 444 Q179 434 198 422 Q209 416 220 411 Q240 411 260 411
                       Q267 408 273 405 Q298 393 321 378 Q334 354 343 328 Q349 300 352 272
                       Q350 247 348 222 Q346 197 343 172 Q334 145 326 117 Q317 100 308 83
                       Q291 58 273 33 Q264 20 255 6 Q178 14 101 22 Z"
                    fill="#f2efe9" stroke={G.gold} strokeWidth="1" strokeOpacity="0.35" strokeLinejoin="round"
                  />
                  <ellipse cx="93" cy="482" rx="22" ry="10" fill="#f2efe9" stroke={G.gold} strokeWidth="1" strokeOpacity="0.25" />
                  {regions.map((r) => {
                    const rad = 6 + Math.sqrt(r.count) * 5;
                    const strong = r.count / maxRegion;
                    return (
                      <g key={r.name} className="map-marker">
                        <circle cx={r.x} cy={r.y} r={rad} fill={G.gold} fillOpacity={0.14 + strong * 0.5} stroke={G.gold} strokeWidth="1.5" />
                        <text x={r.x} y={r.y + 4} textAnchor="middle" style={{ fontSize: "13px", fontWeight: 800, fill: strong > 0.4 ? "#fff" : G.gold }}>{r.count}</text>
                        <text x={r.x} y={r.y + rad + 15} textAnchor="middle" style={{ fontSize: "12px", fontWeight: 700, fill: G.dark2 }}>{r.name}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="map-list">
                {regions.filter(r => r.count > 1).map((r) => {
                  const rest = r.count - r.sites.length;
                  return (
                    <div key={r.name} className="map-row">
                      <div className="map-row-top">
                        <span className="map-row-name">{r.name}</span>
                        <span className="map-row-count">{r.count}<em>건</em></span>
                      </div>
                      {r.areas && <p className="map-row-areas">{r.areas}</p>}
                      <p className="map-row-sites">
                        {r.sites.join(" · ")}
                        {rest > 0 && <span className="map-row-rest"> 외 {rest}건</span>}
                      </p>
                    </div>
                  );
                })}
                <div className="map-mini">
                  {regions.filter(r => r.count === 1).map((r) => (
                    <div key={r.name} className="map-mini-item">
                      <div className="map-row-top" style={{ marginBottom: "3px" }}>
                        <span className="map-row-name" style={{ fontSize: ".92rem" }}>{r.name}</span>
                        <span className="map-row-count">1<em>건</em></span>
                      </div>
                      <p className="map-row-sites">{r.sites[0]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card-white rise">
            <p className="eyebrow">{firstYear} → {lastYear} 전체 진행 프로젝트</p>
            {timelineGroups.map((group) => (
              <div key={group.year} className="tl-group">
                <div className="tl-group-year num">{group.year}</div>
                <div className="tl-group-items">
                  {group.items.map((item) => {
                    const badge = saleBadge(item);
                    const meta = [item.developer && `시행 ${item.developer}`, item.brand].filter(Boolean).join(" · ");
                    return (
                      <span key={item.id ?? item.title} className={`tl-chip${meta ? " tl-chip--rich" : ""}`}>
                        <span className="tl-chip-name">{item.title}</span>
                        {badge && <em className={`tl-badge${item.sold_out ? " tl-badge--sold" : ""}`}>{badge}</em>}
                        {meta && <small className="tl-chip-meta">{meta}</small>}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="pf-more">
              <Link href="/portfolio" className="btn btn--line">전체 실적 보기</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CEO MESSAGE (다크) ═══════════════ */}
      <section id="ceo-message" className="sec sec--dark">
        <div className="shell">
          <figure className="quote rise" style={{ margin: 0 }}>
            <div>
              <p className="eyebrow">CEO Message</p>
              <blockquote>&ldquo;고객의 성공이 곧 <span>우리의 성장</span>입니다.&rdquo;</blockquote>
              <p className="quote__body">
                풍부한 경험과 전문성을 바탕으로 프로젝트의 성공을 위한 최적의 솔루션을 제공하겠습니다. 신우아이앤씨는 고객과의 신뢰 관계를 최우선으로 생각하며, 언제나 고객의 편에서 최선의 노력을 다하겠습니다.
              </p>
              <figcaption><b>임중용</b>주식회사 신우아이앤씨 대표이사</figcaption>
            </div>
            <div className="quote__aside">
              <dl>
                <div><dt>Company</dt><dd>주식회사 신우아이앤씨 (SINWOO Inc.)</dd></div>
                <div><dt>Established</dt><dd>2015년 4월 사업 개시 · 2021년 6월 현 법인 설립</dd></div>
                <div><dt>Head Office</dt><dd>서울특별시 강서구 마곡중앙6로 45 리더스퀘어마곡 6층</dd></div>
                <div><dt>Business</dt><dd>분양대행 · 개발 컨설팅 · 투자자문 · 개발 PM</dd></div>
                <div><dt>Slogan</dt><dd style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}>Above &amp; Beyond</dd></div>
              </dl>
            </div>
          </figure>
        </div>
      </section>

      {/* ═══════════════ CTA BAND ═══════════════ */}
      <section className="sec sec--tight">
        <div className="shell">
          <div className="band rise">
            <div>
              <h2>사업지 검토가 필요하시면 먼저 살펴보겠습니다</h2>
              <p>사업지 위치 · 규모 · 유형만 알려주시면 24시간 내 회신드립니다.</p>
            </div>
            <div className="band__cta">
              <a href="#contact" className="btn btn--white">사업 문의하기</a>
              {COMPANY_PROFILE_PDF && <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME} className="btn btn--ghost">지명원 내려받기</a>}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CONTACT ═══════════════ */}
      <section id="contact" className="sec sec--paper">
        <div className="shell">
          <div className="grid md:grid-cols-2 gap-14 md:gap-20">
            {/* 연락처 + 네이버 지도 */}
            <div className="rise">
              <p className="eyebrow">Contact</p>
              <h2 className="h-section" style={{ marginBottom: "32px" }}>오시는 길</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
                <div className="cc-card" style={{ background: "#fff" }}>
                  <div className="cc-icon" style={{ color: G.dark }}><Ico d={icons.phone} size={20} /></div>
                  <div>
                    <div className="cc-label">대표전화</div>
                    <a href={telHref} className="cc-val num" style={{ textDecoration: "none", fontWeight: 700, fontSize: "1.05rem" }}>{phone}</a>
                  </div>
                </div>
                <div className="cc-card" style={{ background: "#fff" }}>
                  <div className="cc-icon" style={{ color: G.dark }}><Ico d={icons.mapPin} size={20} /></div>
                  <div>
                    <div className="cc-label">Location</div>
                    <div className="cc-val" style={{ whiteSpace: "pre-line" }}>
                      {company?.address || "서울특별시 강서구 마곡중앙6로 45\n리더스퀘어마곡 6층 (5호선 발산역 인근)"}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ borderRadius: "16px", overflow: "hidden", border: `1px solid ${G.border}`, position: "relative", background: "#fff" }}>
                <div style={{ padding: "12px 16px", borderBottom: `1px solid ${G.border}`, display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: G.gold, display: "inline-block" }} />
                  <span style={{ fontSize: ".75rem", color: G.muted }}>서울 강서구 마곡 · SINWOO Inc.</span>
                </div>
                <div style={{
                  height: "240px",
                  background: G.lighter,
                  backgroundImage: `linear-gradient(rgba(0,0,0,0.05) 1px,transparent 1px), linear-gradient(90deg,rgba(0,0,0,0.05) 1px,transparent 1px)`,
                  backgroundSize: "30px 30px",
                  display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "12px",
                }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: G.dark, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", boxShadow: "0 0 0 12px rgba(0,0,0,0.06)" }}>
                    <Ico d={icons.mapPin} size={24} />
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontSize: ".82rem", fontWeight: 700, color: G.dark }}>리더스퀘어마곡 6층</p>
                    <p style={{ fontSize: ".72rem", color: G.muted }}>마곡중앙6로 45</p>
                  </div>
                  <a
                    href="https://map.naver.com/p/search/%EC%84%9C%EC%9A%B8%20%EA%B0%95%EC%84%9C%EA%B5%AC%20%EB%A7%88%EA%B3%A1%EC%A4%91%EC%95%996%EB%A1%9C%2045%20%EB%A6%AC%EB%8D%94%EC%8A%A4%ED%80%98%EC%96%B4%EB%A7%88%EA%B3%A1"
                    target="_blank" rel="noopener noreferrer"
                    style={{ padding: "10px 24px", borderRadius: "100px", background: "#03c75a", color: "#fff", fontSize: ".78rem", fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 16px rgba(3,199,90,0.25)" }}
                  >네이버 지도로 보기 →</a>
                </div>
              </div>
            </div>

            {/* 상담 신청 폼 */}
            <div className="rise" style={{ transitionDelay: "120ms" }}>
              <p className="eyebrow">Inquiry</p>
              <h3 style={{ fontSize: "1.35rem", fontWeight: 700, color: G.dark, marginBottom: "20px", letterSpacing: "-.02em" }}>무료 상담 신청</h3>
              <div style={{ background: "#fff", border: `1px solid ${G.border}`, borderRadius: "20px", padding: "clamp(24px,5vw,40px)" }}>
                {formState === "success" ? (
                  <div style={{ textAlign: "center", padding: "32px 8px" }}>
                    <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: G.goldPale, border: `1px solid ${G.borderGold}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", color: G.gold }}>
                      <svg width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
                    </div>
                    <p style={{ fontSize: "1.05rem", fontWeight: 700, color: G.dark, marginBottom: "8px" }}>상담 신청이 접수되었습니다</p>
                    <p style={{ fontSize: ".85rem", color: G.muted, lineHeight: "1.8" }}>담당자가 확인 후 24시간 내 연락드리겠습니다.<br />감사합니다. — 신우아이앤씨</p>
                    <button type="button" onClick={() => setFormState("idle")} className="btn btn--line" style={{ marginTop: "24px" }}>추가 문의하기</button>
                  </div>
                ) : (
                <form className="space-y-4" onSubmit={submitContact}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">성함 / 회사명</label><input name="name" type="text" className="form-input" placeholder="예) ○○건설 홍길동 부장" required /></div>
                    <div><label className="form-label">연락처</label><input name="phone" type="tel" className="form-input" placeholder="010-0000-0000" required /></div>
                  </div>
                  <div>
                    <label className="form-label">관심 서비스</label>
                    <select name="subject" className="form-input" style={{ appearance: "none" }}>
                      <option value="">서비스를 선택해주세요</option>
                      <option>분양대행</option><option>부동산 개발 컨설팅</option>
                      <option>부동산 투자자문</option><option>부동산 개발 PM</option>
                      <option>기타 문의</option>
                    </select>
                  </div>
                  <div><label className="form-label">프로젝트 내용</label><textarea name="message" className="form-input" placeholder="사업지 위치, 규모, 유형 등 간략한 내용을 적어주세요." rows={4} style={{ resize: "vertical" }} /></div>

                  {formState === "error" && (
                    <div style={{ padding: "14px 16px", borderRadius: "12px", background: "#fdf2f2", border: "1px solid #f3d6d6", fontSize: ".8rem", color: "#8c3a3a", lineHeight: "1.7" }}>
                      {formError}<br />
                      번거로우시면 <a href={telHref} style={{ fontWeight: 700, textDecoration: "underline" }}>{phone}</a> 로 연락 주시면 바로 상담 도와드리겠습니다.
                    </div>
                  )}

                  <button type="submit" className="form-submit" disabled={formState === "sending"} style={formState === "sending" ? { opacity: .6, cursor: "wait" } : undefined}>
                    {formState === "sending" ? "전송 중…" : "상담 신청하기"}
                  </button>
                  <p style={{ textAlign: "center", marginTop: "12px", fontSize: ".68rem", color: G.muted }}>* 상담 내용은 비밀이 보장되며, 24시간 내 회신 드립니다.</p>
                </form>
                )}
              </div>

              {company?.kakao_channel && (
                <a href={company.kakao_channel} target="_blank" rel="noopener noreferrer"
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "12px", padding: "14px", borderRadius: "12px", background: "#fee500", color: "#3c1e1e", fontWeight: 700, fontSize: ".85rem", textDecoration: "none" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#3c1e1e"><path d="M12 3C6.48 3 2 6.92 2 11.75c0 3.04 1.76 5.7 4.4 7.3-.15.54-.54 1.96-.63 2.27-.1.37.14.37.29.27.12-.08 1.9-1.29 2.68-1.82.73.1 1.48.16 2.26.16 5.52 0 10-3.92 10-8.75C22 6.92 17.52 3 12 3z"/></svg>
                  카카오톡으로 상담하기
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="foot">
        <div className="shell">
          <div className="foot__top">
            <div>
              <div style={{ fontSize: ".6rem", fontWeight: 800, letterSpacing: "3px", color: G.gold2, textTransform: "uppercase" }}>SINWOO INC.</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff", marginTop: "2px" }}>주식회사 신우아이앤씨</div>
              <div style={{ fontSize: ".78rem", color: "rgba(255,255,255,0.45)", marginTop: "6px" }}>Above &amp; Beyond · 전국 분양대행사 · 부동산 개발 · 컨설팅 · PM</div>
            </div>
            <nav className="foot__links" aria-label="바로가기">
              {[["#about","회사소개"],["#business","사업영역"],["#process","프로세스"],["#portfolio","실적"],["#contact","문의"]].map(([h,l],i) => (
                <a key={i} href={h}>{l}</a>
              ))}
              <Link href="/portfolio">전체 실적</Link>
              {COMPANY_PROFILE_PDF && <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME}>지명원 ↓</a>}
            </nav>
          </div>
          <div className="foot__bot">
            <div>
              <span>대표 임중용</span>
              <span>사업자등록번호 192-88-02038</span>
              <span>법인등록번호 110111-7898799</span>
              <span>서울특별시 강서구 마곡중앙6로 45 리더스퀘어마곡 6층</span>
              <span>TEL {phone}</span>
            </div>
            <div>©{new Date().getFullYear()} 주식회사 신우아이앤씨. All rights reserved.</div>
          </div>
        </div>
      </footer>

      {/* ─── 모바일 전화 바로걸기 ─── */}
      <a
        href={telHref}
        className="md:hidden"
        style={{
          position: "fixed", bottom: "88px", right: "28px", zIndex: 99,
          width: "48px", height: "48px", borderRadius: "50%",
          background: G.dark, color: "#fff", border: "none",
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          textDecoration: "none",
          transition: "opacity .4s, transform .4s",
          opacity: showTop ? 1 : 0,
          transform: showTop ? "translateY(0) scale(1)" : "translateY(16px) scale(0.85)",
          pointerEvents: showTop ? "auto" : "none",
        }}
        aria-label="전화 바로걸기"
      >
        <Ico d={icons.phone} size={20} />
      </a>

      {/* ─── SCROLL TO TOP ─── */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="맨 위로"
        style={{
          position: "fixed", bottom: "28px", right: "28px", zIndex: 99,
          width: "48px", height: "48px", borderRadius: "50%",
          background: G.dark, color: "#fff", border: "none",
          boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          transition: "opacity .4s, transform .4s",
          opacity: showTop ? 1 : 0,
          transform: showTop ? "translateY(0) scale(1)" : "translateY(16px) scale(0.85)",
          pointerEvents: showTop ? "auto" : "none",
        }}
      >
        <Ico d={icons.chevronUp} size={20} />
      </button>
    </div>
  );
}
