-- 분양실적 확장: 연도 · 지역 · 시행사 · 브랜드 · 분양률 · 완판 · 노출 · 정렬
ALTER TABLE portfolios ALTER COLUMN description DROP NOT NULL;
ALTER TABLE portfolios ALTER COLUMN location DROP NOT NULL;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS year INTEGER;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS region TEXT;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS developer TEXT;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS brand TEXT;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS sale_rate INTEGER CHECK (sale_rate BETWEEN 0 AND 100);
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS sold_out BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE portfolios ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS portfolios_year_idx ON portfolios (year DESC, sort_order);

-- 지명원 기준 35개 현장 초기 데이터 (같은 이름이 이미 있으면 건너뜀)
INSERT INTO portfolios (year, title, region, sold_out, sort_order, location, status, description)
SELECT v.year, v.title, v.region, v.sold_out, v.sort_order, v.region, '완료', ''
FROM (VALUES
  (2026, '보타닉 세운명동 호텔', '서울', FALSE, 0),
  (2026, '힐스테이트 회룡역파크뷰', '경기', FALSE, 1),
  (2026, '대전 에테르 스위첸', '대전', FALSE, 2),
  (2026, '영종도 SK뷰 오피스텔', '인천', FALSE, 3),
  (2025, '동작구 보라매 파르크힐', '서울', TRUE, 4),
  (2025, '이문 아이파크자이 3단지', '서울', TRUE, 5),
  (2025, '천안 힐스테이트 두정역', '충남', TRUE, 6),
  (2024, '이수 헤리드', '서울', TRUE, 7),
  (2024, '신광교 클라우드시티', '경기', TRUE, 8),
  (2024, '신길 AK 푸르지오', '서울', TRUE, 9),
  (2023, '상도 푸르지오 클라베뉴', '서울', TRUE, 10),
  (2023, '한화 포레나 인천학익', '인천', TRUE, 11),
  (2023, '오산 세마 현대프리미어 캠퍼스', '경기', TRUE, 12),
  (2022, '지축 아쿠아테라스몰', '경기', TRUE, 13),
  (2022, '포항 아이파크', '경북', TRUE, 14),
  (2021, '마곡 르웨스트', '서울', TRUE, 15),
  (2021, '마곡 그랑시엘', '서울', TRUE, 16),
  (2020, '블루원 주차타워', '서울', TRUE, 17),
  (2019, '김포 상미공단 센트럴 팩토리움', '경기', TRUE, 18),
  (2019, '송림센트럴타워', '인천', TRUE, 19),
  (2018, '마곡지구 매그넘793', '서울', TRUE, 20),
  (2018, '마곡 M타워', '서울', TRUE, 21),
  (2017, '해운대 뷰띠크테라스 호텔', '부산', TRUE, 22),
  (2017, '인하대 헤리움 메트로타워', '인천', TRUE, 23),
  (2017, '영종도 스카이파크리움', '인천', TRUE, 24),
  (2016, '가산 경우 유미어스', '서울', TRUE, 25),
  (2016, '에이스네스트빌', '서울', TRUE, 26),
  (2016, '충북혁신도시 밀라움', '충북', TRUE, 27),
  (2016, '마곡 문영퀸즈파크10', '서울', TRUE, 28),
  (2016, '마곡 문영퀸즈파크9', '서울', TRUE, 29),
  (2016, '배곧 힘찬헤리움2', '경기', TRUE, 30),
  (2015, '배곧 힘찬헤리움1', '경기', TRUE, 31),
  (2015, '마곡 프라이빗 타워2', '서울', TRUE, 32),
  (2015, '동탄마크폴리스', '경기', TRUE, 33),
  (2015, '안강프라이빗타워', '서울', TRUE, 34)
) AS v(year, title, region, sold_out, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM portfolios p WHERE p.title = v.title);

-- 2025년 이전(2025 포함) 현장은 모두 완판
UPDATE portfolios SET sold_out = TRUE WHERE year <= 2025;
