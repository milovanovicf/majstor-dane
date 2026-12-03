import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Models and categories now share /modeli/<slug>. The model "Baletske patike" had the same slug as
 * the category "Baletske patike"; the category keeps it, and the model (leather split-sole ballet
 * slippers) becomes baletske-patike-kozne. Its drafts move with it. Nothing to do on a database
 * without that clash.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "_shoes_v" SET "version_slug" = 'baletske-patike-kozne'
    WHERE "version_slug" = 'baletske-patike'
      AND EXISTS (SELECT 1 FROM "categories" WHERE "slug" = 'baletske-patike');
    UPDATE "shoes" SET "slug" = 'baletske-patike-kozne'
    WHERE "slug" = 'baletske-patike'
      AND EXISTS (SELECT 1 FROM "categories" WHERE "slug" = 'baletske-patike');
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "_shoes_v" SET "version_slug" = 'baletske-patike' WHERE "version_slug" = 'baletske-patike-kozne';
    UPDATE "shoes" SET "slug" = 'baletske-patike' WHERE "slug" = 'baletske-patike-kozne';
  `)
}
