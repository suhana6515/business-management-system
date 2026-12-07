import express from "express";
import { getProduct, addProduct } from "../controller/productController.js";
import getProductSize from "../controller/productSizeController.js";
import upload from "../middleware/upload.js";
import authenticate from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/products", getProduct);
router.get("/productSize", getProductSize);
router.post("/addProduct", authenticate, upload.single("image"), addProduct);

export default router;
