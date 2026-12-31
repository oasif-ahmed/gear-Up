import { Router } from "express";
import { shopController } from "./shop.controller.js";
import { auth } from "../../middleware/auth.js";
import { Role } from "../../../generated/prisma/enums.js";

const router = Router();

// public
router.get("/shops/active", shopController.getActiveShop);
router.get("/shops/active/gear", shopController.getActiveShopGear);
router.get("/shops", shopController.getAllShops);
router.get("/shops/:slug", shopController.getShopBySlug);
router.get("/shops/:slug/gear", shopController.getShopGearBySlug);

// provider (own shop)
router.get("/provider/shop", auth(Role.PROVIDER), shopController.getMyShop);
router.put("/provider/shop", auth(Role.PROVIDER), shopController.upsertMyShop);

// admin manages a provider's shop/branding
router.put("/admin/providers/:providerId/shop", auth(Role.ADMIN), shopController.adminUpsertShop);

export const shopRoute = router;
