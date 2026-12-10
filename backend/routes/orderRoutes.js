import express from "express";
import {
  createOrder,
  getOrder,
  updateOrder,
} from "../controller/orderController.js";

const router = express.Router();

router.post("/createOrder", createOrder);
router.get("/getOrder", getOrder);
router.put("/updateOrder/:id", updateOrder);

export default router;
