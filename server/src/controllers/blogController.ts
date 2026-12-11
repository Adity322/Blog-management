import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../config/db";
import cloudinary from "../config/cloudinary";
import { cleanHtml, textLength } from "../utils/sanitize";

const uploadToCloudinary = (buffer: Buffer): Promise<string> =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "blog-app" }, (err, result) => {
        if (err || !result) return reject(err);
        resolve(result.secure_url);
      })
      .end(buffer);
  });

// Extracts "blog-app/abc123" from a Cloudinary URL so we can delete the image
const publicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i);
  return match ? match[1] : null;
};

const removeImage = async (url: string) => {
  const id = publicIdFromUrl(url);
  if (id) await cloudinary.uploader.destroy(id).catch(() => {});
};

const validate = (body: any, imageRequired: boolean, hasFile: boolean) => {
  const errors: Record<string, string> = {};
  const title = (body.title ?? "").trim();
  const description = cleanHtml((body.description ?? "").trim());

  if (title.length < 3 || title.length > 255)
    errors.title = "Title must be 3 to 255 characters";
  if (textLength(description) < 10)
    errors.description = "Description must be at least 10 characters";
  if (imageRequired && !hasFile) errors.image = "Image is required";

  return { errors, title, description };
};

export const getBlogs = async (_req: Request, res: Response) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, u.name AS author_name
     FROM blogs b JOIN users u ON u.id = b.user_id
     ORDER BY b.publish_date DESC, b.id DESC`
  );
  res.json(rows);
};

export const getMyBlogs = async (req: Request, res: Response) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, u.name AS author_name
     FROM blogs b JOIN users u ON u.id = b.user_id
     WHERE b.user_id = ?
     ORDER BY b.publish_date DESC, b.id DESC`,
    [req.user!.id]
  );
  res.json(rows);
};

export const getBlog = async (req: Request, res: Response) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, u.name AS author_name
     FROM blogs b JOIN users u ON u.id = b.user_id
     WHERE b.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Blog not found" });
  res.json(rows[0]);
};

export const createBlog = async (req: Request, res: Response) => {
  const { errors, title, description } = validate(req.body, false, !!req.file);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const imageUrl = req.file ? await uploadToCloudinary(req.file.buffer) : null;
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO blogs (user_id, title, description, image, publish_date) VALUES (?, ?, ?, ?, CURDATE())",
    [req.user!.id, title, description, imageUrl]
  );
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, u.name AS author_name
     FROM blogs b JOIN users u ON u.id = b.user_id
     WHERE b.id = ?`,
    [result.insertId]
  );
  res.status(201).json(rows[0]);
};

export const updateBlog = async (req: Request, res: Response) => {
  const [existing] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM blogs WHERE id = ?",
    [req.params.id]
  );
  if (existing.length === 0) return res.status(404).json({ message: "Blog not found" });
  if (existing[0].user_id !== req.user!.id)
    return res.status(403).json({ message: "You can only edit your own posts" });

  const { errors, title, description } = validate(req.body, false, !!req.file);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const oldImage: string | null = existing[0].image;
  let imageUrl: string | null = oldImage;
  if (req.file) imageUrl = await uploadToCloudinary(req.file.buffer);
  else if (req.body.remove_image === "true") imageUrl = null;

  await pool.query(
    "UPDATE blogs SET title = ?, description = ?, image = ? WHERE id = ?",
    [title, description, imageUrl, req.params.id]
  );
  if (oldImage && oldImage !== imageUrl) await removeImage(oldImage);
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, u.name AS author_name
     FROM blogs b JOIN users u ON u.id = b.user_id
     WHERE b.id = ?`,
    [req.params.id]
  );
  res.json(rows[0]);
};

export const deleteBlog = async (req: Request, res: Response) => {
  const [existing] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM blogs WHERE id = ?",
    [req.params.id]
  );
  if (existing.length === 0) return res.status(404).json({ message: "Blog not found" });
  if (existing[0].user_id !== req.user!.id)
    return res.status(403).json({ message: "You can only delete your own posts" });

  await pool.query("DELETE FROM blogs WHERE id = ?", [req.params.id]);
  if (existing[0].image) await removeImage(existing[0].image);
  res.json({ message: "Blog deleted" });
};