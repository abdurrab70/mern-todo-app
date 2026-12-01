import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import * as c from "../controllers/admin.js";

const router = Router();
const adminLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many admin requests. Please try again shortly." }
});
router.use(requireAuth, requireAdmin, adminLimiter);
router.get("/me", c.me);
router.get("/overview", c.overview);
router.get("/users", c.users);
router.get("/users/:id", c.userDetails);
router.delete("/users/:id", c.permanentlyDeleteUser);
router.patch("/users/:id/status", c.updateUserStatus);
router.get("/todos", c.todos);
router.get("/deleted-todos", c.deletedTodos);
router.get("/reports", c.reports);
router.patch("/reports/:id", c.updateReport);
router.delete("/todos/:id", c.deleteTodo);
export default router;
