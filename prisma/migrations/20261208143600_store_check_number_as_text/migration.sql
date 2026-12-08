ALTER TABLE "received_checks"
ALTER COLUMN "checkNumber" TYPE TEXT
USING "checkNumber"::TEXT;
