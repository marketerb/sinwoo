import { jsonLdString } from "@/lib/site";

/* 구조화 데이터 — 서버에서 그대로 HTML 에 박는다 (`<` 이스케이프) */
export default function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
    />
  );
}
