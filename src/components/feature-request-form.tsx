"use client";

import { useState } from "react";
import { submitFeatureForm } from "@/app/actions/feature";

export function FeatureRequestForm() {
  const [email, setEmail] = useState("");
  const [feature, setFeature] = useState("");
  const [useCase, setUseCase] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      setErrorMessage("Please enter your email address");
      return;
    }

    if (!feature.trim()) {
      setErrorMessage("Please enter what you'd like to request");
      return;
    }

    if (!useCase.trim()) {
      setErrorMessage("Please describe what you're trying to do");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const result = await submitFeatureForm(
        email.trim(),
        feature.trim(),
        useCase.trim(),
        typeof window !== "undefined" ? window.location.pathname : undefined
      );

      if (result.success) {
        setStatus("success");
        setEmail("");
        setFeature("");
        setUseCase("");
        // Reset success message after 5 seconds
        setTimeout(() => setStatus("idle"), 5000);
      } else {
        setStatus("error");
        setErrorMessage(result.error || "Failed to send your request. Please try again.");
      }
    } catch (error) {
      setStatus("error");
      setErrorMessage("An error occurred. Please try again later.");
      console.error("Feature form error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
      <div className="flex flex-col gap-2">
        <label htmlFor="feature-email" className="text-sm font-medium text-foreground">
          Email
        </label>
        <input
          id="feature-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          disabled={status === "loading"}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="feature-request" className="text-sm font-medium text-foreground">
          What would you like to request?
        </label>
        <textarea
          id="feature-request"
          value={feature}
          onChange={(e) => setFeature(e.target.value)}
          placeholder="Describe the feature or improvement you'd like to see"
          disabled={status === "loading"}
          rows={4}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 resize-none"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="feature-usecase" className="text-sm font-medium text-foreground">
          What are you trying to do?
        </label>
        <textarea
          id="feature-usecase"
          value={useCase}
          onChange={(e) => setUseCase(e.target.value)}
          placeholder="Tell us about the workflow or problem you're trying to solve"
          disabled={status === "loading"}
          rows={4}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 resize-none"
          required
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {status === "loading" ? "Sending..." : "Send Request"}
      </button>

      {status === "success" && (
        <p className="text-sm text-green-600 font-medium">
          Thanks for your feedback! We appreciate you taking the time to share your ideas.
        </p>
      )}

      {status === "error" && (
        <p className="text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
