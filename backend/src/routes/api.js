const express = require("express");
const { z } = require("zod");

const { prisma } = require("../prisma.js");
const { requireAuth, requireAdmin } = require("../auth.js");

const apiRouter = express.Router();

apiRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth.sub },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    res.json({ user });
  } catch (e) {
    next(e);
  }
});

apiRouter.get("/instructors", requireAuth, async (_req, res, next) => {
  try {
    const instructors = await prisma.instructor.findMany({
      where: { isActive: true },
      orderBy: [{ name: "asc" }],
      select: { id: true, name: true, priceKgs: true, isActive: true },
    });
    res.json({ instructors });
  } catch (e) {
    next(e);
  }
});

const InstructorCreateSchema = z.object({
  name: z.string().min(2).max(200),
  priceKgs: z.number().int().min(0).max(1000000),
  isActive: z.boolean().optional(),
});

apiRouter.post("/admin/instructors", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = InstructorCreateSchema.parse(req.body);
    const instructor = await prisma.instructor.create({
      data: {
        name: data.name,
        priceKgs: data.priceKgs,
        isActive: data.isActive ?? true,
      },
      select: { id: true, name: true, priceKgs: true, isActive: true },
    });
    res.status(201).json({ instructor });
  } catch (e) {
    next(e);
  }
});

apiRouter.patch("/admin/instructors/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const PatchSchema = InstructorCreateSchema.partial();
    const patch = PatchSchema.parse(req.body);
    const instructor = await prisma.instructor.update({
      where: { id: req.params.id },
      data: patch,
      select: { id: true, name: true, priceKgs: true, isActive: true },
    });
    res.json({ instructor });
  } catch (e) {
    next(e);
  }
});

apiRouter.delete("/admin/instructors/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await prisma.instructor.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

const BookingCreateSchema = z.object({
  instructorId: z.string().min(1),
  date: z.string().min(8), // YYYY-MM-DD
  timeSlot: z.string().min(4).max(20),
});

apiRouter.get("/bookings", requireAuth, async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.auth.sub, status: "ACTIVE" },
      orderBy: [{ date: "desc" }, { timeSlot: "asc" }],
      select: {
        id: true,
        date: true,
        timeSlot: true,
        instructor: { select: { id: true, name: true, priceKgs: true } },
      },
    });
    res.json({ bookings });
  } catch (e) {
    next(e);
  }
});

apiRouter.post("/bookings", requireAuth, async (req, res, next) => {
  try {
    const { instructorId, date, timeSlot } = BookingCreateSchema.parse(req.body);
    const d = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime())) {
      const err = new Error("Invalid date");
      err.status = 400;
      throw err;
    }
    const booking = await prisma.booking.create({
      data: {
        userId: req.auth.sub,
        instructorId,
        date: d,
        timeSlot,
      },
      select: {
        id: true,
        date: true,
        timeSlot: true,
        instructor: { select: { id: true, name: true, priceKgs: true } },
      },
    });
    res.status(201).json({ booking });
  } catch (e) {
    // Prisma unique constraint -> slot taken
    if (e?.code === "P2002") {
      const err = new Error("Time slot is already taken");
      err.status = 409;
      return next(err);
    }
    next(e);
  }
});

apiRouter.delete("/bookings/:id", requireAuth, async (req, res, next) => {
  try {
    await prisma.booking.updateMany({
      where: { id: req.params.id, userId: req.auth.sub },
      data: { status: "CANCELLED" },
    });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

module.exports = { apiRouter };

