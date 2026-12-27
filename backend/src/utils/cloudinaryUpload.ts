import streamifier from "streamifier";
import { cloudinary } from "../config/cloudinary";
import { AppError } from "./AppError";

export interface CloudinaryImage {
  url: string;
  publicId: string;
}

/** The client's mimetype is untrusted, so check the file's magic bytes. */
export function isImage(buffer: Buffer): boolean {
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const png = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  return jpeg || png || webp;
}

export function uploadBufferToCloudinary(buffer: Buffer, folder = "listings"): Promise<CloudinaryImage> {
  return new Promise((resolve, reject) => {
    const fail = (cause: unknown) => {
      console.error("Cloudinary upload failed:", cause);
      reject(new AppError("Image upload failed. Please try again.", 502, "UPLOAD_FAILED"));
    };
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        // Cap stored dimensions: phone photos are far larger than any screen needs.
        transformation: [{ width: 2400, height: 2400, crop: "limit", quality: "auto:good" }],
      },
      (error, result) => {
        if (error || !result) return fail(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

/** Best effort: a failed cleanup is logged and never breaks the request. */
export async function deleteFromCloudinary(...publicIds: Array<string | null | undefined>) {
  await Promise.all(
    publicIds
      .filter((id): id is string => Boolean(id))
      .map((id) =>
        cloudinary.uploader
          .destroy(id, { invalidate: true })
          .catch((error) => console.error(`Cloudinary delete failed for ${id}:`, error)),
      ),
  );
}
