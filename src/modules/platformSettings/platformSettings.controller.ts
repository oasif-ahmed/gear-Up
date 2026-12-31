import { Request, Response } from "express";
import httpstatus from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { platformSettingsService } from "./platformSettings.service.js";

const getPlatformSettings = catchAsync(async (_req: Request, res: Response) => {
  const settings = await platformSettingsService.getPlatformSettings();
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Platform settings retrieved successfully!",
    data: { settings },
  });
});

const savePlatformSettings = catchAsync(async (req: Request, res: Response) => {
  const record = await platformSettingsService.savePlatformSettings(req.body?.settings);
  sendResponse(res, {
    success: true,
    statusCode: httpstatus.OK,
    message: "Platform settings saved successfully!",
    data: { settings: record.settings },
  });
});

export const platformSettingsController = {
  getPlatformSettings,
  savePlatformSettings,
};
