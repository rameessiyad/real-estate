import multer from "multer";
import { AppError } from "../utils/AppError";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_MB = 5;

// Files are held in memory and streamed to Cloudinary/S3 in the service layer
// rather than written to local disk.
const storage = multer.memoryStorage();

export const uploadListingImages = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(AppError.badRequest("Only JPEG, PNG, and WEBP images are allowed"));
    }
    cb(null, true);
  },
}).array("images", 10);

export const uploadProfileImage = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(AppError.badRequest("Only JPEG, PNG, and WEBP images are allowed"));
    }
    cb(null, true);
  },
}).single("profileImage");
