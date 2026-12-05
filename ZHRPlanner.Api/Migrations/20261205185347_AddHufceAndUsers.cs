using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddHufceAndUsers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Hufce",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Hufce", x => x.Id);
                });

            migrationBuilder.Sql("""
                INSERT INTO "Hufce" ("Name")
                VALUES ('Hufiec przykladowy');
                """);

            migrationBuilder.AddColumn<int>(
                name: "HufiecId",
                table: "Troops",
                type: "integer",
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE "Troops"
                SET "HufiecId" = (SELECT MIN("Id") FROM "Hufce");
                """);

            migrationBuilder.AlterColumn<int>(
                name: "HufiecId",
                table: "Troops",
                type: "integer",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Email = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    PasswordHash = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Role = table.Column<string>(type: "text", nullable: false),
                    TroopId = table.Column<int>(type: "integer", nullable: true),
                    HufiecId = table.Column<int>(type: "integer", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Users_Hufce_HufiecId",
                        column: x => x.HufiecId,
                        principalTable: "Hufce",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_Users_Troops_TroopId",
                        column: x => x.TroopId,
                        principalTable: "Troops",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_Troops_HufiecId",
                table: "Troops",
                column: "HufiecId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_HufiecId",
                table: "Users",
                column: "HufiecId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_TroopId",
                table: "Users",
                column: "TroopId");

            migrationBuilder.AddForeignKey(
                name: "FK_Troops_Hufce_HufiecId",
                table: "Troops",
                column: "HufiecId",
                principalTable: "Hufce",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Troops_Hufce_HufiecId",
                table: "Troops");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Hufce");

            migrationBuilder.DropIndex(
                name: "IX_Troops_HufiecId",
                table: "Troops");

            migrationBuilder.DropColumn(
                name: "HufiecId",
                table: "Troops");
        }
    }
}
