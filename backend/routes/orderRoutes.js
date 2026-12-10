import express from "express";
import {
  createOrder,
  getOrder,
  updateOrder,
} from "../controller/orderController.js";
import { getStatistics } from "../controller/statisticController.js";

const router = express.Router();

router.post("/createOrder", createOrder);
router.get("/getOrder", getOrder);
router.put("/updateOrder/:id", updateOrder);

router.get("/getStatistics", getStatistics);

export default router;
