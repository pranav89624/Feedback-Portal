import { z } from "zod";

const ratingEnum = z.enum(["1", "2", "3", "4", "5"]);
const sentimentEnum = z.enum(["Awful", "Below Average", "Okay", "Good", "Very Good"]);
const satisfactionEnum = z.enum(["No", "Partially", "Yes"]);
const completionEnum = z.enum(["Yes", "No"]);

export const feedbackResponsesSchema = z.object({
  cloudRating: ratingEnum,
  devopsRating: ratingEnum,
  devopsLinuxRating: ratingEnum,
  devopsBashRating: ratingEnum,
  devopsGitToolsRating: ratingEnum,
  devopsDockerRating: ratingEnum,
  devopsTerraformRating: ratingEnum,
  cloudFacilitatorSentiment: sentimentEnum,
  devopsFacilitatorSentiment: sentimentEnum,
  cloudFacilitatorDedication: ratingEnum,
  devopsFacilitatorDedication: ratingEnum,
  cloudTrainerSatisfaction: satisfactionEnum,
  devopsTrainerSatisfaction: satisfactionEnum,
  cloudCompletionStatus: completionEnum,
  devopsCompletionStatus: completionEnum,
  devopsCiCdCompletionStatus: completionEnum,
  devopsAzureCompletionStatus: completionEnum,
  devopsRealWorldProjectsStatus: completionEnum,
  devopsClassesConsistency: completionEnum,
  cloudSpecificNotes: z.string().max(2000).optional().transform((value) => value?.trim() ?? ""),
  devopsSpecificNotes: z.string().min(1).max(5000).transform((value) => value.trim()),
});

export type FeedbackResponses = z.infer<typeof feedbackResponsesSchema>;

export const feedbackSubmissionSchema = z.object({
  token: z.string().min(1),
  responses: feedbackResponsesSchema,
});

export type FeedbackSubmissionPayload = z.infer<typeof feedbackSubmissionSchema>;
