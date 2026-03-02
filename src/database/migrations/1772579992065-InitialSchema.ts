import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1772579992065 implements MigrationInterface {
  name = 'InitialSchema1772579992065';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."employers_status_enum" AS ENUM('active', 'suspended')`,
    );
    await queryRunner.query(
      `CREATE TABLE "employers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "name" character varying NOT NULL, "tin" character varying NOT NULL, "sector" character varying NOT NULL, "registrationDate" date NOT NULL, "status" "public"."employers_status_enum" NOT NULL DEFAULT 'active', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_0a0c18947b3276b45f3093436b7" UNIQUE ("email"), CONSTRAINT "UQ_ddca441565747fd3c0a4e614d3f" UNIQUE ("tin"), CONSTRAINT "PK_f2c1aea3e8d7aa3c5fba949c97d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'employer')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "passwordHash" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'employer', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "employerId" uuid, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "REL_927d78feada658438e819b309d" UNIQUE ("employerId"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "employees" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "national_id" character varying NOT NULL, "name" character varying NOT NULL, "date_of_birth" date NOT NULL, "hire_date" date NOT NULL, "gross_salary" numeric(12,2) NOT NULL, "employer_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_e05c58bbdf174466081e1cfbeae" UNIQUE ("national_id"), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "contribution_lines" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "declaration_id" uuid NOT NULL, "employee_id" uuid NOT NULL, "gross_salary" numeric(12,2) NOT NULL, "pension_amount" numeric(12,2) NOT NULL, "medical_amount" numeric(12,2) NOT NULL, "maternity_amount" numeric(12,2) NOT NULL, "total" numeric(12,2) NOT NULL, CONSTRAINT "PK_2152e6ee06d6a6631f1899ed398" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."declarations_status_enum" AS ENUM('draft', 'submitted', 'validated', 'rejected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "declarations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "employer_id" uuid NOT NULL, "period" character varying(7) NOT NULL, "status" "public"."declarations_status_enum" NOT NULL DEFAULT 'draft', "payment_number" uuid NOT NULL, "submitted_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_751f72a8640e97cdcd85f208057" UNIQUE ("payment_number"), CONSTRAINT "PK_5130900b6f081acc9852743532e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_927d78feada658438e819b309d2" FOREIGN KEY ("employerId") REFERENCES "employers"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" ADD CONSTRAINT "FK_ebeb3f3873766df45f15e9614bb" FOREIGN KEY ("employer_id") REFERENCES "employers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "contribution_lines" ADD CONSTRAINT "FK_0cd22b30dbdabbd8ed652012b1e" FOREIGN KEY ("declaration_id") REFERENCES "declarations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "contribution_lines" ADD CONSTRAINT "FK_157cf68d3f90a29dc4a7f499e49" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "declarations" ADD CONSTRAINT "FK_d72727a4e01a87278a7090f0370" FOREIGN KEY ("employer_id") REFERENCES "employers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "declarations" DROP CONSTRAINT "FK_d72727a4e01a87278a7090f0370"`,
    );
    await queryRunner.query(
      `ALTER TABLE "contribution_lines" DROP CONSTRAINT "FK_157cf68d3f90a29dc4a7f499e49"`,
    );
    await queryRunner.query(
      `ALTER TABLE "contribution_lines" DROP CONSTRAINT "FK_0cd22b30dbdabbd8ed652012b1e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "employees" DROP CONSTRAINT "FK_ebeb3f3873766df45f15e9614bb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_927d78feada658438e819b309d2"`,
    );
    await queryRunner.query(`DROP TABLE "declarations"`);
    await queryRunner.query(`DROP TYPE "public"."declarations_status_enum"`);
    await queryRunner.query(`DROP TABLE "contribution_lines"`);
    await queryRunner.query(`DROP TABLE "employees"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    await queryRunner.query(`DROP TABLE "employers"`);
    await queryRunner.query(`DROP TYPE "public"."employers_status_enum"`);
  }
}
