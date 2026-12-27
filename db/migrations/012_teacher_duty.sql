-- Öğretmenin okuldaki görevi. Portaldaki idare rolü ve unvan buradan gelir (lib/portal/sync.ts); Google'a gitmez.
ALTER TABLE teachers ADD COLUMN duty TEXT NOT NULL DEFAULT 'TEACHER' CHECK (duty IN ('TEACHER', 'VICE_PRINCIPAL', 'PRINCIPAL'));

-- Görev alanı yokken idareciler branşa yazılmıştı; branş metni olduğu gibi kalır.
UPDATE teachers SET duty = 'PRINCIPAL'
WHERE left_at IS NULL AND trim(branch) IN ('Okul Müdürü', 'Okul müdürü', 'OKUL MÜDÜRÜ');
UPDATE teachers SET duty = 'VICE_PRINCIPAL'
WHERE left_at IS NULL AND trim(branch) IN ('Müdür Yardımcısı', 'Müdür yardımcısı', 'MÜDÜR YARDIMCISI');
