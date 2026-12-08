"use client";

import { useState, useEffect, useRef } from "react";
import { COMPANY_PROFILE_PDF, COMPANY_PROFILE_FILENAME, DEFAULT_PHONE } from "../config";

const CREAM = "#F5F5F5";
const DARK  = "#111111";
const GOLD  = "#b8935a";

const navItems = [
  { href: "#home",      id: "home",      label: "홈" },
  { href: "#about",     id: "about",     label: "회사소개" },
  { href: "#business",  id: "business",  label: "사업영역" },
  { href: "#process",   id: "process",   label: "프로세스" },
  { href: "/portfolio", id: "portfolio", label: "실적" },
  { href: "#contact",   id: "contact",   label: "문의" },
];

/**
 * @param onHome 홈(/)에서 쓰면 섹션 앵커(#about)로, 다른 페이지에서 쓰면 홈 앵커(/#about)로 이동한다.
 */
export default function Navigation({ onHome = true }: { onHome?: boolean } = {}) {
  const link = (href: string) => (href.startsWith("#") && !onHome ? `/${href}` : href);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress]  = useState(0);
  /* 히어로(어두운 영상) 위에서는 다크 글라스, 스크롤하면 흰 알약 */
  const [onHero, setOnHero] = useState(true);
  const [active, setActive] = useState(onHome ? "home" : "portfolio");
  const [pill, setPill] = useState<{ x: number; w: number; on: boolean }>({ x: 0, w: 0, on: false });
  const linksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = () => {
      const t = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(h > 0 ? (t / h) * 100 : 0);
      setOnHero(onHome ? t < window.innerHeight * 0.7 : t < 160);
    };
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, [onHome]);

  /* 현재 보고 있는 섹션 */
  useEffect(() => {
    if (!onHome) return;
    const secs = navItems.map(n => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    if (!secs.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach(s => io.observe(s));
    return () => io.disconnect();
  }, [onHome]);

  /* 움직이는 알약 — 마우스를 따라 옮겨 다니고, 손을 떼면 현재 섹션 자리로 돌아간다 */
  const moveTo = (id: string) => {
    const wrap = linksRef.current;
    const el = wrap?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!wrap || !el) { setPill(p => ({ ...p, on: false })); return; }
    setPill({ x: el.offsetLeft, w: el.offsetWidth, on: true });
  };
  useEffect(() => { moveTo(active); }, [active]);
  useEffect(() => {
    const r = () => moveTo(active);
    window.addEventListener("resize", r);
    if (document.fonts?.ready) document.fonts.ready.then(r);
    return () => window.removeEventListener("resize", r);
  }, [active]);

  const openMenu  = () => { setMobileMenuOpen(true);  document.body.style.overflow = "hidden"; };
  const closeMenu = () => { setMobileMenuOpen(false); document.body.style.overflow = "auto";   };

  const dark = onHero;
  const fg = dark ? "#fff" : DARK;
  const fgSoft = dark ? "rgba(255,255,255,.78)" : "#262627";

  return (
    <>
      {/* ── Scroll Progress ── */}
      <div className="fixed top-0 left-0 right-0 z-50" style={{ height: "2px" }}>
        <div style={{ width: `${scrollProgress}%`, height: "100%", background: dark ? GOLD : DARK, transition: "width .3s, background .4s" }} />
      </div>

      {/* ── Floating Pill Navigation ── */}
      <nav style={{
        position: "fixed", top: "20px",
        left: "50%", transform: "translateX(-50%)",
        zIndex: 40,
        width: "calc(100% - 32px)", maxWidth: "1280px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: dark ? "rgba(14,16,20,0.45)" : "rgba(255,255,255,0.96)",
        backdropFilter: "blur(20px) saturate(160%)",
        WebkitBackdropFilter: "blur(20px) saturate(160%)",
        borderRadius: "999px",
        boxShadow: dark ? "0 4px 24px rgba(0,0,0,0.25)" : "rgba(0,0,0,0.05) 0px 4px 24px, rgba(0,0,0,0.02) 0px 1px 4px",
        border: dark ? "1px solid rgba(255,255,255,0.14)" : "1px solid rgba(0,0,0,0.06)",
        padding: "10px 10px 10px 28px",
        gap: "16px",
        transition: "background .4s, border-color .4s, box-shadow .4s",
      }}>
        {/* Logo */}
        <a href={onHome ? "#home" : "/"} style={{ flexShrink: 0, textDecoration: "none", display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
          <span style={{ fontSize: ".58rem", fontWeight: 800, letterSpacing: "3px", color: dark ? "#d4ad6e" : GOLD, textTransform: "uppercase" }}>SINWOO INC.</span>
          <span style={{ fontSize: ".88rem", fontWeight: 700, color: fg, letterSpacing: "-0.02em", transition: "color .4s" }}>신우아이앤씨</span>
        </a>

        {/* Desktop Links */}
        <div ref={linksRef} className="hidden md:flex items-center" onMouseLeave={() => moveTo(active)}
          style={{ flex: 1, justifyContent: "center", gap: "clamp(4px,1vw,10px)", position: "relative" }}>
          {/* 움직이는 알약 */}
          <span aria-hidden style={{
            position: "absolute", top: 0, left: 0, height: "100%", borderRadius: "999px",
            background: dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.06)",
            width: pill.w, transform: `translateX(${pill.x}px)`, opacity: pill.on ? 1 : 0,
            transition: "transform .35s cubic-bezier(.2,.7,.2,1), width .35s cubic-bezier(.2,.7,.2,1), opacity .2s, background .4s",
            pointerEvents: "none",
          }} />
          {navItems.map(item => (
            <a key={item.href} href={link(item.href)} data-id={item.id}
              onMouseEnter={() => moveTo(item.id)} onFocus={() => moveTo(item.id)}
              style={{ position: "relative", fontSize: ".82rem", fontWeight: active === item.id ? 700 : 500, color: active === item.id ? fg : fgSoft, padding: "8px 14px", borderRadius: "999px", textDecoration: "none", letterSpacing: "-0.01em", transition: "color .3s", whiteSpace: "nowrap" }}
            >{item.label}</a>
          ))}
        </div>

        {/* CTA + Hamburger */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
          {/* 대표번호 */}
          <a href={`tel:${DEFAULT_PHONE.replace(/[^0-9]/g, "")}`} className="hidden lg:inline-flex items-center"
            style={{ gap: "6px", fontSize: ".8rem", fontWeight: 700, color: fg, padding: "9px 12px", whiteSpace: "nowrap", letterSpacing: "-0.01em", transition: "color .4s", fontVariantNumeric: "tabular-nums" }}>
            <span style={{ fontSize: ".6rem", letterSpacing: "2px", color: dark ? "#d4ad6e" : GOLD }}>TEL</span>{DEFAULT_PHONE}
          </a>
          {/* 지명원 PDF — 파일이 등록된 경우에만 노출 */}
          {COMPANY_PROFILE_PDF && (
            <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME}
              className="hidden md:inline-flex items-center"
              style={{ gap: "5px", fontSize: ".8rem", fontWeight: 500, color: fgSoft, padding: "9px 12px", whiteSpace: "nowrap", transition: "color .2s" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = GOLD}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = fgSoft}
            >지명원
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 11l5 5 5-5M4 21h16"/></svg>
            </a>
          )}
          {/* Pill CTA */}
          <a href={link("#contact")}
            className="hidden md:inline-flex"
            style={{
              background: dark ? "#fff" : DARK, color: dark ? DARK : CREAM,
              borderRadius: "999px", padding: "9px 22px",
              fontSize: ".82rem", fontWeight: 700, letterSpacing: "-0.02em",
              textDecoration: "none", transition: "background .3s, color .3s, transform .2s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = ""}
          >사업 문의</a>

          {/* Hamburger — circle button */}
          <button onClick={mobileMenuOpen ? closeMenu : openMenu} aria-label="메뉴" aria-expanded={mobileMenuOpen}
            className="md:hidden"
            style={{ width: "42px", height: "42px", borderRadius: "50%", border: dark ? "1.5px solid rgba(255,255,255,0.25)" : "1.5px solid rgba(0,0,0,0.1)", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "5px", cursor: "pointer", flexShrink: 0 }}
          >
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: "15px", height: "1.5px", background: fg, borderRadius: "1px", transition: "all .35s ease",
                transform: mobileMenuOpen ? (i === 0 ? "rotate(45deg) translate(0,6.5px)" : i === 2 ? "rotate(-45deg) translate(0,-6.5px)" : "none") : "none",
                opacity: mobileMenuOpen && i === 1 ? 0 : 1 }} />
            ))}
          </button>
        </div>
      </nav>

      {/* ── Mobile Backdrop ── */}
      <div onClick={closeMenu} style={{
        position: "fixed", inset: 0, background: "rgba(20,20,19,0.55)", zIndex: 38,
        backdropFilter: "blur(4px)", transition: "opacity .3s",
        opacity: mobileMenuOpen ? 1 : 0, pointerEvents: mobileMenuOpen ? "auto" : "none",
      }} />

      {/* ── Mobile Slide Panel ── */}
      <div style={{
        position: "fixed", top: 0, right: 0, height: "100%",
        width: "min(320px,calc(100vw - 40px))",
        background: "#fff", zIndex: 45, display: "flex", flexDirection: "column",
        transition: "transform .3s cubic-bezier(.23,1,.32,1)",
        transform: mobileMenuOpen ? "translateX(0)" : "translateX(100%)",
        boxShadow: "-16px 0 48px rgba(0,0,0,0.12)",
      }}>
        <div style={{ padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", background: CREAM, borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
          <div>
            <p style={{ fontSize: ".58rem", fontWeight: 800, color: GOLD, letterSpacing: "3px", textTransform: "uppercase" }}>SINWOO INC.</p>
            <p style={{ fontSize: ".88rem", fontWeight: 700, color: DARK }}>신우아이앤씨</p>
          </div>
          <button onClick={closeMenu} aria-label="닫기" style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1px solid rgba(0,0,0,0.1)", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <svg width="14" height="14" fill="none" stroke={DARK} strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <nav style={{ flex: 1, padding: "12px", overflowY: "auto" }}>
          {navItems.map((item, i) => (
            <a key={item.href} href={link(item.href)} onClick={closeMenu}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 16px", borderRadius: "12px",
                fontSize: "1rem", fontWeight: active === item.id ? 700 : 500, color: active === item.id ? DARK : "#262627",
                background: active === item.id ? CREAM : "transparent",
                textDecoration: "none",
                transition: "background .2s, color .2s, transform .35s ease-out, opacity .35s ease-out",
                transform: mobileMenuOpen ? "translateX(0)" : "translateX(16px)",
                opacity: mobileMenuOpen ? 1 : 0,
                transitionDelay: mobileMenuOpen ? `${80 + i * 40}ms` : "0ms",
              }}
            >{item.label}
              {active === item.id && <span style={{ width: 6, height: 6, borderRadius: "50%", background: GOLD }} />}
            </a>
          ))}
        </nav>

        <div style={{
          padding: "16px", borderTop: "1px solid rgba(0,0,0,0.07)",
          transition: "opacity .3s, transform .3s",
          opacity: mobileMenuOpen ? 1 : 0, transform: mobileMenuOpen ? "translateY(0)" : "translateY(8px)",
          transitionDelay: mobileMenuOpen ? `${80 + navItems.length * 40}ms` : "0ms",
        }}>
          <a href={link("#contact")} onClick={closeMenu}
            style={{ display: "block", padding: "14px", borderRadius: "999px", background: DARK, color: CREAM, fontWeight: 600, fontSize: ".9rem", textAlign: "center", textDecoration: "none" }}
          >사업 문의하기 →</a>
          <a href={`tel:${DEFAULT_PHONE.replace(/[^0-9]/g, "")}`} onClick={closeMenu}
            style={{ display: "block", marginTop: "8px", padding: "13px", borderRadius: "999px", border: "1.5px solid rgba(0,0,0,0.14)", color: "#262627", fontWeight: 700, fontSize: ".88rem", textAlign: "center", textDecoration: "none" }}
          >TEL {DEFAULT_PHONE}</a>
          {COMPANY_PROFILE_PDF && (
            <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME} onClick={closeMenu}
              style={{ display: "block", marginTop: "8px", padding: "13px", borderRadius: "999px", border: "1.5px solid rgba(0,0,0,0.14)", color: "#262627", fontWeight: 600, fontSize: ".88rem", textAlign: "center", textDecoration: "none" }}
            >지명원 다운로드 ↓</a>
          )}
          <p style={{ textAlign: "center", fontSize: ".7rem", color: "#7a7a85", marginTop: "10px" }}>전국 분양대행사 · 부동산 개발 · 컨설팅</p>
        </div>
      </div>
    </>
  );
}
