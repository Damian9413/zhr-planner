using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class RestrictHufiecAndTroopDelete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Troops_Hufce_HufiecId",
                table: "Troops");

            migrationBuilder.DropForeignKey(
                name: "FK_WorkPlans_Troops_TroopId",
                table: "WorkPlans");

            migrationBuilder.AddForeignKey(
                name: "FK_Troops_Hufce_HufiecId",
                table: "Troops",
                column: "HufiecId",
                principalTable: "Hufce",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_WorkPlans_Troops_TroopId",
                table: "WorkPlans",
                column: "TroopId",
                principalTable: "Troops",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Troops_Hufce_HufiecId",
                table: "Troops");

            migrationBuilder.DropForeignKey(
                name: "FK_WorkPlans_Troops_TroopId",
                table: "WorkPlans");

            migrationBuilder.AddForeignKey(
                name: "FK_Troops_Hufce_HufiecId",
                table: "Troops",
                column: "HufiecId",
                principalTable: "Hufce",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_WorkPlans_Troops_TroopId",
                table: "WorkPlans",
                column: "TroopId",
                principalTable: "Troops",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
