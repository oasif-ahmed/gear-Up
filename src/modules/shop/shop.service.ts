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
    where: { isActive: true },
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

const getShopBySlug = async (slug: string) => {
  const shop = await prisma.providerShop.findUnique({
    where: { slug },
    include: {
      provider: {
        select: { id: true, name: true, email: true, role: true, activeStatus: true },
      },
    },
  });

  if (!shop || !shop.isActive) {
    throw new AppError("Shop not found!", 404);
  }

  return shop;
};

const getMyShop = async (providerId: string) => {
  const shop = await prisma.providerShop.findUnique({
    where: { providerId },
  });

  if (!shop) {
    throw new AppError("Shop not found for this provider!", 404);
  }

  return shop;
};

const getActiveShop = async () => {
  // Prefer explicitly active shop; fall back to most recently updated shop so
  // admin-saved settings still apply even if isActive wasn't set on older rows.
  const active = await prisma.providerShop.findFirst({
    where: { isActive: true },
    include: {
      provider: {
        select: { id: true, name: true, email: true, role: true, activeStatus: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
  if (active) return active;

  return prisma.providerShop.findFirst({
    include: {
      provider: {
        select: { id: true, name: true, email: true, role: true, activeStatus: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
};

const upsertShopForProvider = async (
  providerId: string,
  payload: { name?: string; slug?: string; settings?: unknown; isActive?: boolean },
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

  const makeActive = payload.isActive ?? true;

  const shop = await prisma.$transaction(async (tx) => {
    if (makeActive) {
      await tx.providerShop.updateMany({
        where: { providerId: { not: providerId }, isActive: true },
        data: { isActive: false },
      });
    }

    return tx.providerShop.upsert({
      where: { providerId },
      create: {
        providerId,
        name,
        slug,
        settings: (payload.settings ?? existing?.settings ?? {}) as Prisma.InputJsonValue,
        isActive: makeActive,
      },
      update: {
        name,
        slug,
        settings: (payload.settings ?? existing?.settings ?? {}) as Prisma.InputJsonValue,
        isActive: makeActive,
      },
    });
  });

  return shop;
};

const getShopGearBySlug = async (slug: string) => {
  const shop = await getShopBySlug(slug);

  const gearItems = await prisma.gearItem.findMany({
    where: { providerId: shop.providerId },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return { shop, gearItems };
};

export const shopService = {
  getAllShops,
  getShopBySlug,
  getMyShop,
  getActiveShop,
  upsertShopForProvider,
  getShopGearBySlug,
  toSlug,
};
