/* WebGL 사용 가능 여부 — 히어로 3D 지도/배경 영상 선택에 공용 */
export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

/* 히어로 3D 지도가 뜨는 환경인지 (HeroMap 과 같은 조건) */
export function heroMapWillRun() {
  return !window.matchMedia("(max-width: 820px)").matches && hasWebGL();
}
