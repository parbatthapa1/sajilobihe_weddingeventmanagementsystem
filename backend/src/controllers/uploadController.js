import { AppError } from "../utils/AppError.js";
import { toUploadUrl } from "../middleware/uploadMiddleware.js";

export function handleFileUpload(subfolder) {
  return (req, res) => {
    if (!req.file) {
      throw new AppError("Please select an image file to upload", 400);
    }

    res.status(201).json({
      message: "File uploaded successfully",
      fileUrl: toUploadUrl(subfolder, req.file.filename),
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  };
}
