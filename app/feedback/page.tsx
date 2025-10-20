import { Footer } from "@/components/Footer";
import { FeedbackForm } from "@/components/feedback/FeedbackForm";
import { FeedbackHeader } from "@/components/feedback/FeedbackHeader";

export default function FeedbackPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(37,99,235,0.2)_0%,rgba(14,165,233,0.08)_35%,rgba(168,85,247,0.18)_100%)]"
      />
      <div
        className="pointer-events-none absolute -left-40 top-28 h-[28rem] w-[28rem] rounded-full bg-blue-500/25 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-16 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl"
        aria-hidden
      />

      <div className="relative flex flex-1 flex-col px-6 py-20 sm:px-12 lg:px-16">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
          <FeedbackHeader className="w-full" />
          <FeedbackForm />
        </div>
      </div>

      <Footer />
    </main>
  );
}
