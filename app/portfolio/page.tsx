import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "../components/Navigation";
import JsonLd from "../components/JsonLd";
import { loadProjects } from "@/lib/site-data";
import { groupByYear, groupByRegion, saleBadge } from "@/lib/portfolio";
import { SITE_URL, SITE_NAME, COMPANY_LEGAL_NAME, PHONE, ADDRESS_TEXT, CEO_NAME, BUSINESS_NUMBER, FOUNDED_YEAR } from "@/lib/site";
import { COMPANY_PROFILE_PDF, COMPANY_PROFILE_FILENAME } from "../config";

/* ISR — 홈과 같은 주기로 실적을 다시 읽는다 (관리자 수정 시엔 즉시 무효화) */
export const revalidate = 3600;

const PAGE_TITLE = "분양대행 실적";

/* 페이지에서 openGraph 를 다시 정의하면 루트의 opengraph-image 가 상속되지 않으므로 명시한다 */
const OG_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "분양대행사 신우아이앤씨" };

export async function generateMetadata(): Promise<Metadata> {
  const projects = await loadProjects();
  const regionCount = groupByRegion(projects).length;
  const description =
    `분양대행사 신우아이앤씨의 분양대행 실적 — ${FOUNDED_YEAR}년부터 전국 ${regionCount}개 시·도 ${projects.length}개 현장. ` +
    "아파트 · 오피스텔 · 지식산업센터 · 상업시설 현장을 연도별로 정리했습니다.";
  return {
    title: PAGE_TITLE,
    description,
    alternates: { canonical: "/portfolio" },
    openGraph: {
      title: `${PAGE_TITLE} | ${SITE_NAME}`,
      description,
      url: "/portfolio",
      siteName: SITE_NAME,
      locale: "ko_KR",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${PAGE_TITLE} | ${SITE_NAME}`,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function PortfolioPage() {
  const projects = await loadProjects();
  const total = projects.length;
  const regions = groupByRegion(projects);
  const years = groupByYear(projects);
  const soldOut = projects.filter((p) => p.sold_out).length;
  const telHref = `tel:${PHONE.replace(/[^0-9]/g, "")}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "홈", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: PAGE_TITLE, item: `${SITE_URL}/portfolio` },
        ],
      },
      {
        "@type": "ItemList",
        name: `${SITE_NAME} ${PAGE_TITLE}`,
        numberOfItems: total,
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.title,
          description: [p.year, p.region, p.developer && `시행 ${p.developer}`, p.brand, saleBadge(p)].filter(Boolean).join(" · "),
        })),
      },
    ],
  };

  return (
    <div style={{ background: "#fff" }}>
      <JsonLd data={jsonLd} />
      <Navigation onHome={false} />

      {/* ── 머리말 ── */}
      <header className="sec sec--dark pf-hero">
        <div className="shell">
          <nav className="pf-crumb" aria-label="현재 위치">
            <Link href="/">홈</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{PAGE_TITLE}</span>
          </nav>
          <h1 className="h-section">
            <span className="eyebrow">분양대행사 신우아이앤씨</span>{" "}
            분양대행 실적
          </h1>
          <p className="lede">
            {FOUNDED_YEAR}년부터 전국 {regions.length}개 시·도에서 {total}개 현장의 분양대행 · 분양마케팅을 수행했습니다.
            연도별 현장과 지역, 시행사 · 브랜드, 완판 · 분양률을 한눈에 정리했습니다.
          </p>
          <dl className="pf-stats num">
            <div><dt>누적 현장</dt><dd>{total}<small>건</small></dd></div>
            <div><dt>수행 지역</dt><dd>{regions.length}<small>개 시·도</small></dd></div>
            {soldOut > 0 && <div><dt>완판 현장</dt><dd>{soldOut}<small>건</small></dd></div>}
          </dl>
        </div>
      </header>

      {/* ── 연도별 전체 실적 ── */}
      <section className="sec" aria-labelledby="pf-years">
        <div className="shell">
          <div className="sec__head">
            <p className="eyebrow">Track Record</p>
            <h2 id="pf-years" className="h-section">연도별 분양대행 현장</h2>
          </div>

          <div className="card-white">
            {years.map((group) => (
              <section key={group.year} className="tl-group" aria-label={`${group.year}년 현장`}>
                <h3 className="tl-group-year num">{group.year}</h3>
                <ul className="tl-group-items pf-items">
                  {group.items.map((item) => {
                    const badge = saleBadge(item);
                    const meta = [item.region, item.developer && `시행 ${item.developer}`, item.brand].filter(Boolean).join(" · ");
                    return (
                      <li key={item.id ?? item.title} className={`tl-chip${meta ? " tl-chip--rich" : ""}`}>
                        <span className="tl-chip-name">{item.title}</span>
                        {badge && <em className={`tl-badge${item.sold_out ? " tl-badge--sold" : ""}`}>{badge}</em>}
                        {meta && <small className="tl-chip-meta">{meta}</small>}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* ── 지역별 ── */}
      <section className="sec sec--paper" aria-labelledby="pf-regions">
        <div className="shell">
          <div className="sec__head">
            <p className="eyebrow">Nationwide Coverage</p>
            <h2 id="pf-regions" className="h-section">지역별 현장</h2>
          </div>
          <div className="card-white pf-regions">
            {regions.map((r) => (
              <div key={r.name} className="map-row">
                <div className="map-row-top">
                  <span className="map-row-name">{r.name}</span>
                  <span className="map-row-count">{r.count}<em>건</em></span>
                </div>
                <p className="map-row-sites">
                  {projects.filter((p) => p.region === r.name).map((p) => p.title).join(" · ")}
                </p>
              </div>
            ))}
          </div>

          <div className="pf-cta">
            <Link href="/" className="btn btn--line">← 홈으로</Link>
            <Link href="/#contact" className="btn btn--ink">사업 문의하기</Link>
            <a href={telHref} className="btn btn--line">TEL {PHONE}</a>
            {COMPANY_PROFILE_PDF && (
              <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME} className="btn btn--line">지명원 내려받기</a>
            )}
          </div>
        </div>
      </section>

      <footer className="foot">
        <div className="shell">
          <div className="foot__top">
            <div>
              <div style={{ fontSize: ".6rem", fontWeight: 800, letterSpacing: "3px", color: "var(--gold2)", textTransform: "uppercase" }}>SINWOO INC.</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff", marginTop: "2px" }}>{COMPANY_LEGAL_NAME}</div>
              <div style={{ fontSize: ".78rem", color: "rgba(255,255,255,0.45)", marginTop: "6px" }}>Above &amp; Beyond · 전국 분양대행사 · 부동산 개발 · 컨설팅 · PM</div>
            </div>
            <nav className="foot__links" aria-label="바로가기">
              <Link href="/">홈</Link>
              <Link href="/#about">회사소개</Link>
              <Link href="/#business">사업영역</Link>
              <Link href="/#contact">문의</Link>
            </nav>
          </div>
          <div className="foot__bot">
            <div>
              <span>대표 {CEO_NAME}</span>
              <span>사업자등록번호 {BUSINESS_NUMBER}</span>
              <span>{ADDRESS_TEXT}</span>
              <span>TEL {PHONE}</span>
            </div>
            <div>©{new Date().getFullYear()} {COMPANY_LEGAL_NAME}. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
