import streamifier from "streamifier";
import { cloudinary } from "../config/cloudinary";

interface CloudinaryUploadResult {
  url: string;
  publicId: string;
}

export function uploadBufferToCloudinary(
  buffer: Buffer,
  folder = "listings",
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result)
          return reject(error ?? new Error("Cloudinary upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

export function deleteFromCloudinary(publicId: string) {
  return cloudinary.uploader.destroy(publicId);
}
