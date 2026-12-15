"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Portfolio, REGIONS, groupByYear, saleBadge } from "@/lib/portfolio";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 2010 + 1 }, (_, i) => THIS_YEAR + 2 - i);

const EMPTY_FORM = {
  title: "",
  year: String(THIS_YEAR),
  region: "서울",
  developer: "",
  brand: "",
  sale_rate: "",
  sold_out: false,
  is_visible: true,
  sort_order: "0",
  description: "",
  image: null as File | null,
  existingImageUrl: "",
};

type FormState = typeof EMPTY_FORM;

const fieldCls =
  "h-12 px-4 rounded-xl border border-gray-200 bg-white text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#b8935a] focus:ring-2 focus:ring-[#b8935a]/20";
const inputCls = `w-full min-w-0 ${fieldCls}`;
const labelCls = "block text-[13px] font-semibold text-gray-700 mb-1.5";

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${on ? "bg-[#b8935a]" : "bg-gray-300"}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${on ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

export default function PortfolioPage() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");

  useEffect(() => {
    fetchPortfolios();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  /* 시트가 열려 있는 동안 뒤 화면 스크롤 잠금 */
  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sheetOpen]);

  async function fetchPortfolios() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/portfolios");
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "실적을 불러올 수 없습니다.");
      }
      const data = await response.json();
      setPortfolios(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "실적을 불러올 수 없습니다.");
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(() => ({
    total: portfolios.length,
    visible: portfolios.filter((p) => p.is_visible !== false).length,
    soldOut: portfolios.filter((p) => p.sold_out).length,
    missingYear: portfolios.filter((p) => !p.year).length,
  }), [portfolios]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = portfolios.filter((p) =>
      (!yearFilter || String(p.year) === yearFilter) &&
      (!q || [p.title, p.region, p.developer, p.brand].some((v) => v?.toLowerCase().includes(q)))
    );
    const dated = groupByYear(filtered.filter((p) => p.year));
    const undated = filtered.filter((p) => !p.year);
    return undated.length ? [...dated, { year: 0, items: undated }] : dated;
  }, [portfolios, query, yearFilter]);

  const yearOptions = useMemo(
    () => [...new Set(portfolios.map((p) => p.year).filter(Boolean))].sort((a, b) => b! - a!),
    [portfolios]
  );

  function openAdd() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormError("");
    setSheetOpen(true);
  }

  function openEdit(p: Portfolio) {
    setForm({
      title: p.title,
      year: p.year ? String(p.year) : String(THIS_YEAR),
      region: p.region || "서울",
      developer: p.developer || "",
      brand: p.brand || "",
      sale_rate: p.sale_rate != null ? String(p.sale_rate) : "",
      sold_out: !!p.sold_out,
      is_visible: p.is_visible !== false,
      sort_order: String(p.sort_order ?? 0),
      description: p.description || "",
      image: null,
      existingImageUrl: p.image_url || "",
    });
    setEditingId(p.id!);
    setFormError("");
    setSheetOpen(true);
  }

  function closeSheet() {
    if (submitting) return;
    setSheetOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return setFormError("현장명을 입력해주세요.");
    const rate = form.sale_rate.trim();
    if (!form.sold_out && rate && (Number(rate) < 0 || Number(rate) > 100)) return setFormError("분양률은 0~100 사이로 입력해주세요.");

    try {
      setSubmitting(true);
      setFormError("");

      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("year", form.year);
      fd.append("region", form.region);
      fd.append("developer", form.developer.trim());
      fd.append("brand", form.brand.trim());
      fd.append("sale_rate", form.sold_out ? "" : rate);
      fd.append("sold_out", String(form.sold_out));
      fd.append("is_visible", String(form.is_visible));
      fd.append("sort_order", form.sort_order || "0");
      fd.append("description", form.description.trim());
      fd.append("status", "완료");
      if (form.image) fd.append("image", form.image);
      if (editingId) fd.append("id", editingId);

      const response = await fetch("/api/portfolios", { method: editingId ? "PUT" : "POST", body: fd });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "저장에 실패했습니다.");
      }

      setSheetOpen(false);
      setToast(editingId ? "수정했습니다." : "등록했습니다.");
      await fetchPortfolios();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!editingId) return;
    if (!confirm(`'${form.title}' 실적을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      setSubmitting(true);
      const response = await fetch("/api/portfolios", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "삭제에 실패했습니다.");
      }
      setSheetOpen(false);
      setToast("삭제했습니다.");
      await fetchPortfolios();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "삭제에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  /* 목록에서 바로 노출 on/off — 낙관적 반영 후 실패하면 되돌림 */
  async function toggleVisible(p: Portfolio) {
    const next = p.is_visible === false;
    setPortfolios((list) => list.map((x) => (x.id === p.id ? { ...x, is_visible: next } : x)));
    try {
      const response = await fetch("/api/portfolios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id, is_visible: next }),
      });
      if (!response.ok) throw new Error();
      setToast(next ? "홈페이지에 노출합니다." : "홈페이지에서 숨겼습니다.");
    } catch {
      setPortfolios((list) => list.map((x) => (x.id === p.id ? { ...x, is_visible: !next } : x)));
      setError("노출 설정을 바꾸지 못했습니다.");
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f5f2] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/dashboard" aria-label="대시보드로" className="-ml-2 h-11 w-11 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100">
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
          <h1 className="flex-1 text-[17px] font-bold text-gray-900">분양실적 관리</h1>
          <button onClick={openAdd} className="hidden sm:inline-flex h-10 px-4 items-center rounded-full bg-[#111] text-white text-sm font-semibold hover:bg-black">
            + 실적 등록
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5">
        {/* 요약 */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          {[["전체", stats.total], ["홈페이지 노출", stats.visible], ["완판", stats.soldOut]].map(([label, n]) => (
            <div key={label} className="bg-white rounded-2xl px-4 py-3.5 border border-gray-100">
              <div className="text-[12px] text-gray-500">{label}</div>
              <div className="text-[22px] font-bold text-gray-900 tabular-nums leading-tight">{n}</div>
            </div>
          ))}
        </div>

        {stats.missingYear > 0 && (
          <p className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-800">
            연도가 없는 실적 {stats.missingYear}건은 홈페이지에 나오지 않습니다. 눌러서 연도와 지역을 입력해주세요.
          </p>
        )}

        {/* 검색 · 연도 필터 */}
        <div className="flex gap-2 mb-5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="현장명 · 지역 · 시행사 검색"
            className={`flex-1 min-w-0 ${fieldCls}`}
          />
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={`w-28 shrink-0 ${fieldCls}`} aria-label="연도 필터">
            <option value="">전체 연도</option>
            {yearOptions.map((y) => <option key={y} value={String(y)}>{y}</option>)}
          </select>
        </div>

        {error && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-[14px] text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")} className="font-semibold shrink-0">닫기</button>
          </div>
        )}

        {loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-[76px] rounded-2xl bg-white animate-pulse" />)}
          </div>
        ) : groups.length === 0 ? (
          <div className="rounded-2xl bg-white border border-gray-100 p-10 text-center text-gray-500 text-[15px]">
            {portfolios.length ? "검색 결과가 없습니다." : "등록된 실적이 없습니다."}
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.year} className="mb-6">
              <h2 className="px-1 mb-2 flex items-baseline gap-2">
                <span className="text-[15px] font-extrabold text-gray-900 tabular-nums">{g.year || "연도 미입력"}</span>
                <span className="text-[12px] text-gray-400">{g.items.length}건</span>
              </h2>
              <ul className="space-y-2">
                {g.items.map((p) => {
                  const badge = saleBadge(p);
                  const hidden = p.is_visible === false;
                  const meta = [p.region, p.developer && `시행 ${p.developer}`, p.brand].filter(Boolean).join(" · ");
                  return (
                    <li key={p.id} className={`flex items-center gap-3 rounded-2xl bg-white border border-gray-100 pl-4 pr-3 py-3 ${hidden ? "opacity-60" : ""}`}>
                      <button onClick={() => openEdit(p)} className="flex-1 min-w-0 text-left py-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[15px] font-semibold text-gray-900 break-keep">{p.title}</span>
                          {badge && (
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${p.sold_out ? "bg-[#b8935a] text-white" : "bg-[#faf5ec] text-[#9a7740] border border-[#b8935a]/30"}`}>{badge}</span>
                          )}
                          {hidden && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">숨김</span>}
                        </div>
                        <div className="mt-0.5 text-[13px] text-gray-500 truncate">{meta || "지역 미입력"}</div>
                      </button>
                      <Toggle on={!hidden} onChange={() => toggleVisible(p)} label={`${p.title} 홈페이지 노출`} />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>

      {/* 모바일 하단 등록 버튼 */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-20 p-4 pb-[max(16px,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#f6f5f2] via-[#f6f5f2]/90 to-transparent">
        <button onClick={openAdd} className="w-full h-14 rounded-2xl bg-[#111] text-white text-[16px] font-semibold shadow-lg active:scale-[.99]">
          + 실적 등록
        </button>
      </div>

      {/* 토스트 */}
      {toast && (
        <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-24 sm:bottom-8 z-50 rounded-full bg-gray-900 text-white text-[14px] px-5 py-3 shadow-lg">
          {toast}
        </div>
      )}

      {/* 등록 · 수정 시트 — 모바일은 하단 시트, PC는 가운데 모달 */}
      {sheetOpen && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeSheet} />
          <form
            onSubmit={handleSubmit}
            className="relative w-full sm:max-w-lg max-h-[92vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl shadow-xl"
          >
            <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100 shrink-0">
              <h2 className="text-[17px] font-bold text-gray-900">{editingId ? "실적 수정" : "실적 등록"}</h2>
              <button type="button" onClick={closeSheet} aria-label="닫기" className="-mr-2 h-11 w-11 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100">
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" /></svg>
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-5 space-y-5">
              <div>
                <label className={labelCls} htmlFor="pf-title">현장명 *</label>
                <input id="pf-title" className={inputCls} value={form.title} maxLength={100} placeholder="예) 힐스테이트 회룡역파크뷰"
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} htmlFor="pf-year">연도 *</label>
                  <select id="pf-year" className={inputCls} value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls} htmlFor="pf-region">지역 *</label>
                  <select id="pf-region" className={inputCls} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                    {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} htmlFor="pf-dev">시행사</label>
                  <input id="pf-dev" className={inputCls} value={form.developer} placeholder="예) ○○개발"
                    onChange={(e) => setForm({ ...form, developer: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls} htmlFor="pf-brand">브랜드 · 시공사</label>
                  <input id="pf-brand" className={inputCls} value={form.brand} placeholder="예) 힐스테이트"
                    onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                </div>
              </div>

              <div className="rounded-2xl bg-gray-50 p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-semibold text-gray-900">완판</div>
                    <div className="text-[12px] text-gray-500">홈페이지에 &lsquo;완판&rsquo; 배지가 표시됩니다</div>
                  </div>
                  <Toggle on={form.sold_out} onChange={(v) => setForm({ ...form, sold_out: v })} label="완판" />
                </div>
                {!form.sold_out && (
                  <div>
                    <label className={labelCls} htmlFor="pf-rate">분양률 (%)</label>
                    <input id="pf-rate" className={inputCls} type="number" inputMode="numeric" min={0} max={100} value={form.sale_rate} placeholder="비워두면 표시 안 함"
                      onChange={(e) => setForm({ ...form, sale_rate: e.target.value })} />
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div>
                    <div className="text-[15px] font-semibold text-gray-900">홈페이지 노출</div>
                    <div className="text-[12px] text-gray-500">끄면 목록·지도·건수에서 빠집니다</div>
                  </div>
                  <Toggle on={form.is_visible} onChange={(v) => setForm({ ...form, is_visible: v })} label="홈페이지 노출" />
                </div>
              </div>

              <details className="group">
                <summary className="cursor-pointer list-none text-[14px] font-semibold text-gray-600 py-1">
                  추가 정보 <span className="text-gray-400 group-open:hidden">(정렬 · 설명 · 이미지)</span>
                </summary>
                <div className="space-y-5 pt-4">
                  <div>
                    <label className={labelCls} htmlFor="pf-sort">같은 연도 안 정렬 순서</label>
                    <input id="pf-sort" className={inputCls} type="number" inputMode="numeric" value={form.sort_order}
                      onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
                    <p className="mt-1 text-[12px] text-gray-400">숫자가 작을수록 앞에 나옵니다</p>
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="pf-desc">설명</label>
                    <textarea id="pf-desc" rows={3} maxLength={1000} value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className={`${inputCls} h-auto py-3`} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="pf-img">대표 이미지</label>
                    <input id="pf-img" type="file" accept="image/*"
                      onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
                      className="block w-full text-[14px] text-gray-600 file:mr-3 file:h-10 file:px-4 file:rounded-full file:border-0 file:bg-gray-100 file:font-semibold" />
                    {form.existingImageUrl && !form.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={form.existingImageUrl} alt="" className="mt-3 h-20 w-28 object-cover rounded-xl border border-gray-100" />
                    )}
                  </div>
                </div>
              </details>

              {formError && <p className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{formError}</p>}
            </div>

            <div className="flex gap-2 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] border-t border-gray-100 shrink-0">
              {editingId && (
                <button type="button" onClick={handleDelete} disabled={submitting}
                  className="h-13 px-5 rounded-2xl text-red-600 font-semibold hover:bg-red-50 disabled:opacity-50">
                  삭제
                </button>
              )}
              <button type="submit" disabled={submitting}
                className="flex-1 h-13 rounded-2xl bg-[#111] text-white text-[16px] font-semibold disabled:bg-gray-400">
                {submitting ? "저장 중…" : editingId ? "수정 완료" : "등록"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
