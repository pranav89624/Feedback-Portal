import { Schema, model, models, Document, Types } from "mongoose";

export interface MagicLinkTokenDocument extends Document {
  requestId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  used: boolean;
  usedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const magicLinkTokenSchema = new Schema<MagicLinkTokenDocument>(
  {
    requestId: {
      type: Schema.Types.ObjectId,
      ref: "MagicLinkRequest",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    used: {
      type: Boolean,
      default: false,
      index: true,
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "magic_link_tokens",
    timestamps: true,
  }
);

export const MagicLinkToken =
  models.MagicLinkToken || model<MagicLinkTokenDocument>("MagicLinkToken", magicLinkTokenSchema);
