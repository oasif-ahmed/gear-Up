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

const getMyShop = catchAsync(async (req: Request, res: Response) => {
  const providerId = req.user?.id;
  if (!providerId) throw new AppError("Unauthorized! Provider id missing.", 401);
  const shop = await shopService.getShopByProviderId(providerId);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Shop retrieved successfully!",
    data: { shop },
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

const adminGetShop = catchAsync(async (req: Request, res: Response) => {
  const providerId = req.params.providerId as string;
  if (!providerId) throw new AppError("Provider id is required!", 400);
  const shop = await shopService.getShopByProviderId(providerId);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Provider shop retrieved successfully!",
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
  getMyShop,
  upsertMyShop,
  adminGetShop,
  adminUpsertShop,
};
