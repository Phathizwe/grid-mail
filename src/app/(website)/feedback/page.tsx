import type { Metadata } from "next";
import { FeatureRequestForm } from "@/components/feature-request-form";

export const metadata: Metadata = {
  title: "Request a feature",
  alternates: { canonical: "/feedback" },
};

export default function FeedbackPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16 md:py-24">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Request a feature
        </h1>
        <p className="text-lg text-gray-600">
          Have an idea for how we can improve Grid Mail? We'd love to hear it. Tell us what you'd like to see and how it would help your workflow.
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <FeatureRequestForm />
      </div>
    </main>
  );
}
