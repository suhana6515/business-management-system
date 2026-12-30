import prisma from "../prisma/lib/prisma.js";

export const getStatistics = async (req, res) => {
  const { fromDate: startParam, toDate: endParam } = req.query;

  const toDate = !isNaN(Date.parse(endParam)) ? new Date(endParam) : new Date();
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  const fromDate = !isNaN(Date.parse(startParam))
    ? new Date(startParam)
    : new Date();

  if (!startParam) {
    fromDate.setUTCDate(fromDate.getUTCDate() - 30);
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  try {
    const [
      totalOrdersToday,
      totalEarningsToday,
      lowStockCount,
      paidOrders,
      topProducts,
      unsoldProduct,
      customerBreakdown,
    ] = await Promise.all([
      prisma.order.count({
        where: { created_at: { gte: startOfToday } },
      }),

      prisma.order.aggregate({
        _sum: { total_amount: true },
        where: {
          order_status: "Paid",
          created_at: { gte: startOfToday },
        },
      }),

      prisma.product_Quantity.count({
        where: { quantity: { lte: 10 } },
      }),

      prisma.order.findMany({
        where: {
          order_status: "Paid",
          created_at: {
            gte: fromDate,
            lt: toDate,
          },
        },
        select: { created_at: true, total_amount: true },
      }),

      prisma.order.groupBy({
        by: ["product_id"],
        where: { order_status: "Paid" },
        _sum: { quantity: true, total_amount: true },

        orderBy: { _sum: { quantity: "desc" } },
        take: 3,
      }),

      prisma.product.findMany({
        where: {
          order: { none: { order_status: "Paid" } },
        },
        orderBy: { product_id: "asc" },
        take: 5,
        select: {
          product_id: true,
          product_name: true,
          product_size: { select: { size_name: true } },
          product_quantity: { select: { quantity: true } },
        },
      }),

      prisma.order.findMany({
        where: { order_status: "Paid" },
        select: {
          customer_name: true,
          customer_number: true,
        },
      }),
    ]);

    const customerOrderCounts = new Map();

    for (const order of customerBreakdown) {
      const key = `${order.customer_name}_${order.customer_number}`;
      customerOrderCounts.set(key, (customerOrderCounts.get(key) || 0) + 1);
    }

    let newCustomers = 0;
    let repeatingCustomers = 0;

    for (const orderCount of customerOrderCounts.values()) {
      if (orderCount === 1) {
        newCustomers += 1;
      } else if (orderCount > 1) {
        repeatingCustomers += 1;
      }
    }

    const revenueByDate = new Map();
    for (let i = 29; i > 0; i--) {
      const date = new Date(fromDate);
      while (date < toDate) {
        const key = date.toISOString().split("T")[0];
        revenueByDate.set(key, 0);
        date.setUTCDate(date.getUTCDate() + 1);
      }
    }

    for (const order of paidOrders) {
      const key = order.created_at.toISOString().split("T")[0];
      if (revenueByDate.has(key)) {
        revenueByDate.set(key, revenueByDate.get(key) + order.total_amount);
      }
    }

    const chartLabels = Array.from(revenueByDate.keys()).map((dateStr) =>
      new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    );
    const dailyRevenue = Array.from(revenueByDate.values());

    const productIds = topProducts.map((item) => item.product_id);
    const products = await prisma.product.findMany({
      where: { product_id: { in: productIds } },
      select: { product_id: true, product_name: true, product_size: true },
    });

    const topSellingProducts = topProducts.map((item) => {
      const product = products.find((p) => p.product_id === item.product_id);
      return {
        product_id: item.product_id,
        name: product?.product_name,
        size: product?.product_size?.size_name,
        totalSold: item._sum.quantity,
        totalRevenue: item._sum.total_amount,
      };
    });

    const unsoldProducts = unsoldProduct.map((product) => ({
      product_id: product.product_id,
      name: product.product_name,
      size: product.product_size?.size_name,
    }));

    res.json({
      totalEarnings: totalEarningsToday._sum.total_amount || 0,
      totalOrders: totalOrdersToday,
      lowStockItems: lowStockCount,
      dailyRevenue,
      chartLabels,
      topSellingProducts,
      unsoldProducts,
      customerBreakdown: {
        new: newCustomers,
        repeating: repeatingCustomers,
      },
    });
  } catch (error) {
    console.error("Failed to fetch order statistics: ", error);
  }
};
