/* JSON-LD (schema.org) 빌더 — 홈 · 실적 페이지가 공용으로 쓴다 */
import {
  SITE_URL, SITE_NAME, COMPANY_ALT_NAMES, PHONE, ADDRESS, GEO,
  BUSINESS_NUMBER, CEO_NAME, KNOWS_ABOUT,
} from "./site";

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationGraph({ total, regionCount }: { total: number; regionCount: number }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": ORG_ID,
        name: SITE_NAME,
        alternateName: COMPANY_ALT_NAMES,
        description:
          `전국 ${regionCount}개 시·도에서 ${total}개 현장을 수행한 분양대행사. ` +
          "아파트·오피스텔·지식산업센터·상업시설 분양대행과 분양마케팅, 부동산 개발 컨설팅, 투자자문, 개발 PM을 제공합니다.",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon.png`,
        image: `${SITE_URL}/opengraph-image.png`,
        telephone: PHONE,
        address: { "@type": "PostalAddress", ...ADDRESS },
        geo: { "@type": "GeoCoordinates", latitude: GEO.latitude, longitude: GEO.longitude },
        areaServed: { "@type": "Country", name: "KR" },
        taxID: BUSINESS_NUMBER,
        founder: { "@type": "Person", name: CEO_NAME },
        knowsAbout: KNOWS_ABOUT,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "ko-KR",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}
