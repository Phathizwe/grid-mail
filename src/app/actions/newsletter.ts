"use server";

import { sendFormEntry } from "@/lib/forms";

export async function subscribeToNewsletter(email: string, page?: string) {
  try {
    const success = await sendFormEntry({
      kind: "newsletter",
      email: email.trim(),
      page,
    });

    if (success) {
      return { success: true };
    } else {
      return { success: false, error: "Failed to subscribe. Please try again." };
    }
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
