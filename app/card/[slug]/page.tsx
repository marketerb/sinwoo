import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CARDS, getCard, telHref, smsHref } from "@/lib/cards";
import { ADDRESS_TEXT, COMPANY_LEGAL_NAME, BUSINESS_NUMBER, PHONE, SEED_TOTAL, SITE_NAME, SITE_URL } from "@/lib/site";
import { COMPANY_PROFILE_PDF, COMPANY_PROFILE_FILENAME } from "@/app/config";
import { CardIntroControl, ShareButton } from "./CardClient";
import s from "./card.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return CARDS.map((c) => ({ slug: c.slug }));
}

const OG_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "분양대행사 신우아이앤씨" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const card = getCard((await params).slug);
  if (!card) return {};
  const title = `${card.name} ${card.title} · ${SITE_NAME} 디지털 명함`;
  const description = `분양대행사 ${COMPANY_LEGAL_NAME} ${card.title} ${card.name} — 연락처 저장 · 지명원 내려받기`;
  return {
    title: { absolute: title },
    description,
    /* 명함은 검색에 노출하지 않는다 (카톡 · 문자 공유 미리보기는 그대로 동작) */
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    openGraph: {
      title,
      description,
      url: `/card/${card.slug}`,
      siteName: SITE_NAME,
      locale: "ko_KR",
      type: "profile",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/* 같은 탭에서 다시 열거나 '동작 줄이기' 설정이면 인트로를 건너뛴다 — 첫 페인트 전에 판단해 깜빡임이 없다 */
const skipIntroScript = (slug: string) =>
  `try{if(sessionStorage.getItem("sw-card-${slug}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("vc-skip")}catch(e){}`;

const Icon = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const ICONS = {
  mobile: "M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2",
  phone: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z",
  sms: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
  mail: "M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zM22 6l-10 7L2 6",
  web: "M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20",
  pin: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6z",
  save: "M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM19 8v6M22 11h-6",
  file: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M12 18v-6M9 15l3 3 3-3",
  chevron: "M9 18l6-6-6-6",
};

export default async function CardPage({ params }: { params: Promise<{ slug: string }> }) {
  const card = getCard((await params).slug);
  if (!card) notFound();

  const host = SITE_URL.replace(/^https?:\/\//, "");
  const rows = [
    card.mobile && { label: "휴대폰", value: card.mobile, href: telHref(card.mobile), icon: ICONS.mobile },
    card.mobile && { label: "문자", value: "문자 보내기", href: smsHref(card.mobile), icon: ICONS.sms },
    { label: "대표번호", value: PHONE, href: telHref(PHONE), icon: ICONS.phone },
    card.email && { label: "이메일", value: card.email, href: `mailto:${card.email}`, icon: ICONS.mail },
    { label: "홈페이지", value: host, href: SITE_URL, icon: ICONS.web },
  ].filter(Boolean) as { label: string; value: string; href: string; icon: string }[];

  return (
    <main className={s.page}>
      <script dangerouslySetInnerHTML={{ __html: skipIntroScript(card.slug) }} />

      {/* ── 인트로 2.5초: 골드 라인 → SINWOO 글자 → 회사명 · 슬로건 → 걷히며 명함 등장 ── */}
      <div className={s.intro} aria-hidden>
        <div className={s.introInner}>
          <span className={s.introLine} />
          <span className={s.introWord}>
            {"SINWOO".split("").map((ch, i) => (
              <span key={i} style={{ animationDelay: `${0.45 + i * 0.07}s` }}>{ch}</span>
            ))}
          </span>
          <span className={s.introKo}>신우아이앤씨</span>
          <span className={s.introSlogan}>Above &amp; Beyond</span>
        </div>
      </div>
      <CardIntroControl slug={card.slug} skipClass="vc-skip" />

      <article className={s.card}>
        <header className={s.top}>
          <span className={s.brandEn}>SINWOO INC.</span>
          <span className={s.brand}>신우아이앤씨</span>
        </header>

        <section className={s.identity}>
          <p className={s.role}>{card.title}</p>
          <h1 className={s.name}>{card.name}</h1>
          {card.nameEn && <p className={s.nameEn}>{card.nameEn}</p>}
          <p className={s.tagline}>전국 분양대행사 · {SEED_TOTAL}개 현장 수행</p>
        </section>

        <ul className={s.rows}>
          {rows.map((r) => (
            <li key={r.label}>
              <a href={r.href} className={s.row} {...(r.label === "홈페이지" && { target: "_blank", rel: "noopener" })}>
                <span className={s.rowIcon}><Icon d={r.icon} /></span>
                <span className={s.rowText}>
                  <span className={s.rowLabel}>{r.label}</span>
                  <span className={s.rowValue}>{r.value}</span>
                </span>
                <span className={s.rowChevron}><Icon d={ICONS.chevron} /></span>
              </a>
            </li>
          ))}
          <li>
            <div className={s.row}>
              <span className={s.rowIcon}><Icon d={ICONS.pin} /></span>
              <span className={s.rowText}>
                <span className={s.rowLabel}>주소</span>
                <span className={s.rowValue}>{ADDRESS_TEXT}</span>
              </span>
            </div>
          </li>
        </ul>

        <div className={s.actions}>
          <a href={`/card/${card.slug}/vcard`} className={`${s.btn} ${s.btnPrimary}`}>
            <Icon d={ICONS.save} /> 연락처 저장하기
          </a>
          <div className={s.actionPair}>
            {COMPANY_PROFILE_PDF && (
              <a href={COMPANY_PROFILE_PDF} download={COMPANY_PROFILE_FILENAME} className={s.btn}>
                <Icon d={ICONS.file} /> 지명원 PDF
              </a>
            )}
            <ShareButton className={s.btn} toastClassName={s.toast} title={`${card.name} ${card.title} · ${SITE_NAME}`} />
          </div>
          <p className={s.hint}>연락처 저장을 누르면 휴대폰 연락처에 바로 추가됩니다</p>
        </div>

        <footer className={s.foot}>
          <span>{COMPANY_LEGAL_NAME}</span>
          <span>사업자등록번호 {BUSINESS_NUMBER}</span>
        </footer>
      </article>
    </main>
  );
}
