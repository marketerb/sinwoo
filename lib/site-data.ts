/* 서버 컴포넌트용 데이터 로더 — DB가 없거나 실패하면 지명원 기준 기본값으로 폴백한다.
 * (환경변수 없이도 빌드 · 프리렌더가 되어야 하므로 예외를 밖으로 내보내지 않는다) */
import { cache } from "react";
import { revalidatePath } from "next/cache";
import { getPortfolios, getCompanyInfo, isSupabaseConfigured } from "@/lib/supabase-client";
import { Portfolio, SEED_PORTFOLIOS, visiblePortfolios } from "@/lib/portfolio";

/** 화면에 내려보내는 회사 정보 (공개 가능한 필드만) */
export interface PublicCompany {
  phone?: string;
  address?: string;
  kakao_channel?: string;
}

/* 같은 렌더 안에서 메타데이터 · 본문이 한 번만 조회하도록 cache */
export const loadProjects = cache(async (): Promise<Portfolio[]> => {
  const seed = visiblePortfolios(SEED_PORTFOLIOS);
  if (!isSupabaseConfigured) return seed;
  try {
    const data = await getPortfolios();
    const list = Array.isArray(data) ? visiblePortfolios(data as Portfolio[]) : [];
    return list.length ? list : seed;
  } catch (e) {
    console.error("[site-data] portfolios fallback to seed:", e instanceof Error ? e.message : e);
    return seed;
  }
});

export async function loadCompany(): Promise<PublicCompany | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const info = await getCompanyInfo();
    if (!info) return null;
    const pick = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
    return {
      phone: pick(info.phone),
      address: pick(info.address),
      kakao_channel: pick(info.kakao_channel),
    };
  } catch (e) {
    console.error("[site-data] company info unavailable:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** 관리자가 실적 · 회사 정보를 바꾸면 공개 페이지 캐시를 비운다 */
export function revalidatePublicPages() {
  try {
    revalidatePath("/");
    revalidatePath("/portfolio");
  } catch {
    /* 캐시 무효화 실패는 다음 ISR 주기에 반영된다 */
  }
}
