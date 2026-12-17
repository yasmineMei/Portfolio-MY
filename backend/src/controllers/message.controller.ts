import { Request, Response } from "express";
import mongoose from "mongoose";
import { Message, MESSAGE_STATUSES, MessageStatus } from "../models/Message.model";
import { catchAsync } from "../utils/catchAsync";
import { AppError } from "../utils/AppError";

// Note : la réponse aux messages se fait depuis le dashboard avec un lien
// mailto: prérempli (Render gratuit bloque le SMTP).

const findMessageOr404 = (id: unknown) => {
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    throw new AppError("Message non trouvé", 404);
  }
  return id;
};

export const createMessage = catchAsync(async (req: Request, res: Response) => {
  // On ne reprend que les champs attendus : un visiteur ne choisit pas le statut.
  const { name, email, subject, message } = req.body;
  const created = await Message.create({ name, email, subject, message });
  res.status(201).json({
    success: true,
    message: "Message envoyé avec succès",
    data: { _id: created._id },
  });
});

export const getAllMessages = catchAsync(async (req: Request, res: Response) => {
  const messages = await Message.find().sort("-createdAt");
  res.status(200).json({
    success: true,
    count: messages.length,
    messages,
  });
});

export const getMessage = catchAsync(async (req: Request, res: Response) => {
  const message = await Message.findById(findMessageOr404(req.params.id));
  if (!message) throw new AppError("Message non trouvé", 404);
  res.status(200).json({ success: true, message });
});

const setStatus = async (id: string, status: MessageStatus) => {
  const message = await Message.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true },
  );
  if (!message) throw new AppError("Message non trouvé", 404);
  return message;
};

// PATCH /api/messages/:id/read (conservée pour compatibilité)
export const markAsRead = catchAsync(async (req: Request, res: Response) => {
  const message = await setStatus(findMessageOr404(req.params.id), "lu");
  res.status(200).json({ success: true, message });
});

// PATCH /api/messages/:id  { status: "lu" | "non-lu" }
export const updateMessageStatus = catchAsync(
  async (req: Request, res: Response) => {
    const { status } = req.body ?? {};
    if (!MESSAGE_STATUSES.includes(status)) {
      throw new AppError('Le statut doit être "lu" ou "non-lu"', 400);
    }
    const message = await setStatus(findMessageOr404(req.params.id), status);
    res.status(200).json({ success: true, message });
  },
);

export const deleteMessage = catchAsync(async (req: Request, res: Response) => {
  const message = await Message.findByIdAndDelete(findMessageOr404(req.params.id));
  if (!message) throw new AppError("Message non trouvé", 404);
  res.status(200).json({ success: true, message: "Message supprimé" });
});
