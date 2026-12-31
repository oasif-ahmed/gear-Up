import { Prisma } from "../../../generated/prisma/client.js";
import { Role } from "../../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/AppError.js";

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

const ensureUniqueSlug = async (base: string, excludeProviderId?: string) => {
  const clean = toSlug(base) || "shop";
  let slug = clean;
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const found = await prisma.providerShop.findUnique({
      where: { slug },
      select: { providerId: true },
    });
    if (!found || found.providerId === excludeProviderId) return slug;
    slug = `${clean}-${n++}`;
  }
};

const getAllShops = async () => {
  return prisma.providerShop.findMany({
    select: {
      id: true,
      providerId: true,
      slug: true,
      name: true,
      settings: true,
      isActive: true,
      createdAt: true,
      provider: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

const getShopByProviderId = async (providerId: string) => {
  return prisma.providerShop.findUnique({
    where: { providerId },
  });
};

const upsertShopForProvider = async (
  providerId: string,
  payload: { name?: string; slug?: string; settings?: unknown },
) => {
  const provider = await prisma.user.findUnique({
    where: { id: providerId },
    select: { id: true, role: true, name: true, email: true },
  });

  if (!provider) throw new AppError("Provider not found!", 404);
  if (provider.role !== Role.PROVIDER) throw new AppError("User is not a provider!", 400);

  const existing = await prisma.providerShop.findUnique({ where: { providerId } });

  const requestedName = typeof payload.name === "string" ? payload.name.trim() : "";
  const requestedSlug = typeof payload.slug === "string" ? payload.slug.trim() : "";

  const name =
    requestedName ||
    existing?.name ||
    provider.name?.trim() ||
    "My Rental Shop";

  const slug = await ensureUniqueSlug(
    requestedSlug || existing?.slug || name || provider.email.split("@")[0] || "shop",
    providerId,
  );

  const settings = (payload.settings ?? existing?.settings ?? {}) as Prisma.InputJsonValue;

  return prisma.providerShop.upsert({
    where: { providerId },
    create: { providerId, name, slug, settings },
    update: { name, slug, settings },
  });
};

export const shopService = {
  getAllShops,
  getShopByProviderId,
  upsertShopForProvider,
  toSlug,
};
