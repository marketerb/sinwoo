import { CARDS, buildVCard, getCard } from "@/lib/cards";

export const dynamicParams = false;

export function generateStaticParams() {
  return CARDS.map((c) => ({ slug: c.slug }));
}

/* 연락처 저장 — .vcf 를 내려주면 휴대폰이 연락처 추가 화면을 띄운다 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = getCard(slug);
  if (!card) return new Response("Not found", { status: 404 });

  const filename = `${card.name} ${card.title}.vcf`;
  return new Response(buildVCard(card), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${card.slug}.vcf"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
