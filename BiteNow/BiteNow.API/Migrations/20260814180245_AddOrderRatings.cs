using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BiteNow.API.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderRatings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DeliveryFeedback",
                table: "Orders",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DeliveryRating",
                table: "Orders",
                type: "INTEGER",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RestaurantFeedback",
                table: "Orders",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RestaurantRating",
                table: "Orders",
                type: "INTEGER",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DeliveryFeedback",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "DeliveryRating",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "RestaurantFeedback",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "RestaurantRating",
                table: "Orders");
        }
    }
}
