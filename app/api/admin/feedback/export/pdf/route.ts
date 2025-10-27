import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";

import { requireAdminApiSession } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { FeedbackSubmission } from "@/models/FeedbackSubmission";
import type { FeedbackResponses } from "@/validation/feedbackSubmission";

export const runtime = "nodejs";

const PAGE_SIZE: [number, number] = [595.28, 841.89]; // A4 in PDF points
const MARGIN = 48;
const MAX_CONTENT_WIDTH = PAGE_SIZE[0] - MARGIN * 2;
const LINE_SPACING = 4;

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const FIELD_GROUPS: {
  title: string;
  fields: { key: keyof FeedbackResponses; label: string }[];
}[] = [
  {
    title: "Overall Pulse",
    fields: [
      { key: "cloudRating", label: "Cloud Track Rating" },
      { key: "devopsRating", label: "DevOps Track Rating" },
    ],
  },
  {
    title: "Module Ratings",
    fields: [
      { key: "devopsLinuxRating", label: "Linux" },
      { key: "devopsBashRating", label: "Bash" },
      { key: "devopsGitToolsRating", label: "Git & Tooling" },
      { key: "devopsDockerRating", label: "Docker" },
      { key: "devopsTerraformRating", label: "Terraform" },
    ],
  },
  {
    title: "Facilitator Feedback",
    fields: [
      { key: "cloudFacilitatorSentiment", label: "Cloud Sentiment" },
      { key: "cloudFacilitatorDedication", label: "Cloud Dedication" },
      { key: "devopsFacilitatorSentiment", label: "DevOps Sentiment" },
      { key: "devopsFacilitatorDedication", label: "DevOps Dedication" },
    ],
  },
  {
    title: "Trainer Satisfaction",
    fields: [
      { key: "cloudTrainerSatisfaction", label: "Cloud Trainer Satisfied" },
      { key: "devopsTrainerSatisfaction", label: "DevOps Trainer Satisfied" },
    ],
  },
  {
    title: "Completion Status",
    fields: [
      { key: "cloudCompletionStatus", label: "Cloud Curriculum" },
      { key: "devopsCompletionStatus", label: "DevOps Curriculum" },
      { key: "devopsCiCdCompletionStatus", label: "CI/CD" },
      { key: "devopsAzureCompletionStatus", label: "Azure DevOps Portal" },
      { key: "devopsRealWorldProjectsStatus", label: "2 Real World Projects" },
      { key: "devopsClassesConsistency", label: "Class Consistency" },
    ],
  },
];

function formatValue(value: unknown): string {
  if (typeof value === "string" && value.trim().length === 0) {
    return "—";
  }

  if (value === null || value === undefined) {
    return "—";
  }

  return String(value);
}

function wrapText(text: string, font: PDFFont, fontSize: number, availableWidth: number): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length === 0) {
    return [];
  }

  const sanitized = sanitizeForFont(normalized, font);
  const words = sanitized.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current.length > 0 ? `${current} ${word}` : word;
    const width = font.widthOfTextAtSize(candidate, fontSize);

    if (width <= availableWidth) {
      current = candidate;
    } else {
      if (current.length > 0) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word);
        current = "";
      }
    }
  }

  if (current.length > 0) {
    lines.push(current);
  }

  return lines;
}

function sanitizeForFont(text: string, font: PDFFont): string {
  const replaced = text.replace(/₹/g, "INR");

  try {
    font.encodeText(replaced);
    return replaced;
  } catch {
    return replaced.replace(/[\u0100-\uFFFF]/g, "?");
  }
}

