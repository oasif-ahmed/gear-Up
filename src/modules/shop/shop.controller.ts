import { Request, Response } from "express";
import httpstatus from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { shopService } from "./shop.service.js";
import { AppError } from "../../utils/AppError.js";

const getAllShops = catchAsync(async (_req: Request, res: Response) => {
  const shops = await shopService.getAllShops();
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Shops retrieved successfully!",
    data: { shops },
  });
});

const getShopBySlug = catchAsync(async (req: Request, res: Response) => {
  const slug = req.params.slug as string;
  const shop = await shopService.getShopBySlug(slug);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Shop retrieved successfully!",
    data: { shop },
  });
});

const getShopGearBySlug = catchAsync(async (req: Request, res: Response) => {
  const slug = req.params.slug as string;
  const result = await shopService.getShopGearBySlug(slug);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Shop gear retrieved successfully!",
    data: result,
  });
});

const getMyShop = catchAsync(async (req: Request, res: Response) => {
  const providerId = req.user?.id;
  if (!providerId) throw new AppError("Unauthorized! Provider id missing.", 401);
  const shop = await shopService.getMyShop(providerId);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Shop retrieved successfully!",
    data: { shop },
  });
});

const getActiveShop = catchAsync(async (_req: Request, res: Response) => {
  const shop = await shopService.getActiveShop();
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Active shop retrieved successfully!",
    data: { shop },
  });
});

const getActiveShopGear = catchAsync(async (_req: Request, res: Response) => {
  const shop = await shopService.getActiveShop();
  if (!shop) {
    return sendResponse(res, {
      success: true,
      statusCode: httpstatus.OK,
      message: "No active shop configured.",
      data: { shop: null, gearItems: [] },
    });
  }
  const { gearItems } = await shopService.getShopGearBySlug(shop.slug);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Active shop gear retrieved successfully!",
    data: { shop, gearItems },
  });
});

const upsertMyShop = catchAsync(async (req: Request, res: Response) => {
  const providerId = req.user?.id;
  if (!providerId) throw new AppError("Unauthorized! Provider id missing.", 401);
  const shop = await shopService.upsertShopForProvider(providerId, req.body || {});
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Shop saved successfully!",
    data: { shop },
  });
});

const adminUpsertShop = catchAsync(async (req: Request, res: Response) => {
  const providerId = req.params.providerId as string;
  if (!providerId) throw new AppError("Provider id is required!", 400);
  const shop = await shopService.upsertShopForProvider(providerId, req.body || {});
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Provider shop saved successfully!",
    data: { shop },
  });
});

export const shopController = {
  getAllShops,
  getShopBySlug,
  getShopGearBySlug,
  getActiveShop,
  getActiveShopGear,
  getMyShop,
  upsertMyShop,
  adminUpsertShop,
};
