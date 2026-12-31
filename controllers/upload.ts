// Libs
import type { RequestHandler } from 'express';

export const handleImage: RequestHandler = (req, res) => {
  const imageUrl = req.file && `images/${req.file.filename}`;

  if (!imageUrl) {
    return res.status(200).json({
      message: 'Image was not provided',
    });
  }

  return res.status(200).json({
    message: 'Image has been uploaded and stored',
    imageUrl,
  })
}