import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

/* 쓰기 요청은 관리자 로그인 쿠키가 있어야만 허용 */
export async function isAdmin(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  return !!token && !!(await verifyToken(token));
}

export const unauthorized = () =>
  NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
