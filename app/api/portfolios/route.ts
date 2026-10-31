import { NextRequest, NextResponse } from "next/server";
import {
  getPortfolios,
  uploadPortfolioImage,
  supabaseAdmin,
} from "@/lib/supabase-client";
import { verifyToken } from "@/lib/auth";

/* 쓰기 요청은 관리자 로그인 쿠키가 있어야만 허용 */
async function isAdmin(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;
  return !!token && !!(await verifyToken(token));
}

const unauthorized = () => NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const optStr = (fd: FormData, key: string) => str(fd, key) || null;
const optInt = (fd: FormData, key: string) => {
  const v = str(fd, key);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : null;
};

/* 폼 값 → DB 컬럼. 필수값이 빠지면 오류 문구를 돌려준다 */
function readFields(fd: FormData) {
  const title = str(fd, "title");
  const year = optInt(fd, "year");
  const region = optStr(fd, "region");
  if (!title || !year || !region) return { error: "현장명 · 연도 · 지역을 입력해주세요." };

  const saleRate = optInt(fd, "sale_rate");
  if (saleRate != null && (saleRate < 0 || saleRate > 100)) return { error: "분양률은 0~100 사이로 입력해주세요." };

  return {
    fields: {
      title,
      year,
      region,
      location: region,
      description: str(fd, "description"),
      status: str(fd, "status") || "완료",
      developer: optStr(fd, "developer"),
      brand: optStr(fd, "brand"),
      sale_rate: saleRate,
      sold_out: str(fd, "sold_out") === "true",
      is_visible: str(fd, "is_visible") !== "false",
      sort_order: optInt(fd, "sort_order") ?? 0,
    },
  };
}

async function uploadIfAny(fd: FormData) {
  const imageFile = fd.get("image");
  if (imageFile instanceof File && imageFile.size > 0) return uploadPortfolioImage(imageFile);
  return undefined;
}

export async function GET() {
  try {
    const portfolios = await getPortfolios();
    return NextResponse.json(portfolios);
  } catch (error) {
    console.error("Error fetching portfolios:", error);
    const message = error instanceof Error ? error.message : "포트폴리오를 불러올 수 없습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin(request))) return unauthorized();
  try {
    const formData = await request.formData();
    const parsed = readFields(formData);
    if (!parsed.fields) return NextResponse.json({ error: parsed.error }, { status: 400 });

    let imageUrl: string | undefined;
    try {
      imageUrl = await uploadIfAny(formData);
    } catch (uploadError) {
      console.error("Image upload failed:", uploadError);
      return NextResponse.json({ error: "이미지 업로드에 실패했습니다." }, { status: 400 });
    }

    // Use admin client to bypass RLS
    const { data, error } = await supabaseAdmin
      .from("portfolios")
      .insert([{ ...parsed.fields, image_url: imageUrl ?? "" }])
      .select();

    if (error) throw error;
    return NextResponse.json(data?.[0], { status: 201 });
  } catch (error) {
    console.error("Error creating portfolio:", error);
    const message = error instanceof Error ? error.message : "포트폴리오 추가에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdmin(request))) return unauthorized();
  try {
    const formData = await request.formData();
    const id = str(formData, "id");
    const parsed = readFields(formData);
    if (!id) return NextResponse.json({ error: "포트폴리오 ID가 없습니다." }, { status: 400 });
    if (!parsed.fields) return NextResponse.json({ error: parsed.error }, { status: 400 });

    let imageUrl: string | undefined;
    try {
      imageUrl = await uploadIfAny(formData);
    } catch (uploadError) {
      console.error("Image upload failed:", uploadError);
      return NextResponse.json({ error: "이미지 업로드에 실패했습니다." }, { status: 400 });
    }

    // Use admin client to bypass RLS
    const { data, error } = await supabaseAdmin
      .from("portfolios")
      .update({ ...parsed.fields, ...(imageUrl !== undefined && { image_url: imageUrl }) })
      .eq("id", id)
      .select();

    if (error) throw error;
    return NextResponse.json(data?.[0]);
  } catch (error) {
    console.error("Error updating portfolio:", error);
    const message = error instanceof Error ? error.message : "포트폴리오 수정에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/* 노출 on/off 처럼 일부 필드만 바꾸는 빠른 수정 (JSON) */
export async function PATCH(request: NextRequest) {
  if (!(await isAdmin(request))) return unauthorized();
  try {
    const { id, is_visible, sold_out } = await request.json();
    if (!id) return NextResponse.json({ error: "포트폴리오 ID가 없습니다." }, { status: 400 });

    const patch: Record<string, boolean> = {};
    if (typeof is_visible === "boolean") patch.is_visible = is_visible;
    if (typeof sold_out === "boolean") patch.sold_out = sold_out;
    if (!Object.keys(patch).length) return NextResponse.json({ error: "변경할 값이 없습니다." }, { status: 400 });

    const { data, error } = await supabaseAdmin.from("portfolios").update(patch).eq("id", id).select();
    if (error) throw error;
    return NextResponse.json(data?.[0]);
  } catch (error) {
    console.error("Error patching portfolio:", error);
    const message = error instanceof Error ? error.message : "포트폴리오 수정에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdmin(request))) return unauthorized();
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "포트폴리오 ID가 없습니다." }, { status: 400 });
    }

    // Use admin client to bypass RLS
    const { error } = await supabaseAdmin
      .from("portfolios")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting portfolio:", error);
    const message = error instanceof Error ? error.message : "포트폴리오 삭제에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