export async function GET() {
  const { response } = await requireAdminApiSession();
  if (response) {
    return response;
  }

  try {
    await connectToDatabase();

    const submissions = await FeedbackSubmission.find({}, { requestId: 0, __v: 0 })
      .sort({ submittedAt: -1 })
      .lean<({ _id: unknown; submittedAt: Date } & FeedbackResponses)[]>();

    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage(PAGE_SIZE);
    let cursorY = page.getHeight() - MARGIN;
    let isBeginningOfPage = true;

    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const titleColor = rgb(30 / 255, 41 / 255, 59 / 255);
    const bodyColor = rgb(15 / 255, 23 / 255, 42 / 255);
    const mutedColor = rgb(71 / 255, 85 / 255, 105 / 255);
    const ruleColor = rgb(203 / 255, 213 / 255, 245 / 255);

    const generatedAt = new Date();

    const addPage = () => {
      page = pdfDoc.addPage(PAGE_SIZE);
      cursorY = page.getHeight() - MARGIN;
      isBeginningOfPage = true;
    };

    const ensureSpace = (height: number) => {
      if (cursorY - height < MARGIN) {
        addPage();
      }
    };

    const drawDivider = () => {
      if (isBeginningOfPage) {
        return;
      }

      ensureSpace(12);
      page.drawLine({
        start: { x: MARGIN, y: cursorY },
        end: { x: page.getWidth() - MARGIN, y: cursorY },
        thickness: 0.5,
        color: ruleColor,
      });
      cursorY -= 12;
    };

    const drawCentered = (text: string, font: PDFFont, fontSize: number, color: ReturnType<typeof rgb>, gap = 10) => {
      ensureSpace(fontSize + gap);

      const safeText = sanitizeForFont(text, font);

      const textWidth = font.widthOfTextAtSize(safeText, fontSize);
      const x = MARGIN + Math.max(0, (MAX_CONTENT_WIDTH - textWidth) / 2);

      page.drawText(safeText, {
        x,
        y: cursorY - fontSize,
        size: fontSize,
        font,
        color,
      });

      cursorY -= fontSize + gap;
      isBeginningOfPage = false;
    };

    const drawParagraph = (
      text: string,
      {
        font,
        fontSize,
        color,
        gap = 6,
        indent = 0,
      }: {
        font: PDFFont;
        fontSize: number;
        color: ReturnType<typeof rgb>;
        gap?: number;
        indent?: number;
      }
    ) => {
      const availableWidth = Math.max(50, MAX_CONTENT_WIDTH - indent);
      const segments = text.split(/\r?\n/);

      for (const segment of segments) {
        const lines = segment.trim().length === 0 ? [" "] : wrapText(segment, font, fontSize, availableWidth);
        if (lines.length === 0) {
          lines.push(" ");
        }

        for (const line of lines) {
          ensureSpace(fontSize + LINE_SPACING);
          const safeLine = sanitizeForFont(line, font);
          page.drawText(safeLine, {
            x: MARGIN + indent,
            y: cursorY - fontSize,
            size: fontSize,
            font,
            color,
          });
          cursorY -= fontSize + LINE_SPACING;
          isBeginningOfPage = false;
        }
      }

      cursorY -= Math.max(0, gap - LINE_SPACING);
    };

    const fileInfoLine = `Generated on ${DATE_TIME_FORMATTER.format(generatedAt)} · Total submissions: ${submissions.length}`;

    drawCentered("Feedback Submissions Report", boldFont, 20, titleColor, 6);
    drawCentered(fileInfoLine, regularFont, 10, mutedColor, 18);

    if (submissions.length === 0) {
      drawCentered("No feedback submissions are available yet.", regularFont, 12, bodyColor, 0);
    } else {
      submissions.forEach((submission, index) => {
        if (index > 0) {
          drawDivider();
        }

        const submittedOn = DATE_TIME_FORMATTER.format(new Date(submission.submittedAt));

        drawParagraph(`Submission #${index + 1}`, {
          font: boldFont,
          fontSize: 14,
          color: titleColor,
          gap: 2,
        });

        drawParagraph(`Submitted on ${submittedOn}`, {
          font: regularFont,
          fontSize: 10,
          color: mutedColor,
          gap: 8,
        });

        FIELD_GROUPS.forEach((group) => {
          drawParagraph(group.title, {
            font: boldFont,
            fontSize: 12,
            color: titleColor,
            gap: 4,
          });

          group.fields.forEach((field) => {
            drawParagraph(`${field.label}: ${formatValue(submission[field.key])}`, {
              font: regularFont,
              fontSize: 11,
              color: bodyColor,
              gap: 2,
            });
          });

          ensureSpace(4);
          cursorY -= 4;
        });

        drawParagraph("Notes", {
          font: boldFont,
          fontSize: 12,
          color: titleColor,
          gap: 4,
        });

        drawParagraph(`Cloud: ${formatValue(submission.cloudSpecificNotes)}`, {
          font: regularFont,
          fontSize: 11,
          color: bodyColor,
          gap: 2,
        });

        drawParagraph(`DevOps: ${formatValue(submission.devopsSpecificNotes)}`, {
          font: regularFont,
          fontSize: 11,
          color: bodyColor,
          gap: 12,
        });
      });
    }

    const pdfBytes = await pdfDoc.save();
    const fileName = `feedback-responses-${generatedAt.toISOString().split("T")[0]}.pdf`;

    const headers = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
      "Content-Length": String(pdfBytes.length),
    });

    const arrayBuffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength
    ) as ArrayBuffer;

    return new NextResponse(arrayBuffer, {
      headers,
    });
  } catch (error) {
    console.error("Failed to generate feedback PDF", error);
    return NextResponse.json({ error: "Unable to export feedback right now." }, { status: 500 });
  }
}
