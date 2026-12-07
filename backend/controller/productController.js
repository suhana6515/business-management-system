import prisma from "../prisma/lib/prisma.js";

export const getProduct = async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true, product_size: true },
    });
    res.status(200).json(products);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const addProduct = async (req, res) => {
  try {
    const { product_name, product_size_id } = req.body;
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
      },
      include: {
        product_size: true,
        category: true,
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
