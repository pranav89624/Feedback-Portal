"use client";

import { useCallback, useState } from "react";
import { HeroSection } from "./HeroSection";
import { RequestMagicLinkModal } from "./RequestMagicLinkModal";

interface HomeHeroWithModalProps {
  className?: string;
}

export function HomeHeroWithModal({ className }: HomeHeroWithModalProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState("");

  const handleOpen = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleRequest = useCallback((trimmedEmail: string) => {
    if (!trimmedEmail) {
      return;
    }
    console.log("Requesting magic link for", trimmedEmail);
    setIsModalOpen(false);
    setEmail("");
  }, []);

  return (
    <>
      <HeroSection className={className} onRequestMagicLink={handleOpen} />
      <RequestMagicLinkModal
        isOpen={isModalOpen}
        email={email}
        onEmailChange={setEmail}
        onClose={handleClose}
        onRequest={handleRequest}
      />
    </>
  );
}
