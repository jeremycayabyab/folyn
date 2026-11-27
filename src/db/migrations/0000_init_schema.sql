CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"username" varchar(30) NOT NULL,
	"display_name" varchar(100) DEFAULT '' NOT NULL,
	"headline" varchar(160) DEFAULT '' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"location" varchar(100) DEFAULT '' NOT NULL,
	"avatar_url" text,
	"resume_url" text,
	"contact_email" varchar(255),
	"theme_key" varchar(32) DEFAULT 'minimal' NOT NULL,
	"accent_color" varchar(20) DEFAULT '#2563eb' NOT NULL,
	"section_config" jsonb DEFAULT '{"order":[{"key":"projects","visible":true},{"key":"experiences","visible":true},{"key":"skills","visible":true},{"key":"social_links","visible":true}]}'::jsonb NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "tenants_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"title" varchar(120) NOT NULL,
	"slug" varchar(120) NOT NULL,
	"summary" varchar(280) DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"repo_url" text,
	"live_url" text,
	"image_url" text,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"github_repo_id" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experiences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"company" varchar(120) NOT NULL,
	"role" varchar(120) NOT NULL,
	"location" varchar(120) DEFAULT '' NOT NULL,
	"company_url" text,
	"start_date" date NOT NULL,
	"end_date" date,
	"is_current" boolean DEFAULT false NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" varchar(60) NOT NULL,
	"category" varchar(60) DEFAULT 'General' NOT NULL,
	"proficiency" varchar(20),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "social_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"platform" varchar(40) NOT NULL,
	"label" varchar(80) NOT NULL,
	"url" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "analytics_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"event_type" varchar(32) NOT NULL,
	"target_id" uuid,
	"target_url" text,
	"referrer_host" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_links" ADD CONSTRAINT "social_links_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analytics_events" ADD CONSTRAINT "analytics_events_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_tenants_username_published" ON "tenants" USING btree ("username","is_published");--> statement-breakpoint
CREATE INDEX "idx_projects_tenant_sort" ON "projects" USING btree ("tenant_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_projects_tenant_slug" ON "projects" USING btree ("tenant_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_projects_tenant_github_repo" ON "projects" USING btree ("tenant_id","github_repo_id") WHERE "projects"."github_repo_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_experiences_tenant_sort" ON "experiences" USING btree ("tenant_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_skills_tenant_sort" ON "skills" USING btree ("tenant_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_skills_tenant_name" ON "skills" USING btree ("tenant_id","name");--> statement-breakpoint
CREATE INDEX "idx_social_links_tenant_sort" ON "social_links" USING btree ("tenant_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_analytics_tenant_created" ON "analytics_events" USING btree ("tenant_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_analytics_tenant_type_created" ON "analytics_events" USING btree ("tenant_id","event_type","created_at");