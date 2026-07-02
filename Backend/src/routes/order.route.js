import { Router } from "express";
import { placeOrder, getOrders, getOrder, approveOrder, rejectOrder, cancelOrder, updateOrderStatus } from "../controllers/order.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(verifyToken, authorizeRoles("pharmacy"), placeOrder);
router.route("/").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getOrders);
router.route("/:id").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getOrder);
router.route("/:id/approve").put(verifyToken, authorizeRoles("admin", "distributor"), approveOrder);
router.route("/:id/reject").put(verifyToken, authorizeRoles("admin", "distributor"), rejectOrder);
router.route("/:id/cancel").put(verifyToken, authorizeRoles("pharmacy"), cancelOrder);
router.route("/:id/status").put(verifyToken, authorizeRoles("admin", "distributor"), updateOrderStatus);

export default router;