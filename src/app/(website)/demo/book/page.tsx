import type { Metadata } from "next";
import { DemoForm } from "@/components/demo-form";

export const metadata: Metadata = {
  title: "Book a Demo | Grid Mail",
  description: "Request a demo of Grid Mail and see how it helps you manage multiple email accounts.",
  alternates: { canonical: "/demo/book" },
};

export default function BookDemoPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16 md:py-24">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Book a demo
        </h1>
        <p className="text-lg text-gray-600">
          See Grid Mail in action. Tell us about your email workflow and what you want to solve, and we'll schedule a personalized demo.
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <DemoForm />
      </div>

      <div className="mt-12 pt-12 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">What to expect</h3>
            <p className="text-gray-600">
              A 20-minute call with our founder to see how Grid Mail works for your setup and answer your questions.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Response time</h3>
            <p className="text-gray-600">
              We'll review your request and reach out within 24 hours to confirm a time that works for you.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
