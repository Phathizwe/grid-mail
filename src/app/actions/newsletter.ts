import { postForm } from "@/lib/forms-client";

export async function subscribeToNewsletter(email: string, page?: string) {
  try {
    const result = await postForm({
      kind: "newsletter",
      email: email.trim(),
      page,
    });

    return result;
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
