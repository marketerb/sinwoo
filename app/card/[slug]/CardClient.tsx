"use client";

import { useEffect, useState } from "react";

/* 인트로 제어 — 탭하면 건너뛰고, 한 번 본 뒤에는 같은 탭에서 다시 재생하지 않는다 */
export function CardIntroControl({ slug, skipClass }: { slug: string; skipClass: string }) {
  useEffect(() => {
    const html = document.documentElement;
    try { sessionStorage.setItem(`sw-card-${slug}`, "1"); } catch { }
    const skip = () => html.classList.add(skipClass);
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [slug, skipClass]);
  return null;
}

const ShareIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
  </svg>
);

/* 공유하기 — 휴대폰 공유창(카톡 · 문자 등), 지원하지 않으면 링크 복사 */
export function ShareButton({ className, toastClassName, title }: { className: string; toastClassName: string; title: string }) {
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title} 디지털 명함`, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setToast("명함 링크를 복사했습니다");
    } catch {
      setToast(url);
    }
  }

  return (
    <>
      <button type="button" onClick={share} className={className}>
        <ShareIcon /> 공유하기
      </button>
      {toast && <div role="status" className={toastClassName}>{toast}</div>}
    </>
  );
}
