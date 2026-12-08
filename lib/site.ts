/* 사이트 공용 상수 — 메타데이터 · JSON-LD · robots · sitemap 이 함께 쓴다.
 * 클라이언트에서도 import 할 수 있도록 서버 전용 모듈을 쓰지 않는다. */
import { SEED_PORTFOLIOS, groupByRegion } from "./portfolio";

function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

/** 정식 도메인 (끝 슬래시 없음) */
export const SITE_URL = resolveSiteUrl();

export const SITE_NAME = "신우아이앤씨";
export const COMPANY_LEGAL_NAME = "주식회사 신우아이앤씨";
export const COMPANY_EN_NAME = "SINWOO Inc.";
export const COMPANY_ALT_NAMES = ["주식회사 신우아이앤씨", "SINWOO Inc.", "신우I&C"];
export const FOUNDED_YEAR = 2015;
export const CEO_NAME = "임중용";
export const BUSINESS_NUMBER = "192-88-02038";
export const PHONE = "1877-8489";
export const PHONE_INTL = "+82-1877-8489";

export const ADDRESS = {
  streetAddress: "마곡중앙6로 45 리더스퀘어마곡 6층",
  addressLocality: "강서구",
  addressRegion: "서울특별시",
  addressCountry: "KR",
} as const;
export const ADDRESS_TEXT = `${ADDRESS.addressRegion} ${ADDRESS.addressLocality} ${ADDRESS.streetAddress}`;

/** 본사 좌표 (HeroMap.tsx 와 동일) */
export const GEO = { latitude: 37.5606, longitude: 126.8322 } as const;

/** 업력 — 2015년 사업 개시 기준 */
export function yearsInBusiness(now: Date = new Date()) {
  return now.getFullYear() - FOUNDED_YEAR;
}

/** 기본 실적 데이터 기준 집계 (하드코딩 숫자가 낡지 않도록 데이터에서 계산) */
export const SEED_TOTAL = SEED_PORTFOLIOS.length;
export const SEED_REGION_COUNT = groupByRegion(SEED_PORTFOLIOS).length;

export const SITE_TITLE = "분양대행사 신우아이앤씨 | 전국 분양대행·분양마케팅·부동산 개발 컨설팅";

export const SITE_DESCRIPTION =
  `신우아이앤씨는 2015년부터 전국 ${SEED_REGION_COUNT}개 시·도 ${SEED_TOTAL}개 현장을 수행한 분양대행사입니다. ` +
  "아파트·오피스텔·지식산업센터·상업시설 분양대행과 분양마케팅, 부동산 개발 컨설팅, 투자자문, 개발 PM을 제공합니다. " +
  `대표전화 ${PHONE}.`;

export const OG_TITLE = `분양대행사 신우아이앤씨 — 전국 ${SEED_TOTAL}개 현장 분양대행·분양마케팅`;
export const OG_DESCRIPTION =
  `2015년부터 전국 ${SEED_REGION_COUNT}개 시·도 ${SEED_TOTAL}개 현장을 수행한 분양대행사. 분양대행·분양마케팅·부동산 개발 컨설팅·투자자문·개발 PM.`;

export const KNOWS_ABOUT = [
  "분양대행",
  "분양마케팅",
  "부동산 개발 컨설팅",
  "부동산 투자자문",
  "부동산 개발 PM",
  "아파트 분양",
  "오피스텔 분양",
  "지식산업센터 분양",
  "상업시설 분양",
];

/** GA4 측정 ID(G-XXXX) 또는 구형 UA ID 만 허용 — 인라인 스크립트 주입 전 검증 */
export function isValidGaId(id: string | null | undefined): id is string {
  return !!id && (/^G-[A-Z0-9]+$/.test(id) || /^UA-\d+-\d+$/.test(id));
}

/** JSON-LD 직렬화 — `<` 를 이스케이프해 스크립트 주입을 막는다 */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
