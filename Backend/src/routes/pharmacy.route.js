import { Router } from "express";
import { getAllPharmacies, getPharmacy, updatePharmacy } from "../controllers/pharmacy.controller.js";
import { verifyToken, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(verifyToken, authorizeRoles("admin", "distributor"), getAllPharmacies);
router.route("/:id").get(verifyToken, authorizeRoles("admin", "distributor"), getPharmacy);
router.route("/:id").put(verifyToken, authorizeRoles("admin", "pharmacy"), updatePharmacy);

export default router;