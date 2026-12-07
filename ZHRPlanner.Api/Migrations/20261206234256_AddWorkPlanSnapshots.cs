using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkPlanSnapshots : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "WorkPlanSnapshotId",
                table: "ReviewNotes",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "WorkPlanSnapshots",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    WorkPlanId = table.Column<int>(type: "integer", nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CreatedByUserId = table.Column<int>(type: "integer", nullable: false),
                    Content = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkPlanSnapshots", x => x.Id);
                    table.CheckConstraint("CK_WorkPlanSnapshots_Version", "\"Version\" >= 1");
                    table.ForeignKey(
                        name: "FK_WorkPlanSnapshots_Users_CreatedByUserId",
                        column: x => x.CreatedByUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WorkPlanSnapshots_WorkPlans_WorkPlanId",
                        column: x => x.WorkPlanId,
                        principalTable: "WorkPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ReviewNotes_WorkPlanSnapshotId",
                table: "ReviewNotes",
                column: "WorkPlanSnapshotId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkPlanSnapshots_CreatedByUserId",
                table: "WorkPlanSnapshots",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkPlanSnapshots_WorkPlanId_Version",
                table: "WorkPlanSnapshots",
                columns: new[] { "WorkPlanId", "Version" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_ReviewNotes_WorkPlanSnapshots_WorkPlanSnapshotId",
                table: "ReviewNotes",
                column: "WorkPlanSnapshotId",
                principalTable: "WorkPlanSnapshots",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // down deletes every plan version and the link from notes to versions
            migrationBuilder.DropForeignKey(
                name: "FK_ReviewNotes_WorkPlanSnapshots_WorkPlanSnapshotId",
                table: "ReviewNotes");

            migrationBuilder.DropTable(
                name: "WorkPlanSnapshots");

            migrationBuilder.DropIndex(
                name: "IX_ReviewNotes_WorkPlanSnapshotId",
                table: "ReviewNotes");

            migrationBuilder.DropColumn(
                name: "WorkPlanSnapshotId",
                table: "ReviewNotes");
        }
    }
}
