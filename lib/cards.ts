/* 디지털 명함 — /card/{slug}
 * 사람을 추가하려면 CARDS 에 항목만 넣으면 된다. 비어 있는 연락처는 화면 · vCard 에서 자동으로 빠진다. */
import { ADDRESS, ADDRESS_TEXT, COMPANY_EN_NAME, COMPANY_LEGAL_NAME, PHONE, SITE_URL } from "./site";

export interface Card {
  slug: string;
  name: string;
  /** 영문 이름 (선택) */
  nameEn?: string;
  title: string;
  /** 휴대폰 (선택) — 있으면 전화 · 문자 버튼이 생긴다 */
  mobile?: string;
  email?: string;
}

export const CARDS: Card[] = [
  {
    slug: "ceo",
    name: "임중용",
    title: "대표이사",
    mobile: "010-7700-4775",
    email: "sinwooinc2014@naver.com",
  },
];

export function getCard(slug: string) {
  return CARDS.find((c) => c.slug === slug);
}

const digits = (tel: string) => tel.replace(/[^\d+]/g, "");
export const telHref = (tel: string) => `tel:${digits(tel)}`;
export const smsHref = (tel: string) => `sms:${digits(tel)}`;

/* vCard 3.0 — 아이폰 · 안드로이드 연락처 앱이 모두 읽는 형식 */
export function buildVCard(card: Card) {
  const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N;CHARSET=UTF-8:${esc(card.name.slice(0, 1))};${esc(card.name.slice(1))};;;`,
    `FN;CHARSET=UTF-8:${esc(card.name)}`,
    `ORG;CHARSET=UTF-8:${esc(COMPANY_LEGAL_NAME)}`,
    `TITLE;CHARSET=UTF-8:${esc(card.title)}`,
    card.mobile && `TEL;TYPE=CELL,VOICE:${digits(card.mobile)}`,
    `TEL;TYPE=WORK,VOICE:${digits(PHONE)}`,
    card.email && `EMAIL;TYPE=INTERNET,WORK:${card.email}`,
    `ADR;TYPE=WORK;CHARSET=UTF-8:;;${esc(ADDRESS.streetAddress)};${esc(ADDRESS.addressLocality)};${esc(ADDRESS.addressRegion)};;대한민국`,
    `URL:${SITE_URL}`,
    `NOTE;CHARSET=UTF-8:${esc(`${COMPANY_EN_NAME} · 분양대행사`)}`,
    "END:VCARD",
  ];
  return lines.filter(Boolean).join("\r\n") + "\r\n";
}

export { ADDRESS_TEXT };
