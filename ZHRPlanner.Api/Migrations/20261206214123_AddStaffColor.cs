using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ZHRPlanner.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddStaffColor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // staff added before colors get one value from the palette, an empty text is not a color
            migrationBuilder.AddColumn<string>(
                name: "Color",
                table: "StaffMembers",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "Blue");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Color",
                table: "StaffMembers");
        }
    }
}
