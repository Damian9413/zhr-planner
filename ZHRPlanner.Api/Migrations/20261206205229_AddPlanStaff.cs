using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddPlanStaff : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "ResponsiblePerson",
                table: "Activities",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(100)",
                oldMaxLength: 100);

            migrationBuilder.AddColumn<int>(
                name: "ResponsibleStaffId",
                table: "Activities",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "StaffMembers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    WorkPlanId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StaffMembers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StaffMembers_WorkPlans_WorkPlanId",
                        column: x => x.WorkPlanId,
                        principalTable: "WorkPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ActivitySteps",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Order = table.Column<int>(type: "integer", nullable: false),
                    Text = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    ResponsibleStaffId = table.Column<int>(type: "integer", nullable: true),
                    ActivityId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ActivitySteps", x => x.Id);
                    table.CheckConstraint("CK_ActivitySteps_Order", "\"Order\" >= 0");
                    table.ForeignKey(
                        name: "FK_ActivitySteps_Activities_ActivityId",
                        column: x => x.ActivityId,
                        principalTable: "Activities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ActivitySteps_StaffMembers_ResponsibleStaffId",
                        column: x => x.ResponsibleStaffId,
                        principalTable: "StaffMembers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Activities_ResponsibleStaffId",
                table: "Activities",
                column: "ResponsibleStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_ActivitySteps_ActivityId",
                table: "ActivitySteps",
                column: "ActivityId");

            migrationBuilder.CreateIndex(
                name: "IX_ActivitySteps_ResponsibleStaffId",
                table: "ActivitySteps",
                column: "ResponsibleStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_StaffMembers_WorkPlanId_Name",
                table: "StaffMembers",
                columns: new[] { "WorkPlanId", "Name" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Activities_StaffMembers_ResponsibleStaffId",
                table: "Activities",
                column: "ResponsibleStaffId",
                principalTable: "StaffMembers",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // down loses the staff list and the description points
            // the staff name moves back into the text field so the person is not lost
            migrationBuilder.Sql("""
                UPDATE "Activities" AS a
                SET "ResponsiblePerson" = s."Name"
                FROM "StaffMembers" AS s
                WHERE a."ResponsibleStaffId" = s."Id"
                  AND (a."ResponsiblePerson" IS NULL OR a."ResponsiblePerson" = '');
                """);
            migrationBuilder.Sql("UPDATE \"Activities\" SET \"ResponsiblePerson\" = '' WHERE \"ResponsiblePerson\" IS NULL;");

            migrationBuilder.DropForeignKey(
                name: "FK_Activities_StaffMembers_ResponsibleStaffId",
                table: "Activities");

            migrationBuilder.DropTable(
                name: "ActivitySteps");

            migrationBuilder.DropTable(
                name: "StaffMembers");

            migrationBuilder.DropIndex(
                name: "IX_Activities_ResponsibleStaffId",
                table: "Activities");

            migrationBuilder.DropColumn(
                name: "ResponsibleStaffId",
                table: "Activities");

            migrationBuilder.AlterColumn<string>(
                name: "ResponsiblePerson",
                table: "Activities",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "character varying(100)",
                oldMaxLength: 100,
                oldNullable: true);
        }
    }
}
