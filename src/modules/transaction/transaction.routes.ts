import { Router } from "express";
import {
  authenticate,
  checkAdmin,
  checkAgent,
  checkUser,


} from "../../middlewares/auth.middleware";
import {
  getAgentCommissionsController,
  getAllTransactionsController,
  getMyTransactionsController,
  getTransactionStatsController,
} from "./transaction.controller";

const router = Router();

// User routes
router.get("/my", authenticate, checkUser, getMyTransactionsController);

// Agent routes
router.get(
  "/commissions",
  authenticate,
  checkAgent,
  getAgentCommissionsController
);

// Admin routes
router.get("/all", authenticate, checkAdmin, getAllTransactionsController);
router.get("/stats", authenticate, checkAdmin, getTransactionStatsController);

export default router;
