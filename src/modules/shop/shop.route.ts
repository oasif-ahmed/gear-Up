import { Router } from "express";
import { shopController } from "./shop.controller.js";
import { auth } from "../../middleware/auth.js";
import { Role } from "../../../generated/prisma/enums.js";

const router = Router();

// provider manages own shop presence
router.get("/provider/shop", auth(Role.PROVIDER), shopController.getMyShop);
router.put("/provider/shop", auth(Role.PROVIDER), shopController.upsertMyShop);

// admin manages a specific provider's site name/homepage settings
router.get("/admin/shops", auth(Role.ADMIN), shopController.getAllShops);
router.get("/admin/providers/:providerId/shop", auth(Role.ADMIN), shopController.adminGetShop);
router.put("/admin/providers/:providerId/shop", auth(Role.ADMIN), shopController.adminUpsertShop);

export const shopRoute = router;
