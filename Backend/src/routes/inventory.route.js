import { Router } from "express";
import { getInventory, getInventoryByMedicine, getLowStockInventory, updateThreshold } from "../controllers/inventory.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getInventory);
router.route("/low-stock").get(verifyToken, authorizeRoles("admin", "distributor"), getLowStockInventory);
router.route("/medicine/:medicineId").get(verifyToken, authorizeRoles("admin", "distributor", "pharmacy"), getInventoryByMedicine);
router.route("/:id/threshold").put(verifyToken, authorizeRoles("admin", "distributor"), updateThreshold);

export default router;