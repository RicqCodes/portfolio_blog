import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDraftsAndProjects1700000000003 implements MigrationInterface {
  name = 'AddDraftsAndProjects1700000000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "blog_posts" ALTER COLUMN "cover_image" DROP NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "blog_posts" ADD "status" character varying NOT NULL DEFAULT 'published'`,
    );
    await queryRunner.query(
      `ALTER TABLE "blog_posts" ADD "kind" character varying NOT NULL DEFAULT 'post'`,
    );
    await queryRunner.query(`ALTER TABLE "blog_posts" ADD "published_at" TIMESTAMP WITH TIME ZONE`);
    await queryRunner.query(
      `ALTER TABLE "blog_posts" ADD CONSTRAINT "CHK_blog_posts_status" CHECK ("status" IN ('draft', 'published'))`,
    );
    await queryRunner.query(
      `ALTER TABLE "blog_posts" ADD CONSTRAINT "CHK_blog_posts_kind" CHECK ("kind" IN ('post', 'case-study'))`,
    );
    await queryRunner.query(`UPDATE "blog_posts" SET "published_at" = "createdAt"`);
    await queryRunner.query(
      `UPDATE "blog_posts" SET "kind" = 'case-study' WHERE "id" IN (
        SELECT "blogPostsId" FROM "blog_posts_tags_tags" bt
        INNER JOIN "tags" t ON t."id" = bt."tagsId"
        WHERE lower(t."name") IN ('case-study', 'case study')
      )`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_blog_posts_listing" ON "blog_posts" ("status", "kind", "published_at")`,
    );

    await queryRunner.query(
      `CREATE TABLE "projects" (
        "id" SERIAL NOT NULL,
        "slug" character varying NOT NULL,
        "code" character varying NOT NULL,
        "name" character varying NOT NULL,
        "line" character varying NOT NULL,
        "description" text NOT NULL,
        "tags" jsonb NOT NULL DEFAULT '[]',
        "color" character varying NOT NULL,
        "url" character varying,
        "image" character varying,
        "focus" character varying,
        "employer" character varying,
        "voyage" character varying,
        "chains" character varying,
        "art" character varying,
        "annotations" jsonb NOT NULL DEFAULT '[]',
        "stats" jsonb NOT NULL DEFAULT '[]',
        "position" integer NOT NULL DEFAULT 0,
        "on_ship" boolean NOT NULL DEFAULT true,
        "status" character varying NOT NULL DEFAULT 'draft',
        "case_study_id" integer,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_projects_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_projects_slug" UNIQUE ("slug"),
        CONSTRAINT "UQ_projects_name" UNIQUE ("name"),
        CONSTRAINT "UQ_projects_case_study_id" UNIQUE ("case_study_id"),
        CONSTRAINT "CHK_projects_status" CHECK ("status" IN ('draft', 'published')),
        CONSTRAINT "FK_projects_case_study" FOREIGN KEY ("case_study_id")
          REFERENCES "blog_posts"("id") ON DELETE SET NULL ON UPDATE NO ACTION
      )`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_projects_slug" ON "projects" ("slug")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP INDEX "IDX_blog_posts_listing"`);
    await queryRunner.query(`ALTER TABLE "blog_posts" DROP CONSTRAINT "CHK_blog_posts_kind"`);
    await queryRunner.query(`ALTER TABLE "blog_posts" DROP CONSTRAINT "CHK_blog_posts_status"`);
    await queryRunner.query(`ALTER TABLE "blog_posts" DROP COLUMN "published_at"`);
    await queryRunner.query(`ALTER TABLE "blog_posts" DROP COLUMN "kind"`);
    await queryRunner.query(`ALTER TABLE "blog_posts" DROP COLUMN "status"`);
    await queryRunner.query(`UPDATE "blog_posts" SET "cover_image" = '' WHERE "cover_image" IS NULL`);
    await queryRunner.query(`ALTER TABLE "blog_posts" ALTER COLUMN "cover_image" SET NOT NULL`);
  }
}
