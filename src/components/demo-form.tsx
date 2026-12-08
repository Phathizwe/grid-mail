"use client";

import { useState } from "react";
import { submitDemoForm } from "@/app/actions/demo";

export function DemoForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [problem, setProblem] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      setErrorMessage("Please enter your name");
      return;
    }

    if (!email.trim()) {
      setErrorMessage("Please enter your email address");
      return;
    }

    if (!email.includes("@")) {
      setErrorMessage("Please enter a valid email address");
      return;
    }

    if (!company.trim()) {
      setErrorMessage("Please enter your company");
      return;
    }

    if (!problem.trim()) {
      setErrorMessage("Please describe what you want to solve");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const result = await submitDemoForm(
        name.trim(),
        email.trim(),
        company.trim(),
        problem.trim(),
        typeof window !== "undefined" ? window.location.pathname : undefined
      );

      if (result.success) {
        setStatus("success");
        setName("");
        setEmail("");
        setCompany("");
        setProblem("");
        // Reset success message after 5 seconds
        setTimeout(() => setStatus("idle"), 5000);
      } else {
        setStatus("error");
        setErrorMessage(result.error || "Failed to submit request. Please try again.");
      }
    } catch (error) {
      setStatus("error");
      setErrorMessage("An error occurred. Please try again later.");
      console.error("Demo form error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
      <div className="flex flex-col gap-2">
        <label htmlFor="demo-name" className="text-sm font-medium text-foreground">
          Name
        </label>
        <input
          id="demo-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          disabled={status === "loading"}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="demo-email" className="text-sm font-medium text-foreground">
          Work Email
        </label>
        <input
          id="demo-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@company.com"
          disabled={status === "loading"}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="demo-company" className="text-sm font-medium text-foreground">
          Company
        </label>
        <input
          id="demo-company"
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Your company"
          disabled={status === "loading"}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="demo-problem" className="text-sm font-medium text-foreground">
          What do you want to solve?
        </label>
        <textarea
          id="demo-problem"
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="Describe your email challenge"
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
        {status === "loading" ? "Sending..." : "Request Demo"}
      </button>

      {status === "success" && (
        <p className="text-sm text-green-600 font-medium">
          Thanks for your interest! We'll be in touch soon to schedule your demo.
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
