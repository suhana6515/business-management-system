import express from "express";
import {
  getProduct,
  getProductByName,
  addProduct,
  deleteProduct,
  updateProduct,
} from "../controller/productController.js";
import getProductSize from "../controller/productSizeController.js";
import upload from "../middleware/upload.js";
import authenticate from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/products", getProduct);
router.get("/productName/:product_name", getProductByName);
router.get("/productSize", getProductSize);
router.post("/addProduct", authenticate, upload.single("image"), addProduct);
router.delete("/deleteProduct/:id", authenticate, deleteProduct);
router.put(
  "/updateProduct/:id",
  authenticate,
  upload.single("image"),
  updateProduct,
);

export default router;
