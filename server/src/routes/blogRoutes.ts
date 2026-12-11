import { Router } from "express";
import { upload } from "../middleware/upload";
import { requireAuth } from "../middleware/auth";
import {
  getBlogs,
  getMyBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController";

const router = Router();

router.get("/", getBlogs);
router.get("/mine", requireAuth, getMyBlogs);
router.get("/:id", getBlog);
router.post("/", requireAuth, upload.single("image"), createBlog);
router.put("/:id", requireAuth, upload.single("image"), updateBlog);
router.delete("/:id", requireAuth, deleteBlog);

export default router;