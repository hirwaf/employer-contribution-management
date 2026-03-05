import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPerformanceIndexes1772718712148 implements MigrationInterface {
  name = 'AddPerformanceIndexes1772718712148';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IDX_e1f508d74b2f061e0248c2769c" ON "employees" ("created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ebeb3f3873766df45f15e9614b" ON "employees" ("employer_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_157cf68d3f90a29dc4a7f499e4" ON "contribution_lines" ("employee_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0cd22b30dbdabbd8ed652012b1" ON "contribution_lines" ("declaration_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b83def4f1b3140f7326049629f" ON "declarations" ("created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_af8fca62fe232d61fb17669611" ON "declarations" ("period", "status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d72727a4e01a87278a7090f037" ON "declarations" ("employer_id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d72727a4e01a87278a7090f037"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_af8fca62fe232d61fb17669611"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b83def4f1b3140f7326049629f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0cd22b30dbdabbd8ed652012b1"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_157cf68d3f90a29dc4a7f499e4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ebeb3f3873766df45f15e9614b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e1f508d74b2f061e0248c2769c"`,
    );
  }
}
