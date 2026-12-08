import type { Metadata } from "next";
import HomeClient from "./components/HomeClient";
import JsonLd from "./components/JsonLd";
import { loadProjects, loadCompany } from "@/lib/site-data";
import { groupByRegion } from "@/lib/portfolio";
import { organizationGraph } from "@/lib/structured-data";
import { yearsInBusiness } from "@/lib/site";

/* ISR — 한 시간마다 실적 · 회사 정보를 다시 읽는다 (관리자 수정 시엔 즉시 무효화) */
export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Page() {
  const [projects, company] = await Promise.all([loadProjects(), loadCompany()]);
  const regionCount = groupByRegion(projects).length;

  return (
    <>
      <JsonLd data={organizationGraph({ total: projects.length, regionCount })} />
      <HomeClient initialProjects={projects} initialCompany={company} years={yearsInBusiness()} />
    </>
  );
}
