"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { heroMapWillRun } from "@/lib/webgl";

/**
 * 히어로 배경의 마곡 3D 도시 지도.
 *
 * - 데스크톱(821px 이상) + WebGL 가능한 환경에서만 뜬다. 아니면 아무것도 하지 않고
 *   뒤의 배경 영상이 그대로 보인다.
 * - 조작 불가. 진입 연출(높고 먼 곳에서 내려앉기) → 아주 천천히 자동 회전 →
 *   스크롤에 따라 카메라가 물러난다.
 * - maplibre-gl 은 필요할 때만 내려받는다(모바일은 이 컴포넌트가 일찍 끝난다).
 * - 타일은 OpenFreeMap 무료 벡터 타일(키 불필요)을 쓰고, 다크 브랜드 톤으로 레이어를 새로 짠다.
 */

/* 본사: 서울 강서구 마곡중앙6로 45 리더스퀘어마곡 */
const HQ: [number, number] = [126.8322, 37.5606];

const CAM = {
  start: { zoom: 14.2, pitch: 26 },   // 진입 시작 — 높고 멀리
  base:  { zoom: 15.35, pitch: 60 },  // 히어로 상단에서의 자리
  end:   { zoom: 14.5,  pitch: 42 },  // 히어로를 다 내려왔을 때
  enterMs: 2800,
};

