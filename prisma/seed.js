const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear old data
  await prisma.invoiceLineItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.order.deleteMany();

  // Seed new orders
  const orders = await prisma.order.createMany({
    data: [
      { customer: "Alice", amount: 1200, status: "confirmed" },
      { customer: "Bob", amount: 350, status: "confirmed" },
      { customer: "Carol", amount: 80, status: "pending" },
    ],
  });

  // Fetch inserted orders
  const orderList = await prisma.order.findMany();

  // Create invoices for confirmed orders
  for (const order of orderList) {
    if (order.status === "confirmed") {
      await prisma.invoice.create({
        data: {
          orderId: order.id,
          subtotal: order.amount,
          fee: 20,
          tax: order.amount * 0.1,
          total: order.amount + 20 + order.amount * 0.1,
          rounding: "round_half_away_from_zero_2",
          status: "UNPAID",
          lineItems: {
            create: [
              {
                description: "Order total",
                quantity: 1,
                unitPrice: order.amount,
                amount: order.amount,
              },
            ],
          },
        },
      });
    }
  }

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
