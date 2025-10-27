import nodemailer from "nodemailer";

interface SendFeedbackLinkEmailInput {
  email: string;
  feedbackUrl: string;
  expiresAt: Date;
}

let cachedTransporter: nodemailer.Transporter | null = null;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is not set`);
  }
  return value;
}

function getTransporter(): nodemailer.Transporter {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const host = requireEnv("SMTP_HOST");
  const port = Number(process.env.SMTP_PORT ?? 465);
  const user = requireEnv("SMTP_USER");
  const pass = requireEnv("SMTP_PASS");

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  return cachedTransporter;
}

export async function sendFeedbackLinkEmail({ email, feedbackUrl, expiresAt }: SendFeedbackLinkEmailInput): Promise<void> {
  const fromAddress = requireEnv("FEEDBACK_LINK_EMAIL_FROM");
  const subject = "Your feedback link";
  const expiresOn = expiresAt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const text = [
    "Hello,",
    "",
    "Your unique feedback link is ready. Open the URL below to complete the form.",
    feedbackUrl,
    "",
    `The link expires on ${expiresOn} and can only be used once.`,
    "If you did not request this link you can ignore this message.",
  ].join("\n");

  const html = `
    <p>Hello,</p>
    <p>Your unique feedback link is ready. Click the button below to open the form:</p>
    <p><a href="${feedbackUrl}" style="display:inline-block;padding:12px 20px;border-radius:9999px;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:600;">Open feedback form</a></p>
    <p>This link will expire on <strong>${expiresOn}</strong> and can only be used once.</p>
    <p>If you did not request this link, you can safely ignore this email.</p>
  `;

  const transporter = getTransporter();

  await transporter.sendMail({
    from: fromAddress,
    to: email,
    subject,
    text,
    html,
  });
}
