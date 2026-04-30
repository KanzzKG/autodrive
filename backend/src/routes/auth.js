const express = require("express");
const bcrypt = require("bcryptjs");
const { z } = require("zod");

const { prisma } = require("../prisma.js");
const { signToken } = require("../auth.js");

const authRouter = express.Router();

const RegisterSchema = z.object({
  email: z.string().email().min(3).max(200),
  password: z.string().min(6).max(200),
});

authRouter.post("/register", async (req, res, next) => {
  try {
    const { email, password } = RegisterSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      const err = new Error("Email already exists");
      err.status = 409;
      throw err;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash, role: "USER" },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    res.status(201).json({ user });
  } catch (e) {
    next(e);
  }
});

const LoginSchema = z.object({
  email: z.string().email().min(3).max(200),
  password: z.string().min(1).max(200),
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = LoginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const err = new Error("Invalid credentials");
      err.status = 401;
      throw err;
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      const err = new Error("Invalid credentials");
      err.status = 401;
      throw err;
    }
    const token = signToken({ sub: user.id, role: user.role, email: user.email });
    res.json({ token });
  } catch (e) {
    next(e);
  }
});

module.exports = { authRouter };

