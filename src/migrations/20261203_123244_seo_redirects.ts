import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "enum_redirects_to_type" DEFAULT 'reference',
  	"to_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"shoes_id" integer,
  	"categories_id" integer
  );
  
  CREATE TABLE "page_seo" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"home_title" varchar,
  	"home_description" varchar,
  	"home_image_id" integer,
  	"katalog_title" varchar,
  	"katalog_description" varchar,
  	"katalog_image_id" integer,
  	"kako_naruciti_title" varchar,
  	"kako_naruciti_description" varchar,
  	"kako_naruciti_image_id" integer,
  	"o_nama_title" varchar,
  	"o_nama_description" varchar,
  	"o_nama_image_id" integer,
  	"kontakt_title" varchar,
  	"kontakt_description" varchar,
  	"kontakt_image_id" integer,
  	"privatnost_title" varchar,
  	"privatnost_description" varchar,
  	"privatnost_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "shoes" ADD COLUMN "meta_image_id" integer;
  ALTER TABLE "_shoes_v" ADD COLUMN "version_meta_image_id" integer;
  ALTER TABLE "categories" ADD COLUMN "meta_image_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "redirects_id" integer;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_shoes_fk" FOREIGN KEY ("shoes_id") REFERENCES "public"."shoes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_home_image_id_media_id_fk" FOREIGN KEY ("home_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_katalog_image_id_media_id_fk" FOREIGN KEY ("katalog_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_kako_naruciti_image_id_media_id_fk" FOREIGN KEY ("kako_naruciti_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_o_nama_image_id_media_id_fk" FOREIGN KEY ("o_nama_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_kontakt_image_id_media_id_fk" FOREIGN KEY ("kontakt_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_privatnost_image_id_media_id_fk" FOREIGN KEY ("privatnost_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_shoes_id_idx" ON "redirects_rels" USING btree ("shoes_id");
  CREATE INDEX "redirects_rels_categories_id_idx" ON "redirects_rels" USING btree ("categories_id");
  CREATE INDEX "page_seo_home_home_image_idx" ON "page_seo" USING btree ("home_image_id");
  CREATE INDEX "page_seo_katalog_katalog_image_idx" ON "page_seo" USING btree ("katalog_image_id");
  CREATE INDEX "page_seo_kako_naruciti_kako_naruciti_image_idx" ON "page_seo" USING btree ("kako_naruciti_image_id");
  CREATE INDEX "page_seo_o_nama_o_nama_image_idx" ON "page_seo" USING btree ("o_nama_image_id");
  CREATE INDEX "page_seo_kontakt_kontakt_image_idx" ON "page_seo" USING btree ("kontakt_image_id");
  CREATE INDEX "page_seo_privatnost_privatnost_image_idx" ON "page_seo" USING btree ("privatnost_image_id");
  ALTER TABLE "shoes" ADD CONSTRAINT "shoes_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_shoes_v" ADD CONSTRAINT "_shoes_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories" ADD CONSTRAINT "categories_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "shoes_meta_meta_image_idx" ON "shoes" USING btree ("meta_image_id");
  CREATE INDEX "_shoes_v_version_meta_version_meta_image_idx" ON "_shoes_v" USING btree ("version_meta_image_id");
  CREATE INDEX "categories_meta_meta_image_idx" ON "categories" USING btree ("meta_image_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "redirects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "redirects_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "page_seo" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "redirects_rels" CASCADE;
  DROP TABLE "page_seo" CASCADE;
  ALTER TABLE "shoes" DROP CONSTRAINT "shoes_meta_image_id_media_id_fk";
  
  ALTER TABLE "_shoes_v" DROP CONSTRAINT "_shoes_v_version_meta_image_id_media_id_fk";
  
  ALTER TABLE "categories" DROP CONSTRAINT "categories_meta_image_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_redirects_fk";
  
  DROP INDEX "shoes_meta_meta_image_idx";
  DROP INDEX "_shoes_v_version_meta_version_meta_image_idx";
  DROP INDEX "categories_meta_meta_image_idx";
  DROP INDEX "payload_locked_documents_rels_redirects_id_idx";
  ALTER TABLE "shoes" DROP COLUMN "meta_image_id";
  ALTER TABLE "_shoes_v" DROP COLUMN "version_meta_image_id";
  ALTER TABLE "categories" DROP COLUMN "meta_image_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "redirects_id";
  DROP TYPE "public"."enum_redirects_to_type";`)
}
