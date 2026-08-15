using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BiteNow.API.Migrations
{
    /// <inheritdoc />
    public partial class AddDeliveryBoyToOrder : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DeliveryBoyId",
                table: "Orders",
                type: "INTEGER",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DeliveryBoyName",
                table: "Orders",
                type: "TEXT",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DeliveryBoyId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "DeliveryBoyName",
                table: "Orders");
        }
    }
}
