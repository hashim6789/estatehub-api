import { cloudinary } from "@/configs/index.js";
import { cloudinaryErrorMessages, cloudinaryFolders } from "@/constants/index.js";

export type UploadedImage = { url: string; publicId: string | null; sortOrder: number };

export function uploadImageToCloudinary(file: Express.Multer.File, folder = cloudinaryFolders.PROPERTY_IMAGES): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error(cloudinaryErrorMessages.IMAGE_UPLOAD_FAILED));
        resolve({ url: result.secure_url, publicId: result.public_id, sortOrder: 0 });
      }
    );
    stream.end(file.buffer);
  });
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}