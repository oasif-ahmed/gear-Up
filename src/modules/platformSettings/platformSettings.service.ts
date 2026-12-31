import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";

const GLOBAL_SETTINGS_ID = "global";

const getPlatformSettings = async () => {
  const record = await prisma.platformSettings.findUnique({
    where: { id: GLOBAL_SETTINGS_ID },
  });
  return record?.settings ?? null;
};

const savePlatformSettings = async (settings: unknown) => {
  return prisma.platformSettings.upsert({
    where: { id: GLOBAL_SETTINGS_ID },
    create: {
      id: GLOBAL_SETTINGS_ID,
      settings: settings as Prisma.InputJsonValue,
    },
    update: {
      settings: settings as Prisma.InputJsonValue,
    },
  });
};

export const platformSettingsService = {
  getPlatformSettings,
  savePlatformSettings,
};
