using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddScheduleBlocks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Date",
                table: "Activities",
                newName: "StartDate");

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "StartTime",
                table: "Activities",
                type: "time without time zone",
                nullable: true,
                oldClrType: typeof(TimeOnly),
                oldType: "time without time zone");

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "EndTime",
                table: "Activities",
                type: "time without time zone",
                nullable: true,
                oldClrType: typeof(TimeOnly),
                oldType: "time without time zone");

            // old activities had one day and no block so they start in the first block
            migrationBuilder.AddColumn<string>(
                name: "EndBlock",
                table: "Activities",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "First");

            migrationBuilder.AddColumn<DateOnly>(
                name: "EndDate",
                table: "Activities",
                type: "date",
                nullable: false,
                defaultValue: new DateOnly(1, 1, 1));

            migrationBuilder.AddColumn<int>(
                name: "Order",
                table: "Activities",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "StartBlock",
                table: "Activities",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "First");

            // old activities end on the same day
            migrationBuilder.Sql("UPDATE \"Activities\" SET \"EndDate\" = \"StartDate\";");

            // order inside a cell follows the old start time
            migrationBuilder.Sql("""
                UPDATE "Activities" AS a
                SET "Order" = r.rn - 1
                FROM (
                    SELECT "Id", ROW_NUMBER() OVER (
                        PARTITION BY "WorkPlanId", "StartDate", "StartBlock"
                        ORDER BY "StartTime", "Id") AS rn
                    FROM "Activities"
                ) AS r
                WHERE a."Id" = r."Id";
                """);

            migrationBuilder.AddCheckConstraint(
                name: "CK_Activities_Order",
                table: "Activities",
                sql: "\"Order\" >= 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // down loses data: end cell block and order are gone
            // multi day activities shrink to the start day
            // missing hours become 00:00 because the old columns were not null
            migrationBuilder.Sql("UPDATE \"Activities\" SET \"StartTime\" = '00:00' WHERE \"StartTime\" IS NULL;");
            migrationBuilder.Sql("UPDATE \"Activities\" SET \"EndTime\" = '00:00' WHERE \"EndTime\" IS NULL;");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Activities_Order",
                table: "Activities");

            migrationBuilder.DropColumn(
                name: "EndBlock",
                table: "Activities");

            migrationBuilder.DropColumn(
                name: "EndDate",
                table: "Activities");

            migrationBuilder.DropColumn(
                name: "Order",
                table: "Activities");

            migrationBuilder.DropColumn(
                name: "StartBlock",
                table: "Activities");

            migrationBuilder.RenameColumn(
                name: "StartDate",
                table: "Activities",
                newName: "Date");

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "StartTime",
                table: "Activities",
                type: "time without time zone",
                nullable: false,
                defaultValue: new TimeOnly(0, 0, 0),
                oldClrType: typeof(TimeOnly),
                oldType: "time without time zone",
                oldNullable: true);

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "EndTime",
                table: "Activities",
                type: "time without time zone",
                nullable: false,
                defaultValue: new TimeOnly(0, 0, 0),
                oldClrType: typeof(TimeOnly),
                oldType: "time without time zone",
                oldNullable: true);
        }
    }
}
