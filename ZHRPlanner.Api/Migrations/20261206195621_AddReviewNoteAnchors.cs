using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddReviewNoteAnchors : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Block",
                table: "ReviewNotes",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "Date",
                table: "ReviewNotes",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsRoundComment",
                table: "ReviewNotes",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            // before this only CloseRoundAsync made notes without activity and without name
            migrationBuilder.Sql("""
                UPDATE "ReviewNotes"
                SET "IsRoundComment" = TRUE
                WHERE "ActivityId" IS NULL AND "ActivityName" IS NULL;
                """);

            migrationBuilder.AddCheckConstraint(
                name: "CK_ReviewNotes_Anchor",
                table: "ReviewNotes",
                sql: "(\"Date\" IS NULL) = (\"Block\" IS NULL)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // down loses data: cell notes look like round comments again
            migrationBuilder.DropCheckConstraint(
                name: "CK_ReviewNotes_Anchor",
                table: "ReviewNotes");

            migrationBuilder.DropColumn(
                name: "Block",
                table: "ReviewNotes");

            migrationBuilder.DropColumn(
                name: "Date",
                table: "ReviewNotes");

            migrationBuilder.DropColumn(
                name: "IsRoundComment",
                table: "ReviewNotes");
        }
    }
}
