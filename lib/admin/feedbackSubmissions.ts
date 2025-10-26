import { connectToDatabase } from "@/lib/db";
import { FeedbackSubmission } from "@/models/FeedbackSubmission";
import type { FeedbackResponses } from "@/validation/feedbackSubmission";

export type FeedbackSubmissionSortOption = "newest" | "oldest";

export interface AdminFeedbackSubmission {
  id: string;
  submittedAt: Date;
  responses: FeedbackResponses;
}

interface ListFeedbackSubmissionsOptions {
  sort?: FeedbackSubmissionSortOption;
  limit?: number;
  skip?: number;
}

export interface ListFeedbackSubmissionsResult {
  submissions: AdminFeedbackSubmission[];
  total: number;
}

function buildSort(sort: FeedbackSubmissionSortOption | undefined): Record<string, 1 | -1> {
  switch (sort) {
    case "oldest":
      return { submittedAt: 1 };
    case "newest":
    default:
      return { submittedAt: -1 };
  }
}

export async function listFeedbackSubmissions({
  sort = "newest",
  limit = 50,
  skip = 0,
}: ListFeedbackSubmissionsOptions = {}): Promise<ListFeedbackSubmissionsResult> {
  await connectToDatabase();

  type FeedbackSubmissionLean = FeedbackResponses & {
    _id: unknown;
    submittedAt: Date;
  };

  const [documents, total] = await Promise.all([
    FeedbackSubmission.find({}, { requestId: 0, __v: 0 })
      .sort(buildSort(sort))
      .skip(skip)
      .limit(limit)
      .lean<FeedbackSubmissionLean[]>(),
    FeedbackSubmission.countDocuments(),
  ]);

  const submissions = documents.map((doc) => {
    const { _id, submittedAt, ...responses } = doc;

    return {
      id: String(_id),
      submittedAt: new Date(submittedAt),
      responses: responses as FeedbackResponses,
    } satisfies AdminFeedbackSubmission;
  });

  return { submissions, total };
}
