import { HttpStatus, uploadErrorMessages, uploadFields } from "@/constants";
import { uploadImageToCloudinary } from "@/utils";
import type { Request } from "express";
import multer from "multer";
import { AppError } from "./errorHandler.middliware";

export const uploadPropertyImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new AppError(uploadErrorMessages.ONLY_IMAGE_FILES_ALLOWED, HttpStatus.BAD_REQUEST));
    }
    cb(null, true);
  },
}).array(uploadFields.PROPERTY_IMAGES, 6);

export const uploadedFiles = (req: Request): Express.Multer.File[] =>
  (req.files as Express.Multer.File[] | undefined) ?? [];

/**
 * Sniffs the file signature (magic bytes) so a PDF/DOCX renamed to `.png`
 * — or sent with a spoofed `image/*` mimetype — is still rejected.
 * Supported: JPEG, PNG, GIF, WebP, BMP, AVIF/HEIC (not SVG, which is
 * text/XML and can carry scripts).
 */
export const isImageBuffer = (buffer: Buffer): boolean => {
  if (!buffer || buffer.length < 3) return false;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) return true;
  // GIF: "GIF8" + "7a"|"9a"
  if (
    buffer.length >= 6 &&
    buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) && buffer[5] === 0x61
  ) return true;
  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) return true;
  // BMP: "BM"
  if (buffer[0] === 0x42 && buffer[1] === 0x4d) return true;
  // AVIF/HEIC: .... "ftyp" + brand ("avif" | "mif1" | "heic" | ...)
  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    return ["avif", "avis", "mif1", "msf1", "heic", "heix", "heif"].includes(buffer.toString("ascii", 8, 12));
  }

  return false;
};

/** Declared mimetype must be an image AND the bytes must actually be one. */
export const isImageFile = (file: Express.Multer.File): boolean =>
  file.mimetype.startsWith("image/") && isImageBuffer(file.buffer);

export const assertImageFiles = (files: Express.Multer.File[]): void => {
  if (files.some((file) => !isImageFile(file))) {
    throw new AppError(uploadErrorMessages.ONLY_IMAGE_FILES_ALLOWED, HttpStatus.BAD_REQUEST);
  }
};

export const extractParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v ?? "");

export const uploadedImages = async (req: Request) => {
  const uploaded = await Promise.all(uploadedFiles(req).map((f) => uploadImageToCloudinary(f)));
  return uploaded.map((img, i) => ({ ...img, sortOrder: i }));
};
