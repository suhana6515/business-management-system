import prisma from "../prisma/lib/prisma.js";

function formatOrderCode(id) {
  return `#ORD${String(id).padStart(3, "0")}`;
}

export const createOrder = async (req, res) => {
  try {
    const { product_id, customer_name, customer_number, quantity } = req.body;

    if (
      !product_id ||
      !customer_name ||
      !customer_number ||
      Number(quantity) <= 0
    ) {
      return res
        .status(400)
        .json({ message: "Please provide all the require fields." });
    }

    const product = await prisma.product.findUnique({
      where: { product_id: Number(product_id) },
      include: { product_size: true },
    });

    if (!product) {
      return res.status(400).json({ message: "The product does not exist" });
    }

    const lastOrder = await prisma.order.findFirst({
      orderBy: { order_id: "desc" },
      select: { order_id: true },
    });

    const nextId = (lastOrder?.order_id ?? 0) + 1;
    const order_code = formatOrderCode(nextId);
    const total_amount = product.product_size.size_price * Number(quantity);

    const newOrder = await prisma.order.create({
      data: {
        order_code: order_code,
        product_id: Number(product_id),
        customer_name: customer_name,
        customer_number: customer_number,
        quantity: Number(quantity),
        total_amount: total_amount,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Order Created Successfully",
      order: newOrder,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await prisma.order.findMany({
      include: { product: true },
      orderBy: { created_at: "desc" },
    });
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Faile to fetch orders: ", error);
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
};
