import { NextRequest, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/admin-auth";
import {
  listFeedbackSubmissions,
  type FeedbackSubmissionSortOption,
} from "@/lib/admin/feedbackSubmissions";

const DEFAULT_LIMIT = 2;
const MAX_LIMIT = 50;

export async function GET(request: NextRequest) {
  const { response } = await requireAdminApiSession();
  if (response) {
    return response;
  }

  const searchParams = request.nextUrl.searchParams;
  const sortParam = searchParams.get("sort") as FeedbackSubmissionSortOption | null;
  const limitParam = Number.parseInt(searchParams.get("limit") ?? "", 10);
  const pageParam = Number.parseInt(searchParams.get("page") ?? "", 10);

  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, MAX_LIMIT) : DEFAULT_LIMIT;
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const skip = (page - 1) * limit;

  try {
    const { submissions, total } = await listFeedbackSubmissions({
      sort: sortParam ?? undefined,
      limit,
      skip,
    });

    return NextResponse.json({
      submissions: submissions.map((submission) => ({
        id: submission.id,
        submittedAt: submission.submittedAt.toISOString(),
        responses: submission.responses,
      })),
      total,
      page,
      pageSize: limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("Failed to load feedback submissions", error);
    return NextResponse.json({ error: "Failed to load feedback submissions." }, { status: 500 });
  }
}
