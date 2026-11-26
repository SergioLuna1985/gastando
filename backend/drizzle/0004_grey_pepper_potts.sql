CREATE TABLE "fixed_expense_due_dates" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "fixed_expense_due_dates_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"fixed_expense_id" integer NOT NULL,
	"month" date NOT NULL,
	"due_date" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fixed_expenses" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "fixed_expenses_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"detail" text NOT NULL,
	"category_id" integer NOT NULL,
	"due_date" date,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "expenses" ADD COLUMN "fixed_expense_id" integer;--> statement-breakpoint
ALTER TABLE "fixed_expense_due_dates" ADD CONSTRAINT "fixed_expense_due_dates_fixed_expense_id_fixed_expenses_id_fk" FOREIGN KEY ("fixed_expense_id") REFERENCES "public"."fixed_expenses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixed_expenses" ADD CONSTRAINT "fixed_expenses_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "fixed_expense_due_dates_item_month_idx" ON "fixed_expense_due_dates" USING btree ("fixed_expense_id","month");--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_fixed_expense_id_fixed_expenses_id_fk" FOREIGN KEY ("fixed_expense_id") REFERENCES "public"."fixed_expenses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "expenses_fixed_item_month_idx" ON "expenses" USING btree ("fixed_expense_id",date_trunc('month', "expense_date"::timestamp)) WHERE "expenses"."fixed_expense_id" is not null;