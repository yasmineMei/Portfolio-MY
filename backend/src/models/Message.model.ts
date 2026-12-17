import mongoose, { Schema, Document } from "mongoose";

export const MESSAGE_STATUSES = ["lu", "non-lu"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export interface IMessage extends Document {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  name: {
    type: String,
    required: [true, "Le nom est requis"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "L'e-mail est requis"],
    lowercase: true,
    trim: true,
  },
  subject: {
    type: String,
    required: [true, "Le sujet est requis"],
    trim: true,
  },
  message: {
    type: String,
    required: [true, "Le message est requis"],
    trim: true,
  },
  // Les anciens messages n'ont pas ce champ : Mongoose leur applique "non-lu".
  status: {
    type: String,
    enum: MESSAGE_STATUSES,
    default: "non-lu",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Message = mongoose.model<IMessage>("Message", MessageSchema);
