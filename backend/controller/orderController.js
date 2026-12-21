import prisma from "../prisma/lib/prisma.js";

function formatOrderCode(id) {
  return `#ORD${String(id).padStart(3, "0")}`;
}

function getNepaliNow() {
  return new Date(Date.now() + 345 * 60 * 1000);
}

export const createOrder = async (req, res) => {
  try {
    const {
      product_id,
      customer_name,
      customer_number,
      quantity,
      product_size_id,
    } = req.body;

    const orderQuantity = Number(quantity);
    const productId = Number(product_id);
    const sizeId = Number(product_size_id);

    if (
      !productId ||
      !customer_name ||
      !customer_number ||
      !Number.isInteger(orderQuantity) ||
      orderQuantity <= 0 ||
      !sizeId
    ) {
      return res.status(400).json({
        message: "Please provide all the required fields.",
      });
    }

    const newOrder = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { product_id: productId },
      });

      if (!product) {
        throw new Error("The product does not exist.");
      }

      const size = await tx.product_Size.findUnique({
        where: { product_size_id: sizeId },
      });

      if (!size) {
        throw new Error("Product size not found.");
      }

      const stockUpdate = await tx.product_Quantity.updateMany({
        where: {
          product_id: productId,
          quantity: {
            gte: orderQuantity,
          },
        },
        data: {
          quantity: {
            decrement: orderQuantity,
          },
        },
      });

      if (stockUpdate.count === 0) {
        throw new Error("Insufficient product quantity available.");
      }

      const lastOrder = await tx.order.findFirst({
        orderBy: { order_id: "desc" },
        select: { order_id: true },
      });

      const nextId = (lastOrder?.order_id ?? 0) + 1;
      const order_code = formatOrderCode(nextId);

      const total_amount = size.size_price * orderQuantity;

      const order = await tx.order.create({
        data: {
          order_code,
          product_id: productId,
          customer_name,
          customer_number,
          quantity: orderQuantity,
          total_amount,
          product_size_id: sizeId,
          created_at: getNepaliNow(),
          updated_at: getNepaliNow(),
        },
      });

      return order;
    });

    return res.status(200).json({
      success: true,
      message: "Order Created Successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getOrder = async (req, res) => {
  try {
    const order = await prisma.order.findMany({
      include: { product: true, product_size: true },
      orderBy: { created_at: "desc" },
    });
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Failed to fetch orders: ", error);
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { product_name, product_size_id, quantity, order_status } = req.body;
    const sizeId = Number(product_size_id);
    const newQuantity = Number(quantity);

    if (!Number.isInteger(newQuantity) || newQuantity <= 0) {
      return res.status(400).json({ message: "Invalid quantity." });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findUnique({
        where: { order_id: orderId },
      });

      if (!existingOrder) {
        return res.status(400).json({ message: "Order not found" });
      }

      const targetProduct = await tx.product.findUnique({
        where: {
          product_name_product_size_id: {
            product_name,
            product_size_id: sizeId,
          },
        },
      });

      if (!targetProduct) {
        throw new Error("Product and size combination not found.");
      }

      const size = await prisma.product_Size.findUnique({
        where: {
          product_size_id: sizeId,
        },
      });

      if (!size) {
        return res.status(404).json({
          message: "Product size not found",
        });
      }

      const status = order_status ?? existingOrder.order_status;
      const oldOrderStock = existingOrder.order_status !== "Cancelled";
      const newOrderStock = status !== "Cancelled";

      if (oldOrderStock) {
        await tx.product_Quantity.updateMany({
          where: {
            product_id: existingOrder.product_id,
          },
          data: { quantity: { increment: existingOrder.quantity } },
        });
      }
      if (newOrderStock) {
        await tx.product_Quantity.updateMany({
          where: {
            product_id: targetProduct.product_id,
            quantity: { gte: newQuantity },
          },
          data: { quantity: { decrement: newQuantity } },
        });
      }

      return tx.order.update({
        where: { order_id: orderId },
        data: {
          product_id: targetProduct.product_id,
          product_size_id: sizeId,
          quantity: newQuantity,
          total_amount: size.size_price * newQuantity,
          order_status: status,
        },
        include: { product: true, product_size: true },
      });
    });
    return res.status(200).json({
      success: true,
      message: "Order Updated Successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Failed to update the order: ", error);
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
