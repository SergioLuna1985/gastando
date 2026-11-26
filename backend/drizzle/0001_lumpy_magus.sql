ALTER TABLE "expenses" ADD COLUMN "expense_date" date;--> statement-breakpoint
UPDATE "expenses" SET "expense_date" = ("created_at" AT TIME ZONE 'America/Argentina/Buenos_Aires')::date;--> statement-breakpoint
ALTER TABLE "expenses" ALTER COLUMN "expense_date" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "expenses_expense_date_idx" ON "expenses" USING btree ("expense_date");
