import { createToken, getAdminCredentials, isAuthConfigured } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

/* 길이가 달라도 비교 시간이 새지 않도록 고정 길이 비교 */
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) {
    timingSafeEqual(ab, ab);
    return false;
  }
  return timingSafeEqual(ab, bb);
}

export async function POST(req: NextRequest) {
  const creds = getAdminCredentials();
  if (!creds || !isAuthConfigured()) {
    console.error("[login] ADMIN_USERNAME / ADMIN_PASSWORD / NEXTAUTH_SECRET 환경변수가 설정되지 않았습니다.");
    return NextResponse.json(
      { error: "관리자 로그인이 설정되지 않았습니다." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const username = String(body?.username ?? "");
    const password = String(body?.password ?? "");

    const userOk = safeEqual(username, creds.username);
    const passOk = safeEqual(password, creds.password);

    if (userOk && passOk) {
      const token = await createToken({
        id: "1",
        name: "Admin",
        username: creds.username,
      });

      const response = NextResponse.json({ success: true });
      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60,
      });

      return response;
    }

    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
