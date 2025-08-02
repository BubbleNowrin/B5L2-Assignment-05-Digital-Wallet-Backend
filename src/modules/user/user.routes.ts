import { Router } from "express";
import { authenticate, checkAdmin } from "../../middlewares/auth.middleware";
import {
  getAllAgentsController,
  getAllUsersController,
  getUserStatsController,
  toggleAgentApprovalController,
  toggleUserStatusController,
} from "./user.controller";

const router = Router();

// Admin routes
router.get("/all", authenticate, checkAdmin, getAllUsersController);
router.get("/agents", authenticate, checkAdmin, getAllAgentsController);
router.patch(
  "/toggle-agent-approval",
  authenticate,
  checkAdmin,
  toggleAgentApprovalController
);
router.patch(
  "/toggle-user-status",
  authenticate,
  checkAdmin,
  toggleUserStatusController
);
router.get("/stats", authenticate, checkAdmin, getUserStatsController);

export default router;