export default function HeroMap({ heroId = "home", onFallback }: { heroId?: string; onFallback?: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  /* 지도가 실패하면 부모가 그때서야 배경 영상을 붙인다 (지도가 뜨는 동안엔 영상을 아예 받지 않음) */
  const fallbackRef = useRef(onFallback);
  useEffect(() => { fallbackRef.current = onFallback; }, [onFallback]);

  useEffect(() => {
    if (!heroMapWillRun()) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = boxRef.current;
    if (!el) return;

    let disposed = false;
    let settled = false;
    let raf = 0;
    let onResize: (() => void) | null = null;
    let map: import("maplibre-gl").Map | null = null;
    const video = document.querySelector<HTMLVideoElement>(`#${heroId} video`);

    /* 처음부터 어두운 층으로 영상을 덮어 밝은 영상이 잠깐 떴다 지도로 바뀌는 깜빡임을 없앤다. */
    setOn(true);

    const revert = () => {
      if (settled || disposed) return;
      setOn(false);
      try { video?.play(); } catch { }
      fallbackRef.current?.();
    };
    const safety = window.setTimeout(revert, 12000);

    (async () => {
      try {
        const maplibregl = await import("maplibre-gl");
        if (disposed) return;
        /* 워커는 번들 옆이 아니라 public/vendor/maplibre 에서 로드한다(scripts/copy-maplibre-worker.mjs 참고) */
        maplibregl.setWorkerUrl("/vendor/maplibre/maplibre-gl-worker.mjs");

        const style: import("maplibre-gl").StyleSpecification = {
          version: 8,
          sources: {
            openmaptiles: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
          },
          layers: [
            { id: "bg", type: "background", paint: { "background-color": "#0f1216" } },
            { id: "water", type: "fill", source: "openmaptiles", "source-layer": "water", paint: { "fill-color": "#090c10" } },
            { id: "landcover", type: "fill", source: "openmaptiles", "source-layer": "landcover", paint: { "fill-color": "#12161c", "fill-opacity": 0.6 } },
            { id: "park", type: "fill", source: "openmaptiles", "source-layer": "park", paint: { "fill-color": "#141a18", "fill-opacity": 0.8 } },
            {
              id: "roads", type: "line", source: "openmaptiles", "source-layer": "transportation",
              paint: { "line-color": "#2a313b", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.4, 16, 2.2] },
            },
            {
              id: "roads-major", type: "line", source: "openmaptiles", "source-layer": "transportation",
              filter: ["in", "class", "motorway", "trunk", "primary", "secondary"],
              paint: { "line-color": "#4a5058", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.8, 16, 3.4] },
            },
            {
              id: "buildings", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building", minzoom: 13,
              paint: {
                "fill-extrusion-color": [
                  "interpolate", ["linear"], ["coalesce", ["get", "render_height"], ["get", "height"], 10],
                  0, "#242a33", 30, "#2f3640", 80, "#414957", 150, "#56607a", 250, "#6b7690",
                ],
                "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13, 0, 15, ["coalesce", ["get", "render_height"], ["get", "height"], 8]],
                "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], ["get", "min_height"], 0],
                "fill-extrusion-opacity": 0.94,
              },
            },
          ],
        };

        const m = new maplibregl.Map({
          container: el,
          style,
          center: HQ,
          zoom: reduceMotion ? CAM.base.zoom : CAM.start.zoom,
          pitch: reduceMotion ? CAM.base.pitch : CAM.start.pitch,
          bearing: -24,
          interactive: false,
          attributionControl: { compact: false },
          canvasContextAttributes: { antialias: true },
          maxPitch: 75,
          fadeDuration: 0,
        });
        map = m;
        /* ?mapdebug=1 로 열면 콘솔에서 지도 객체를 만질 수 있다 */
        if (location.search.includes("mapdebug")) {
          (window as unknown as { __heroMap: unknown }).__heroMap = m;
          m.on("error", (e) => console.warn("[hero-map]", e?.error?.message || e));
        }

        /* 본사 위치 마커 — 은은한 골드 링 */
        const pin = document.createElement("div");
        pin.className = "hero-map-pin";
        pin.innerHTML = `<i></i><span>SINWOO HQ · 마곡</span>`;
        new maplibregl.Marker({ element: pin, anchor: "bottom" }).setLngLat(HQ).addTo(m);

        m.on("load", () => {
          try { m.setLight({ anchor: "viewport", color: "#f3ecdc", intensity: 0.32, position: [1.4, 120, 70] }); } catch { }
          m.resize();
        });
        m.on("error", (e) => {
          /* 타일 몇 장 실패는 무시. 스타일 자체가 안 뜨는 경우만 되돌린다. */
          if (!settled && /style/i.test(String(e?.error?.message || ""))) { window.clearTimeout(safety); revert(); }
        });

        onResize = () => m.resize();
        window.addEventListener("resize", onResize);

        m.once("idle", () => {
          if (disposed) return;
          settled = true;
          window.clearTimeout(safety);
          m.resize();
          try { video?.pause(); } catch { }
          if (!reduceMotion) camera();
        });

        /* 카메라 연출: 진입 + 회전 + 스크롤 연동을 한 루프에서 합친다 */
        function camera() {
          const hero = document.getElementById(heroId);
          if (!hero) return;
          let t0: number | null = null;
          let zoom = CAM.start.zoom, pitch = CAM.start.pitch, bearing = m.getBearing();
          let lastP = -1;
          const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
          const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

          const frame = (now: number) => {
            if (disposed) return;
            raf = requestAnimationFrame(frame);
            if (t0 === null) t0 = now;

            const box = hero.getBoundingClientRect();
            if (box.bottom <= 0) { lastP = -1; return; }   // 화면 밖이면 쉰다

            const p = Math.min(1, Math.max(0, -box.top / (box.height * 0.75)));
            const enter = easeOut(Math.min(1, (now - t0) / CAM.enterMs));
            const tz = lerp(CAM.start.zoom, lerp(CAM.base.zoom, CAM.end.zoom, p), enter);
            const tp = lerp(CAM.start.pitch, lerp(CAM.base.pitch, CAM.end.pitch, p), enter);
            const damp = enter < 1 ? 0.16 : 0.06;
            zoom += (tz - zoom) * damp;
            pitch += (tp - pitch) * damp;
            bearing += 0.018;

            const still = enter >= 1 && Math.abs(tz - zoom) < 0.0015 && Math.abs(tp - pitch) < 0.02 && p === lastP;
            lastP = p;
            if (still) { m.setBearing(bearing); return; }
            m.jumpTo({ zoom, pitch, bearing });
          };
          raf = requestAnimationFrame(frame);
        }

      } catch {
        window.clearTimeout(safety);
        revert();
      }
    })();

    return () => {
      disposed = true;
      window.clearTimeout(safety);
      cancelAnimationFrame(raf);
      if (onResize) window.removeEventListener("resize", onResize);
      try { map?.remove(); } catch { }
    };
  }, [heroId]);

  return <div ref={boxRef} className={`hero-map${on ? " is-on" : ""}`} aria-hidden="true" />;
}
