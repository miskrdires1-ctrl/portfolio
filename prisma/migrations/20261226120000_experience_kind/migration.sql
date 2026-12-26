-- Separate independent products from employment roles on experience entries.
ALTER TABLE "ExperienceItem" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'independent';
