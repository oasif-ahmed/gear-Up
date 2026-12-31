import { Router } from "express";
import { platformSettingsController } from "./platformSettings.controller.js";
import { auth } from "../../middleware/auth.js";
import { Role } from "../../../generated/prisma/enums.js";

const router = Router();

router.get("/platform-settings", platformSettingsController.getPlatformSettings);
router.put("/platform-settings", auth(Role.ADMIN), platformSettingsController.savePlatformSettings);

export const platformSettingsRoute = router;
