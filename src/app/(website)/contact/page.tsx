import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16 md:py-24">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Get in touch
        </h1>
        <p className="text-lg text-gray-600">
          Have a question or need help? We're here to assist you. Send us a message and we'll respond as soon as we can.
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-8">
        <ContactForm />
      </div>

      <div className="mt-12 pt-12 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Email</h3>
            <p className="text-gray-600">
              <a href="mailto:grid-mail@brainer.one" className="text-blue-600 hover:text-blue-700">
                grid-mail@brainer.one
              </a>
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Response time</h3>
            <p className="text-gray-600">
              We aim to respond to all inquiries within 24 hours during business days.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
