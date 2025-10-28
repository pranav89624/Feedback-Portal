"use client";

import axios from "axios";
import { useCallback, useState } from "react";
import { toast } from "react-hot-toast";
import { HeroSection } from "./HeroSection";
import { RequestMagicLinkModal } from "./RequestMagicLinkModal";
import { magicLinkSchema } from "@/validation/magicLink";

interface HomeHeroWithModalProps {
  className?: string;
}

export function HomeHeroWithModal({ className }: HomeHeroWithModalProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const handleOpen = useCallback(() => {
    setStatus("idle");
    setFeedbackMessage(null);
    setIsModalOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
    setStatus("idle");
    setFeedbackMessage(null);
  }, []);

  const handleRequest = useCallback(async (rawEmail: string, captchaToken: string) => {
    const validationResult = magicLinkSchema.safeParse({ email: rawEmail });
    if (!validationResult.success) {
      const issue = validationResult.error.issues[0];
      setStatus("error");
      setFeedbackMessage(issue?.message ?? "Please provide a valid email address.");
      toast.error(issue?.message ?? "Please provide a valid email address.");
      return;
    }

    const { email: normalizedEmail } = validationResult.data;

    setStatus("loading");
    setFeedbackMessage(null);

    try {
      const response = await toast.promise(
        axios.post<{ message?: string }>("/api/magic-link", {
          email: normalizedEmail,
          turnstileToken: captchaToken,
        }),
        {
          loading: "Submitting your request…",
          success: (result) =>
            result.data?.message ?? "Your request has been received. You'll get a feedback link soon.",
          error: (err) =>
            (axios.isAxiosError(err)
              ? ((err.response?.data as { error?: string })?.error ?? err.message)
              : "Unable to submit your request. Please try again."),
        }
      );

      setStatus("success");
      setFeedbackMessage(
        response.data?.message ?? "Your request has been received. You'll get a feedback link soon."
      );
      setEmail("");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = (error.response?.data as { error?: string })?.error;
        setStatus("error");
        setFeedbackMessage(message ?? "Unable to submit your request. Please try again.");
      } else {
        console.error("Magic link request failed", error);
        setStatus("error");
        setFeedbackMessage("Something went wrong. Please try again in a bit.");
      }
    }
  }, []);

  const isSubmitting = status === "loading";
  const feedbackTone = status === "success" ? "success" : status === "error" ? "error" : undefined;

  return (
    <>
      <HeroSection className={className} onRequestMagicLink={handleOpen} />
      <RequestMagicLinkModal
        isOpen={isModalOpen}
        email={email}
        onEmailChange={setEmail}
        onClose={handleClose}
        onRequest={handleRequest}
        isSubmitting={isSubmitting}
        feedbackMessage={feedbackMessage ?? undefined}
        feedbackTone={feedbackTone}
      />
    </>
  );
}
