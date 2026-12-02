import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_shoes_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__shoes_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "shoes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"short_description" varchar,
  	"description" jsonb,
  	"price_from" numeric,
  	"price_note" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"featured" boolean DEFAULT false,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_shoes_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "shoes_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "shoes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "_shoes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_short_description" varchar,
  	"version_description" jsonb,
  	"version_price_from" numeric,
  	"version_price_note" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__shoes_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_shoes_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_shoes_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"parent_id" integer,
  	"description" varchar,
  	"cover_image_id" integer,
  	"sort_order" numeric DEFAULT 0,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "shoes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "categories_id" integer;
  ALTER TABLE "shoes_texts" ADD CONSTRAINT "shoes_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shoes_rels" ADD CONSTRAINT "shoes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shoes_rels" ADD CONSTRAINT "shoes_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shoes_rels" ADD CONSTRAINT "shoes_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shoes_v" ADD CONSTRAINT "_shoes_v_parent_id_shoes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shoes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shoes_v_texts" ADD CONSTRAINT "_shoes_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_shoes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shoes_v_rels" ADD CONSTRAINT "_shoes_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_shoes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shoes_v_rels" ADD CONSTRAINT "_shoes_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_shoes_v_rels" ADD CONSTRAINT "_shoes_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories" ADD CONSTRAINT "categories_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "shoes_slug_idx" ON "shoes" USING btree ("slug");
  CREATE INDEX "shoes_updated_at_idx" ON "shoes" USING btree ("updated_at");
  CREATE INDEX "shoes_created_at_idx" ON "shoes" USING btree ("created_at");
  CREATE INDEX "shoes__status_idx" ON "shoes" USING btree ("_status");
  CREATE INDEX "shoes_texts_order_parent" ON "shoes_texts" USING btree ("order","parent_id");
  CREATE INDEX "shoes_rels_order_idx" ON "shoes_rels" USING btree ("order");
  CREATE INDEX "shoes_rels_parent_idx" ON "shoes_rels" USING btree ("parent_id");
  CREATE INDEX "shoes_rels_path_idx" ON "shoes_rels" USING btree ("path");
  CREATE INDEX "shoes_rels_categories_id_idx" ON "shoes_rels" USING btree ("categories_id");
  CREATE INDEX "shoes_rels_media_id_idx" ON "shoes_rels" USING btree ("media_id");
  CREATE INDEX "_shoes_v_parent_idx" ON "_shoes_v" USING btree ("parent_id");
  CREATE INDEX "_shoes_v_version_version_slug_idx" ON "_shoes_v" USING btree ("version_slug");
  CREATE INDEX "_shoes_v_version_version_updated_at_idx" ON "_shoes_v" USING btree ("version_updated_at");
  CREATE INDEX "_shoes_v_version_version_created_at_idx" ON "_shoes_v" USING btree ("version_created_at");
  CREATE INDEX "_shoes_v_version_version__status_idx" ON "_shoes_v" USING btree ("version__status");
  CREATE INDEX "_shoes_v_created_at_idx" ON "_shoes_v" USING btree ("created_at");
  CREATE INDEX "_shoes_v_updated_at_idx" ON "_shoes_v" USING btree ("updated_at");
  CREATE INDEX "_shoes_v_latest_idx" ON "_shoes_v" USING btree ("latest");
  CREATE INDEX "_shoes_v_texts_order_parent" ON "_shoes_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_shoes_v_rels_order_idx" ON "_shoes_v_rels" USING btree ("order");
  CREATE INDEX "_shoes_v_rels_parent_idx" ON "_shoes_v_rels" USING btree ("parent_id");
  CREATE INDEX "_shoes_v_rels_path_idx" ON "_shoes_v_rels" USING btree ("path");
  CREATE INDEX "_shoes_v_rels_categories_id_idx" ON "_shoes_v_rels" USING btree ("categories_id");
  CREATE INDEX "_shoes_v_rels_media_id_idx" ON "_shoes_v_rels" USING btree ("media_id");
  CREATE INDEX "categories_parent_idx" ON "categories" USING btree ("parent_id");
  CREATE INDEX "categories_cover_image_idx" ON "categories" USING btree ("cover_image_id");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_shoes_fk" FOREIGN KEY ("shoes_id") REFERENCES "public"."shoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_shoes_id_idx" ON "payload_locked_documents_rels" USING btree ("shoes_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "shoes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shoes_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "shoes_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_shoes_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_shoes_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_shoes_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "categories" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "shoes" CASCADE;
  DROP TABLE "shoes_texts" CASCADE;
  DROP TABLE "shoes_rels" CASCADE;
  DROP TABLE "_shoes_v" CASCADE;
  DROP TABLE "_shoes_v_texts" CASCADE;
  DROP TABLE "_shoes_v_rels" CASCADE;
  DROP TABLE "categories" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_shoes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_categories_fk";
  
  DROP INDEX "payload_locked_documents_rels_shoes_id_idx";
  DROP INDEX "payload_locked_documents_rels_categories_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "shoes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "categories_id";
  DROP TYPE "public"."enum_shoes_status";
  DROP TYPE "public"."enum__shoes_v_version_status";`)
}
