ALTER TABLE "Class" ADD COLUMN "code" TEXT;
UPDATE "Class" SET "code" = UPPER(SUBSTRING(MD5("id"), 1, 10));
ALTER TABLE "Class" ALTER COLUMN "code" SET NOT NULL;
CREATE UNIQUE INDEX "Class_code_key" ON "Class"("code");
