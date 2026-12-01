import { Router, raw } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import * as controller from "../controllers/developerInfo.js";

const router = Router();
router.get("/", controller.getPublic);
router.get("/admin", requireAuth, requireAdmin, controller.getAdmin);
router.post("/image/admin", requireAuth, requireAdmin, raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "650kb" }), controller.uploadImage);
router.put("/admin", requireAuth, requireAdmin, controller.update);
export default router;
