import { Router } from "express";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { getAllDistributors, getDistributor, updateDistributor } from "../controllers/distributor.controller.js";

const router = Router();

router.route("/").get(verifyToken, authorizeRoles("admin", "pharmacy", "distributor"), getAllDistributors);
router.route("/:id").get(verifyToken, authorizeRoles("admin", "distributor"), getDistributor);
router.route("/:id").put(verifyToken, authorizeRoles("admin", "distributor"), updateDistributor);

export default router;