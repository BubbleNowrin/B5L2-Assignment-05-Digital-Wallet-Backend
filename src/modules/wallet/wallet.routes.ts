import { Router } from "express";

import { authenticate, checkAdmin, checkAgent, checkUser } from "../../middlewares/auth.middleware";
import {
  addMoneyController,
  cashInController,
  cashOutController,
  getAllWalletsController,
  getWalletController,
  sendMoneyController,
  toggleWalletBlockController,
  withdrawMoneyController,
} from "./wallet.controller";
const router = Router();

// User routes
router.get("/me", authenticate, checkUser, getWalletController);
router.post("/add-money", authenticate, checkUser, addMoneyController);
router.post("/withdraw", authenticate, checkUser, withdrawMoneyController);
router.post("/send-money", authenticate, checkUser, sendMoneyController);

// Agent routes
router.post("/cash-in", authenticate, checkAgent, cashInController);
router.post("/cash-out", authenticate, checkAgent, cashOutController);

// Admin routes
router.get("/all", authenticate, checkAdmin, getAllWalletsController);
router.patch(
  "/toggle-block",
  authenticate,
  checkAdmin,
  toggleWalletBlockController
);

export default router;
