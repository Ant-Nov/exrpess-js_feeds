// Models
import { User } from "../models/user.js";

export const getUserStatus = async (req, res, next) => {
  const id = req.params?.userId;
  const user = await User.findById(id, 'status').lean();

  if (!user) {
    return res.status(404).json({
      message: 'User not found.'
    });
  }

  res.status(200).json({ status: user.status });
}

export const editUserStatus = async (req, res, next) => {
  const id = req.params?.userId;
  const status = req.body?.status;

  if (!status?.trim()) {
    return res.status(400).json({
      message: 'Status cannot be empty'
    });
  }

  await User.findByIdAndUpdate(id, { status });

  res.status(200).json({ message: 'Status has been edited.', status });
}