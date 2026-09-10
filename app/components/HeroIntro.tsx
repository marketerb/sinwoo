"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 히어로 인트로: 프레임이 그려지며 0→100%가 오르고, 100%가 되면 숫자만 사라지고
 * 아래 글이 나타난다. 방문할 때마다 재생한다.
 *
 * 재생 여부는 layout.tsx 의 인라인 스크립트가 첫 페인트 전에 html.intro-pending 으로
 * 미리 걸어둔다(그래야 "다 보였다가 숨는" 역순 깜빡임이 없다). 그 클래스가 없으면
 * 재생 대상이 아니므로 바로 끝낸다.
 */
export default function HeroIntro({ onDone }: { onDone?: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<SVGRectElement>(null);
  const [running, setRunning] = useState(false);
  const [pct, setPct] = useState(0);
  /* onDone 은 첫 마운트 시점의 것만 쓴다 — 인트로는 한 번만 재생된다 */
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    const onDone = onDoneRef.current;
    const html = document.documentElement;
    if (!html.classList.contains("intro-pending")) { onDone?.(); return; }

    const box = boxRef.current, rect = rectRef.current;
    if (!box || !rect) { html.classList.remove("intro-pending"); onDone?.(); return; }

    const svg = rect.ownerSVGElement!;
    const size = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      rect.setAttribute("x", "0.5"); rect.setAttribute("y", "0.5");
      rect.setAttribute("width", String(Math.max(0, w - 1)));
      rect.setAttribute("height", String(Math.max(0, h - 1)));
      rect.setAttribute("rx", "15.5");
    };
    size();
    window.addEventListener("resize", size);
    setRunning(true);

    const DUR = 1900;
    let t0: number | null = null;
    let raf = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.removeEventListener("resize", size);
      setRunning(false);
      html.classList.remove("intro-pending");
      onDone?.();
    };
    const tick = (now: number) => {
      if (t0 === null) t0 = now;
      const p = Math.min(1, (now - t0) / DUR);
      const e = 1 - Math.pow(1 - p, 3);
      rect.style.strokeDasharray = "100 100";
      rect.style.strokeDashoffset = String(100 * (1 - e));
      setPct(Math.round(e * 100));
      if (p < 1) raf = requestAnimationFrame(tick); else finish();
    };
    raf = requestAnimationFrame(tick);

    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, []);

  return (
    <div ref={boxRef} className={`hero-intro${running ? " is-running" : ""}`} aria-hidden="true">
      <svg className="hero-intro-frame">
        <rect ref={rectRef} pathLength={100} />
      </svg>
      <div className="hero-intro-pct"><span>{pct}</span>%</div>
    </div>
  );
}
