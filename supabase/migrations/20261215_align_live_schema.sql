-- 운영 DB 정렬: 예전 스키마(name/scale/sales_date…)로 만들어진 테이블에
-- 현재 코드가 쓰는 컬럼을 추가하고 공개 읽기 정책을 둔다. (기존 컬럼 · 데이터는 그대로)

ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS status TEXT DEFAULT '완료';
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE history ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE history ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE company_info ADD COLUMN IF NOT EXISTS fax TEXT;
ALTER TABLE company_info ADD COLUMN IF NOT EXISTS business_number TEXT;
ALTER TABLE company_info ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE company_info ADD COLUMN IF NOT EXISTS ga_tracking_id TEXT;
ALTER TABLE company_info ADD COLUMN IF NOT EXISTS kakao_channel TEXT;
ALTER TABLE company_info ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- 공개 페이지는 anon 키로 읽기만 한다. 쓰기는 관리자 API(service role)만.
DROP POLICY IF EXISTS "public read portfolios" ON portfolios;
CREATE POLICY "public read portfolios" ON portfolios FOR SELECT USING (true);
DROP POLICY IF EXISTS "public read history" ON history;
CREATE POLICY "public read history" ON history FOR SELECT USING (true);
