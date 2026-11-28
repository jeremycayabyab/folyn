CREATE TABLE "educations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"institution" varchar(140) NOT NULL,
	"degree" varchar(140) NOT NULL,
	"field_of_study" varchar(120) DEFAULT '' NOT NULL,
	"location" varchar(120) DEFAULT '' NOT NULL,
	"institution_url" text,
	"start_date" date NOT NULL,
	"end_date" date,
	"is_current" boolean DEFAULT false NOT NULL,
	"gpa_or_honors" varchar(80) DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" varchar(140) NOT NULL,
	"issuer" varchar(120) NOT NULL,
	"issue_date" date NOT NULL,
	"expiration_date" date,
	"credential_id" varchar(100) DEFAULT '' NOT NULL,
	"credential_url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tenants" ALTER COLUMN "section_config" SET DEFAULT '{"order":[{"key":"projects","visible":true},{"key":"experiences","visible":true},{"key":"educations","visible":true},{"key":"certifications","visible":true},{"key":"skills","visible":true},{"key":"social_links","visible":true}]}'::jsonb;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "availability_status" varchar(32);--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "availability_note" varchar(100) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "experiences" ADD COLUMN "highlights" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "educations" ADD CONSTRAINT "educations_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_educations_tenant_sort" ON "educations" USING btree ("tenant_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_certifications_tenant_sort" ON "certifications" USING btree ("tenant_id","sort_order");