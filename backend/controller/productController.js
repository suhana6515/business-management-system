import prisma from "../prisma/lib/prisma.js";

export const getProduct = async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true, product_size: true, product_quantity: true },
    });
    res.status(200).json(products);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const getProductByName = async (req, res) => {
  try {
    const { product_name } = req.params;
    const variant = await prisma.product.findMany({
      where: { product_name: product_name },
      include: { product_size: true, product_quantity: true },
    });
    res.status(200).json(variant);
  } catch (error) {
    console.error("Failed to fetch product by name: ", error);
    res.status(500).json({ error: "Failed to fetch product by name" });
  }
};

export const addProduct = async (req, res) => {
  try {
    const { product_name, product_size_id, top_picks } = req.body;
    if (!product_name || !product_size_id) {
      return res
        .status(400)
        .json({ message: "Please provide all the required fields" });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Please upload an image for the product" });
    }

    const image_url = `/uploads/${req.file.filename}`;

    const newProduct = await prisma.product.create({
      data: {
        product_name,
        image_url,
        category_id: 1,
        product_size_id: Number(product_size_id),
        top_picks: top_picks === "true",
      },
      include: {
        product_size: true,
        category: true,
        product_quantity: true,
      },
    });
    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      product: newProduct,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    await prisma.product.delete({
      where: { product_id: Number(req.params.id) },
    });
    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { product_name, product_size_id, top_picks, quantity } = req.body;
    const data = {
      product_name,
      product_size_id: Number(product_size_id),
      top_picks: top_picks === "true",
    };

    if (req.file) {
      data.image_url = `/uploads/${req.file.filename}`;
    }

    if (quantity !== undefined) {
      const parsedQuantity = Number(quantity);

      if (
        quantity === "" ||
        !Number.isInteger(parsedQuantity) ||
        parsedQuantity < 0
      ) {
        return res.status(400).json({ message: "Invalid quantity." });
      }

      data.product_quantity = {
        upsert: {
          create: { quantity: parsedQuantity },
          update: { quantity: parsedQuantity },
        },
      };
    }

    const updatedProduct = await prisma.product.update({
      where: { product_id: Number(req.params.id) },
      data,
      include: { product_quantity: true, product_size: true },
    });
    return res.status(200).json({
      success: true,
      message: "Product Updated Successfully",
      product: updatedProduct,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
