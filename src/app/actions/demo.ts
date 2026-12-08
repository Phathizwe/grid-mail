"use server";

import { sendFormEntry } from "@/lib/forms";

export async function submitDemoForm(
  name: string,
  email: string,
  company: string,
  problem: string,
  page?: string
) {
  try {
    const success = await sendFormEntry({
      kind: "demo",
      name: name.trim(),
      email: email.trim(),
      fields: {
        Company: company.trim(),
        "What do you want to solve?": problem.trim(),
      },
      page,
    });

    if (success) {
      return { success: true };
    } else {
      return { success: false, error: "Failed to submit request. Please try again." };
    }
  } catch (error) {
    console.error("Demo form submission error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
