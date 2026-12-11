import { Router } from "express";
import { upload } from "../middleware/upload";
import {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController";

const router = Router();

router.get("/", getBlogs);
router.get("/:id", getBlog);
router.post("/", upload.single("image"), createBlog);
router.put("/:id", upload.single("image"), updateBlog);
router.delete("/:id", deleteBlog);

export default router;