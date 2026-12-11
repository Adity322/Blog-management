import { Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db";

const COOKIE_NAME = "token";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

const signToken = (user: { id: number; name: string }) =>
  jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export const register = async (req: Request, res: Response) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 100) errors.name = "Name must be 2 to 100 characters";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255)
    errors.email = "Enter a valid email address";
  if (password.length < 8 || password.length > 72)
    errors.password = "Password must be 8 to 72 characters";
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hash]
    );
    const user = { id: result.insertId, name, email };
    res.cookie(COOKIE_NAME, signToken(user), cookieOptions);
    res.status(201).json(user);
  } catch (err: any) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ errors: { email: "This email is already registered" } });
    throw err;
  }
};

export const login = async (req: Request, res: Response) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email]
  );
  const row = rows[0];
  const ok = row && (await bcrypt.compare(password, row.password_hash));
  if (!ok) return res.status(401).json({ message: "Invalid email or password" });

  const user = { id: row.id, name: row.name, email: row.email };
  res.cookie(COOKIE_NAME, signToken(user), cookieOptions);
  res.json(user);
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.json({ message: "Logged out" });
};

export const me = async (req: Request, res: Response) => {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email FROM users WHERE id = ?",
    [req.user!.id]
  );
  if (rows.length === 0) {
    res.clearCookie(COOKIE_NAME, cookieOptions);
    return res.status(401).json({ message: "Account not found" });
  }
  res.json(rows[0]);
};