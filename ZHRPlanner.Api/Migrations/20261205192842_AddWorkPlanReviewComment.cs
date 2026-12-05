using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkPlanReviewComment : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ReviewComment",
                table: "WorkPlans",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ReviewComment",
                table: "WorkPlans");
        }
    }
}
