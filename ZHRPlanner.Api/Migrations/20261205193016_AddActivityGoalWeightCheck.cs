using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddActivityGoalWeightCheck : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddCheckConstraint(
                name: "CK_ActivityGoals_Weight",
                table: "ActivityGoals",
                sql: "\"Weight\" >= 1 AND \"Weight\" <= 5");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_ActivityGoals_Weight",
                table: "ActivityGoals");
        }
    }
}
