import prisma from "../prisma/lib/prisma.js";

export const getStatistics = async (req, res) => {
  try {
    const [orderStatistics, lowStockCount] = await Promise.all([
      prisma.order.aggregate({
        _count: { order_id: true },
        _sum: { total_amount: true },
      }),
      prisma.product.count({
        where: { quantity: { gt: 0, lte: 10 } },
      }),
    ]);

    res.json({
      totalEarnings: orderStatistics._sum.total_amount,
      totalOrders: orderStatistics._count.order_id,
      lowStockItems: lowStockCount,
    });
  } catch (error) {
    console.error("Failed to fetch order statistics: ", error);
  }
};
