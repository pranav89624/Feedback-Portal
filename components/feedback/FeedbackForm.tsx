"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { toast } from "react-hot-toast";
import { Button } from "../Button";

interface FeedbackFormValues {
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

const defaultValues: FeedbackFormValues = {
  cloudRating: "",
  devopsRating: "",
  devopsLinuxRating: "",
  devopsBashRating: "",
  devopsGitToolsRating: "",
  devopsDockerRating: "",
  devopsTerraformRating: "",
  cloudFacilitatorSentiment: "",
  devopsFacilitatorSentiment: "",
  cloudFacilitatorDedication: "",
  devopsFacilitatorDedication: "",
  cloudTrainerSatisfaction: "",
  devopsTrainerSatisfaction: "",
  cloudCompletionStatus: "",
  devopsCompletionStatus: "",
  devopsCiCdCompletionStatus: "",
  devopsAzureCompletionStatus: "",
  devopsRealWorldProjectsStatus: "",
  devopsClassesConsistency: "",
  cloudSpecificNotes: "",
  devopsSpecificNotes: "",
};

const RATING_OPTIONS = ["1", "2", "3", "4", "5"] as const;
const SENTIMENT_OPTIONS = [
  "Awful",
  "Below Average",
  "Okay",
  "Good",
  "Very Good",
] as const;
const SATISFACTION_OPTIONS = ["No", "Partially", "Yes"] as const;
const COMPLETION_OPTIONS = ["Yes", "No"] as const;

interface FeedbackFormProps {
  className?: string;
  accessToken: string;
  onMockSubmit?: (values: FeedbackFormValues) => void;
}

export function FeedbackForm({ className, accessToken, onMockSubmit }: FeedbackFormProps) {
  const [values, setValues] = useState<FeedbackFormValues>(defaultValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting || hasSubmitted) {
      return;
    }

    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitting(true);

    const payload = { ...values };

    const submissionPromise = (async () => {
      if (onMockSubmit) {
        onMockSubmit(payload);
        return { message: "Feedback recorded (mock)." };
      }

      const response = await fetch("/api/feedback/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: accessToken,
          responses: payload,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data || data.success !== true) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "We couldn't submit your feedback right now."
        );
      }

      return { message: "Thanks for sharing your feedback!" };
    })();

    try {
      const result = await toast.promise(submissionPromise, {
        loading: "Submitting your feedback…",
        success: (resolved) => resolved?.message ?? "Thanks for sharing your feedback!",
        error: (error) =>
          error instanceof Error && error.message
            ? error.message
            : "We couldn't submit your feedback right now.",
      });

      const message = result?.message ?? "Thanks! Your feedback has been recorded.";
      setSubmitSuccess(message);
      setSubmitError(null);
      setHasSubmitted(true);
      setValues(() => ({ ...defaultValues }));
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't submit your feedback right now.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOptionChange =
    (field: keyof FeedbackFormValues) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((prev) => ({ ...prev, [field]: value }));
    };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex flex-col gap-8 border border-white/10 bg-slate-950/60 px-8 py-10 shadow-[0_55px_120px_-50px_rgba(56,189,248,0.85)] backdrop-blur-2xl sm:px-12 ${
        className ?? ""
      }`.trim()}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_60%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 top-20 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl"
        aria-hidden
      />

      <fieldset className="relative space-y-5">
        <legend className="text-2xl font-semibold text-white">
          Cloud Part Feedback
        </legend>
        <div className="space-y-3">
          <p className="text-sm text-white">
            1. How would you rate the overall Cloud segment for this training?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive = Number(values.cloudRating || "0") >= ratingValue;
              return (
                <label
                  key={`cloud-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="cloudRating"
                    value={option}
                    checked={values.cloudRating === option}
                    onChange={handleOptionChange("cloudRating")}
                    required={index === 0 && values.cloudRating === ""}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star overall rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            2. How did the instructor&apos;s behaviour feel overall in the Cloud
            portion (offline)?
          </p>
          <div className="flex flex-wrap gap-3">
            {SENTIMENT_OPTIONS.map((option, index) => (
              <label
                key={`cloud-facilitator-${option}`}
                className="group flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white/60 transition hover:border-cyan-300/60"
              >
                <input
                  type="radio"
                  name="cloudFacilitatorSentiment"
                  value={option}
                  checked={values.cloudFacilitatorSentiment === option}
                  onChange={handleOptionChange("cloudFacilitatorSentiment")}
                  required={
                    index === 0 && values.cloudFacilitatorSentiment === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/50 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-cyan-400 peer-checked:via-sky-400 peer-checked:to-blue-500" />
                <span className="text-white/80">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            3. How dedicated did the instructor feel throughout the Cloud
            portion (offline)?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.cloudFacilitatorDedication || "0") >= ratingValue;
              return (
                <label
                  key={`cloud-dedication-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="cloudFacilitatorDedication"
                    value={option}
                    checked={values.cloudFacilitatorDedication === option}
                    onChange={handleOptionChange("cloudFacilitatorDedication")}
                    required={
                      index === 0 && values.cloudFacilitatorDedication === ""
                    }
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star dedication`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            4. Is Cloud portion of the training complete?
          </p>
          <div className="flex flex-wrap gap-3">
            {COMPLETION_OPTIONS.map((option, index) => (
              <label
                key={`cloud-completion-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-cyan-300/60"
              >
                <input
                  type="radio"
                  name="cloudCompletionStatus"
                  value={option}
                  checked={values.cloudCompletionStatus === option}
                  onChange={handleOptionChange("cloudCompletionStatus")}
                  required={index === 0 && values.cloudCompletionStatus === ""}
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-cyan-400 peer-checked:via-sky-400 peer-checked:to-blue-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            5. Are you satisfied with the trainer in Cloud portion overall?
          </p>
          <div className="flex flex-wrap gap-3">
            {SATISFACTION_OPTIONS.map((option, index) => (
              <label
                key={`cloud-satisfaction-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-cyan-300/60"
              >
                <input
                  type="radio"
                  name="cloudTrainerSatisfaction"
                  value={option}
                  checked={values.cloudTrainerSatisfaction === option}
                  onChange={handleOptionChange("cloudTrainerSatisfaction")}
                  required={
                    index === 0 && values.cloudTrainerSatisfaction === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-cyan-400 peer-checked:via-sky-400 peer-checked:to-blue-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            6. Anything you want to highlight about the Cloud portion?
          </p>
          <p className="text-xs text-white/70">
            Drop thoughts in English, Hindi, Hinglish, whatever feels natural.
            This one&apos;s optional.
          </p>
          <textarea
            value={values.cloudSpecificNotes ?? ""}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                cloudSpecificNotes: event.target.value,
              }))
            }
            rows={4}
            placeholder="Share pain points, or shoutouts for the cloud portion."
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-300"
          />
        </div>
      </fieldset>

      <fieldset className="relative space-y-5">
        <legend className="text-2xl font-semibold text-white">
          DevOps Part Feedback
        </legend>
        <div className="space-y-3">
          <p className="text-sm text-white">
            1. How did the DevOps portion land for you overall?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsRating || "0") >= ratingValue;
              return (
                <label
                  key={`devops-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsRating"
                    value={option}
                    checked={values.devopsRating === option}
                    onChange={handleOptionChange("devopsRating")}
                    required={index === 0 && values.devopsRating === ""}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star overall rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            2. How did the instructor&apos;s behaviour feel overall in the
            DevOps portion (online)?
          </p>
          <div className="flex flex-wrap gap-3">
            {SENTIMENT_OPTIONS.map((option, index) => (
              <label
                key={`devops-facilitator-${option}`}
                className="group flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white/60 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsFacilitatorSentiment"
                  value={option}
                  checked={values.devopsFacilitatorSentiment === option}
                  onChange={handleOptionChange("devopsFacilitatorSentiment")}
                  required={
                    index === 0 && values.devopsFacilitatorSentiment === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/50 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="text-white/80">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            3. How dedicated did the instructor feel throughout the DevOps
            portion (online)?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsFacilitatorDedication || "0") >=
                ratingValue;
              return (
                <label
                  key={`devops-dedication-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsFacilitatorDedication"
                    value={option}
                    checked={values.devopsFacilitatorDedication === option}
                    onChange={handleOptionChange("devopsFacilitatorDedication")}
                    required={
                      index === 0 && values.devopsFacilitatorDedication === ""
                    }
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star dedication`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            4. Is the DevOps portion of the training complete?
          </p>
          <div className="flex flex-wrap gap-3">
            {COMPLETION_OPTIONS.map((option, index) => (
              <label
                key={`devops-completion-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsCompletionStatus"
                  value={option}
                  checked={values.devopsCompletionStatus === option}
                  onChange={handleOptionChange("devopsCompletionStatus")}
                  required={index === 0 && values.devopsCompletionStatus === ""}
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            5. How would you rate the Linux section within the DevOps portion?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsLinuxRating || "0") >= ratingValue;
              return (
                <label
                  key={`devops-linux-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsLinuxRating"
                    value={option}
                    checked={values.devopsLinuxRating === option}
                    onChange={handleOptionChange("devopsLinuxRating")}
                    required={index === 0 && values.devopsLinuxRating === ""}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star Linux rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            6. How would you rate the Bash section within the DevOps portion?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsBashRating || "0") >= ratingValue;
              return (
                <label
                  key={`devops-bash-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsBashRating"
                    value={option}
                    checked={values.devopsBashRating === option}
                    onChange={handleOptionChange("devopsBashRating")}
                    required={index === 0 && values.devopsBashRating === ""}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star Bash rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            7. How would you rate the Git & GitHub section within the DevOps
            portion?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsGitToolsRating || "0") >= ratingValue;
              return (
                <label
                  key={`devops-git-tools-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsGitToolsRating"
                    value={option}
                    checked={values.devopsGitToolsRating === option}
                    onChange={handleOptionChange("devopsGitToolsRating")}
                    required={index === 0 && values.devopsGitToolsRating === ""}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star Git & GitHub rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            8. How would you rate the Docker section within the DevOps portion?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsDockerRating || "0") >= ratingValue;
              return (
                <label
                  key={`devops-docker-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsDockerRating"
                    value={option}
                    checked={values.devopsDockerRating === option}
                    onChange={handleOptionChange("devopsDockerRating")}
                    required={index === 0 && values.devopsDockerRating === ""}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star Docker rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            9. How would you rate the Terraform section within the DevOps
            portion?
          </p>
          <div className="flex items-center gap-2">
            {RATING_OPTIONS.map((option, index) => {
              const ratingValue = Number(option);
              const isActive =
                Number(values.devopsTerraformRating || "0") >= ratingValue;
              return (
                <label
                  key={`devops-terraform-${option}`}
                  className="group flex h-10 w-10 cursor-pointer items-center justify-center"
                  title={`${option} star${option === "1" ? "" : "s"}`}
                >
                  <input
                    type="radio"
                    name="devopsTerraformRating"
                    value={option}
                    checked={values.devopsTerraformRating === option}
                    onChange={handleOptionChange("devopsTerraformRating")}
                    required={
                      index === 0 && values.devopsTerraformRating === ""
                    }
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`text-2xl transition duration-200 group-hover:scale-110 ${
                      isActive
                        ? "text-indigo-300 drop-shadow-[0_0_10px_rgba(129,140,248,0.6)]"
                        : "text-white/25 group-hover:text-white/40"
                    }`}
                  >
                    ★
                  </span>
                  <span className="sr-only">{`${option} star Terraform rating`}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            10. Was the CI/CD module completed during the DevOps portion?
          </p>
          <div className="flex flex-wrap gap-3">
            {COMPLETION_OPTIONS.map((option, index) => (
              <label
                key={`devops-cicd-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsCiCdCompletionStatus"
                  value={option}
                  checked={values.devopsCiCdCompletionStatus === option}
                  onChange={handleOptionChange("devopsCiCdCompletionStatus")}
                  required={
                    index === 0 && values.devopsCiCdCompletionStatus === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            11. Was the Azure DevOps segment completed?
          </p>
          <div className="flex flex-wrap gap-3">
            {COMPLETION_OPTIONS.map((option, index) => (
              <label
                key={`devops-azure-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsAzureCompletionStatus"
                  value={option}
                  checked={values.devopsAzureCompletionStatus === option}
                  onChange={handleOptionChange("devopsAzureCompletionStatus")}
                  required={
                    index === 0 && values.devopsAzureCompletionStatus === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            12. Were two real-world projects completed?
          </p>
          <div className="flex flex-wrap gap-3">
            {COMPLETION_OPTIONS.map((option, index) => (
              <label
                key={`devops-projects-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsRealWorldProjectsStatus"
                  value={option}
                  checked={values.devopsRealWorldProjectsStatus === option}
                  onChange={handleOptionChange("devopsRealWorldProjectsStatus")}
                  required={
                    index === 0 && values.devopsRealWorldProjectsStatus === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            13. Are you satisfied with the trainer in the DevOps portion
            overall?
          </p>
          <div className="flex flex-wrap gap-3">
            {SATISFACTION_OPTIONS.map((option, index) => (
              <label
                key={`devops-trainer-satisfaction-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsTrainerSatisfaction"
                  value={option}
                  checked={values.devopsTrainerSatisfaction === option}
                  onChange={handleOptionChange("devopsTrainerSatisfaction")}
                  required={
                    index === 0 && values.devopsTrainerSatisfaction === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            14. Are the DevOps classes occurring consistently?
          </p>
          <div className="flex flex-wrap gap-3">
            {COMPLETION_OPTIONS.map((option, index) => (
              <label
                key={`devops-classes-consistency-${option}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm text-white/80 transition hover:border-indigo-300/60"
              >
                <input
                  type="radio"
                  name="devopsClassesConsistency"
                  value={option}
                  checked={values.devopsClassesConsistency === option}
                  onChange={handleOptionChange("devopsClassesConsistency")}
                  required={
                    index === 0 && values.devopsClassesConsistency === ""
                  }
                  className="peer sr-only"
                />
                <span className="flex h-3 w-3 rounded-full border border-white/40 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-indigo-400 peer-checked:via-violet-400 peer-checked:to-purple-500" />
                <span className="font-medium text-white">{option}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm text-white">
            15. Anything you want to highlight about the DevOps portion?
          </p>
          <p className="text-xs text-white/70">
            Drop thoughts in English, Hindi, Hinglish, whatever feels natural.
            This one&apos;s required.
          </p>
          <textarea
            value={values.devopsSpecificNotes ?? ""}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                devopsSpecificNotes: event.target.value,
              }))
            }
            rows={4}
            placeholder="Share pain points, or shoutouts for the DevOps portion."
            required
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
      </fieldset>

      <div className="relative flex flex-col gap-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Submissions are delivered anonymously. Double check your thoughts,
          then send them.
        </p>
        <Button
          type="submit"
          disabled={isSubmitting || hasSubmitted}
          label={
            hasSubmitted
              ? "Feedback submitted"
              : isSubmitting
                ? "Sending..."
                : "Submit Feedback"
          }
        />
      </div>

      {submitSuccess ? (
        <p className="text-sm font-medium text-emerald-300" role="status">
          {submitSuccess}
        </p>
      ) : null}

      {submitError ? (
        <p className="text-sm text-rose-300" role="alert">
          {submitError}
        </p>
      ) : null}
    </form>
  );
}
