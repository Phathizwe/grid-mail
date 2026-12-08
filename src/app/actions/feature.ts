"use server";

import { sendFormEntry } from "@/lib/forms";

export async function submitFeatureForm(
  email: string,
  feature: string,
  useCase: string,
  page?: string
) {
  try {
    const success = await sendFormEntry({
      kind: "feature",
      email: email.trim(),
      message: feature.trim(),
      fields: {
        "What are you trying to do?": useCase.trim(),
      },
      page,
    });

    if (success) {
      return { success: true };
    } else {
      return { success: false, error: "Failed to send your request. Please try again." };
    }
  } catch (error) {
    console.error("Feature form submission error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
