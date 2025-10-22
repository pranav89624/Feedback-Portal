import { Schema, model, models, Document } from "mongoose";

export interface MagicLinkRequestDocument extends Document {
  email: string;
  requestedAt: Date;
  status: "pending" | "sent";
}

const magicLinkRequestSchema = new Schema<MagicLinkRequestDocument>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    requestedAt: {
      type: Date,
      default: () => new Date(),
      immutable: true,
    },
    status: {
      type: String,
      enum: ["pending", "sent"],
      default: "pending",
    },
  },
  {
    collection: "requests",
    timestamps: false,
  }
);

export const MagicLinkRequest =
  models.MagicLinkRequest || model<MagicLinkRequestDocument>("MagicLinkRequest", magicLinkRequestSchema);
