import express from "express";
import {
  createOrder,
  getOrder,
  updateOrder,
} from "../controller/orderController.js";
import { getStatistics } from "../controller/statisticController.js";
import authenticate from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/createOrder", authenticate, createOrder);
router.get("/getOrder", authenticate, getOrder);
router.put("/updateOrder/:id", authenticate, updateOrder);

router.get("/getStatistics", getStatistics);

export default router;
