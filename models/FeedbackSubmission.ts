import { Schema, model, models, Document, Types } from "mongoose";

export interface FeedbackSubmissionDocument extends Document {
  requestId: Types.ObjectId;
  submittedAt: Date;
  cloudRating: string;
  devopsRating: string;
  devopsLinuxRating: string;
  devopsBashRating: string;
  devopsGitToolsRating: string;
  devopsDockerRating: string;
  devopsTerraformRating: string;
  cloudFacilitatorSentiment: string;
  devopsFacilitatorSentiment: string;
  cloudFacilitatorDedication: string;
  devopsFacilitatorDedication: string;
  cloudTrainerSatisfaction: string;
  devopsTrainerSatisfaction: string;
  cloudCompletionStatus: string;
  devopsCompletionStatus: string;
  devopsCiCdCompletionStatus: string;
  devopsAzureCompletionStatus: string;
  devopsRealWorldProjectsStatus: string;
  devopsClassesConsistency: string;
  cloudSpecificNotes: string;
  devopsSpecificNotes: string;
}

const ratingValues = ["1", "2", "3", "4", "5"] as const;
const sentimentValues = ["Awful", "Below Average", "Okay", "Good", "Very Good"] as const;
const satisfactionValues = ["No", "Partially", "Yes"] as const;
const completionValues = ["Yes", "No"] as const;

const feedbackSubmissionSchema = new Schema<FeedbackSubmissionDocument>(
  {
    requestId: {
      type: Schema.Types.ObjectId,
      ref: "MagicLinkRequest",
      required: true,
      index: true,
    },
    cloudRating: { type: String, enum: ratingValues, required: true },
    devopsRating: { type: String, enum: ratingValues, required: true },
    devopsLinuxRating: { type: String, enum: ratingValues, required: true },
    devopsBashRating: { type: String, enum: ratingValues, required: true },
    devopsGitToolsRating: { type: String, enum: ratingValues, required: true },
    devopsDockerRating: { type: String, enum: ratingValues, required: true },
    devopsTerraformRating: { type: String, enum: ratingValues, required: true },
    cloudFacilitatorSentiment: { type: String, enum: sentimentValues, required: true },
    devopsFacilitatorSentiment: { type: String, enum: sentimentValues, required: true },
    cloudFacilitatorDedication: { type: String, enum: ratingValues, required: true },
    devopsFacilitatorDedication: { type: String, enum: ratingValues, required: true },
    cloudTrainerSatisfaction: { type: String, enum: satisfactionValues, required: true },
    devopsTrainerSatisfaction: { type: String, enum: satisfactionValues, required: true },
    cloudCompletionStatus: { type: String, enum: completionValues, required: true },
    devopsCompletionStatus: { type: String, enum: completionValues, required: true },
    devopsCiCdCompletionStatus: { type: String, enum: completionValues, required: true },
    devopsAzureCompletionStatus: { type: String, enum: completionValues, required: true },
    devopsRealWorldProjectsStatus: { type: String, enum: completionValues, required: true },
    devopsClassesConsistency: { type: String, enum: completionValues, required: true },
    cloudSpecificNotes: { type: String, default: "", trim: true },
    devopsSpecificNotes: { type: String, required: true, trim: true },
  },
  {
    collection: "feedback_submissions",
    timestamps: {
      createdAt: "submittedAt",
      updatedAt: false,
    },
  }
);

export const FeedbackSubmission =
  models.FeedbackSubmission || model<FeedbackSubmissionDocument>("FeedbackSubmission", feedbackSubmissionSchema);
