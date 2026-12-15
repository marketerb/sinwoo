import { jwtVerify, SignJWT, type JWTPayload } from "jose";

/*
 * 관리자 인증 — 자격증명과 JWT 서명 키는 환경변수로만 받는다.
 * 하나라도 비어 있으면 로그인을 막고(fail closed) 토큰 검증도 항상 실패한다.
 *   ADMIN_USERNAME / ADMIN_PASSWORD / NEXTAUTH_SECRET
 */
function getSecret() {
  const s = process.env.NEXTAUTH_SECRET;
  return s ? new TextEncoder().encode(s) : null;
}

export function getAdminCredentials() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

export function isAuthConfigured() {
  return !!getSecret() && !!getAdminCredentials();
}

export async function createToken(payload: JWTPayload) {
  const secret = getSecret();
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret);
}

export async function verifyToken(token: string) {
  const secret = getSecret();
  if (!secret) return null;
  try {
    const verified = await jwtVerify(token, secret);
    return verified.payload;
  } catch {
    return null;
  }
}
