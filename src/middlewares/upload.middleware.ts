import { uploadErrorMessages, uploadFields } from "@/constants";
import { uploadImageToCloudinary } from "@/utils";
import type { Request } from "express";
import multer from "multer";

export const uploadPropertyImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error(uploadErrorMessages.ONLY_IMAGE_FILES_ALLOWED));
    cb(null, true);
  },
}).array(uploadFields.PROPERTY_IMAGES, 6);

export const extractParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v ?? "");

export const uploadedImages = async (req: Request) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  const uploaded = await Promise.all(files.map((f) => uploadImageToCloudinary(f)));
  return uploaded.map((img, i) => ({ ...img, sortOrder: i }));
};