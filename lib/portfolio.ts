/* 분양실적(포트폴리오) 공용 타입 · 지역 메타 · 기본 데이터 · 집계 헬퍼
 * 홈페이지(클라이언트)와 API가 함께 사용하므로 서버 전용 모듈을 import 하지 않는다. */

export interface Portfolio {
  id?: string;
  title: string;
  description?: string | null;
  location?: string | null;
  status: string;
  image_url?: string | null;
  year?: number | null;
  region?: string | null;
  developer?: string | null;
  brand?: string | null;
  sale_rate?: number | null;
  sold_out?: boolean | null;
  is_visible?: boolean | null;
  sort_order?: number | null;
  created_at?: string;
  updated_at?: string;
}

/* 시·도별 지도 SVG 좌표(viewBox 0 0 380 500)와 대표 행정구역 */
export const REGION_META: Record<string, { x: number; y: number; areas?: string }> = {
  서울: { x: 133, y: 100, areas: "강서 · 동작 · 영등포 · 동대문 · 금천 · 중구" },
  경기: { x: 162, y: 142, areas: "시흥 · 화성 · 김포 · 고양 · 오산 · 용인 · 의정부" },
  인천: { x: 92, y: 126, areas: "미추홀 · 남동 · 동구 · 중구(영종)" },
  강원: { x: 250, y: 92 },
  충남: { x: 145, y: 190 },
  충북: { x: 200, y: 175 },
  세종: { x: 168, y: 205 },
  대전: { x: 175, y: 205 },
  전북: { x: 140, y: 272 },
  광주: { x: 112, y: 335 },
  전남: { x: 122, y: 375 },
  경북: { x: 348, y: 274 },
  대구: { x: 292, y: 302 },
  울산: { x: 342, y: 340 },
  경남: { x: 262, y: 362 },
  부산: { x: 322, y: 372 },
  제주: { x: 93, y: 482 },
};

export const REGIONS = Object.keys(REGION_META);

/* 지명원(회사소개서) 기준 35개 현장 — DB가 비어 있거나 연결 전일 때의 기본값이자 초기 데이터 */
const SEED_ROWS: [number, string, string][] = [
  [2026, "보타닉 세운명동 호텔", "서울"],
  [2026, "힐스테이트 회룡역파크뷰", "경기"],
  [2026, "대전 에테르 스위첸", "대전"],
  [2026, "영종도 SK뷰 오피스텔", "인천"],
  [2025, "동작구 보라매 파르크힐", "서울"],
  [2025, "이문 아이파크자이 3단지", "서울"],
  [2025, "천안 힐스테이트 두정역", "충남"],
  [2024, "이수 헤리드", "서울"],
  [2024, "신광교 클라우드시티", "경기"],
  [2024, "신길 AK 푸르지오", "서울"],
  [2023, "상도 푸르지오 클라베뉴", "서울"],
  [2023, "한화 포레나 인천학익", "인천"],
  [2023, "오산 세마 현대프리미어 캠퍼스", "경기"],
  [2022, "지축 아쿠아테라스몰", "경기"],
  [2022, "포항 아이파크", "경북"],
  [2021, "마곡 르웨스트", "서울"],
  [2021, "마곡 그랑시엘", "서울"],
  [2020, "블루원 주차타워", "서울"],
  [2019, "김포 상미공단 센트럴 팩토리움", "경기"],
  [2019, "송림센트럴타워", "인천"],
  [2018, "마곡지구 매그넘793", "서울"],
  [2018, "마곡 M타워", "서울"],
  [2017, "해운대 뷰띠크테라스 호텔", "부산"],
  [2017, "인하대 헤리움 메트로타워", "인천"],
  [2017, "영종도 스카이파크리움", "인천"],
  [2016, "가산 경우 유미어스", "서울"],
  [2016, "에이스네스트빌", "서울"],
  [2016, "충북혁신도시 밀라움", "충북"],
  [2016, "마곡 문영퀸즈파크10", "서울"],
  [2016, "마곡 문영퀸즈파크9", "서울"],
  [2016, "배곧 힘찬헤리움2", "경기"],
  [2015, "배곧 힘찬헤리움1", "경기"],
  [2015, "마곡 프라이빗 타워2", "서울"],
  [2015, "동탄마크폴리스", "경기"],
  [2015, "안강프라이빗타워", "서울"],
];

/* 2025년 이전(2025 포함) 현장은 모두 완판 */
export const SEED_PORTFOLIOS: Portfolio[] = SEED_ROWS.map(([year, title, region], i) => ({
  title,
  year,
  region,
  location: region,
  status: "완료",
  sold_out: year <= 2025,
  is_visible: true,
  sort_order: i,
}));

/* 노출 대상만, 최신 연도 → 정렬 순서 순으로 */
export function visiblePortfolios(list: Portfolio[]) {
  return list
    .filter((p) => p.is_visible !== false && p.year)
    .sort((a, b) => (b.year! - a.year!) || ((a.sort_order ?? 0) - (b.sort_order ?? 0)));
}

export function groupByYear(list: Portfolio[]) {
  const map = new Map<number, Portfolio[]>();
  for (const p of list) {
    const arr = map.get(p.year!) ?? [];
    arr.push(p);
    map.set(p.year!, arr);
  }
  return [...map.entries()].map(([year, items]) => ({ year, items }));
}

/* 지역별 집계 — 건수 많은 순, 대표 현장은 최신 3곳 */
export function groupByRegion(list: Portfolio[]) {
  const map = new Map<string, Portfolio[]>();
  for (const p of list) {
    if (!p.region || !REGION_META[p.region]) continue;
    const arr = map.get(p.region) ?? [];
    arr.push(p);
    map.set(p.region, arr);
  }
  return [...map.entries()]
    .map(([name, items]) => ({ name, count: items.length, ...REGION_META[name], sites: items.slice(0, 3).map((p) => p.title) }))
    .sort((a, b) => b.count - a.count);
}

/* 실적 배지 문구 — 완판이 우선, 그 외엔 분양률 */
export function saleBadge(p: Portfolio) {
  if (p.sold_out) return "완판";
  if (p.sale_rate != null) return `분양률 ${p.sale_rate}%`;
  return "";
}
