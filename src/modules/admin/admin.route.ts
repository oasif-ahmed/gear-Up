import { Router } from "express";
import { adminController } from "./admin.controller.js";
import { auth } from "../../middleware/auth.js";
import { Role } from "../../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";

const router = Router();

router.get("/users", auth(Role.ADMIN), adminController.getAllUsers);

router.patch("/users/:id", auth(Role.ADMIN), adminController.updateUserStatus);

router.get("/gear", auth(Role.ADMIN), adminController.getAllGear);

router.get("/rentals", auth(Role.ADMIN), adminController.getAllRentalOrders);

router.get("/provider-settings/:providerId", async (req, res) => {
  try {
    const record = await prisma.providerSettings.findUnique({
      where: { providerId: req.params.providerId },
    });
    res.json({ success: true, data: record?.settings ?? null });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch provider settings" });
  }
});

router.post("/provider-settings", auth(Role.ADMIN), async (req, res) => {
  try {
    const { providerId, settings } = req.body;
    if (!providerId || !settings) {
      res.status(400).json({ success: false, message: "providerId and settings are required" });
      return;
    }
    const record = await prisma.providerSettings.upsert({
      where: { providerId },
      update: { settings },
      create: { providerId, settings },
    });
    res.json({ success: true, data: record.settings });
  } catch (error) {
    console.error("Failed to save provider settings:", error);
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to save provider settings",
    });
  }
});

router.get("/customer-provider-settings/:customerId", async (req, res) => {
  try {
    const latestOrder = await prisma.rentalOrder.findFirst({
      where: { customerId: req.params.customerId },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            gearItem: {
              include: {
                provider: { select: { email: true } },
              },
            },
          },
        },
      },
    });

    const providerEmail = latestOrder?.items?.[0]?.gearItem?.provider?.email;
    const record = providerEmail
      ? await prisma.providerSettings.findUnique({ where: { providerId: providerEmail } })
      : await prisma.providerSettings.findUnique({ where: { providerId: "global" } });

    res.json({ success: true, data: record?.settings ?? null });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch customer provider settings" });
  }
});

export const adminRoute = router;
