"use server";

import { sendFormEntry } from "@/lib/forms";

export async function submitContactForm(
  name: string,
  email: string,
  message: string,
  page?: string
) {
  try {
    const success = await sendFormEntry({
      kind: "contact",
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      page,
    });

    if (success) {
      return { success: true };
    } else {
      return { success: false, error: "Failed to send message. Please try again." };
    }
  } catch (error) {
    console.error("Contact form submission error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
