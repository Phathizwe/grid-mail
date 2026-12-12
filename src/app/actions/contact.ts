import { postForm } from "@/lib/forms-client";

export async function submitContactForm(
  name: string,
  email: string,
  message: string,
  page?: string
) {
  try {
    const result = await postForm({
      kind: "contact",
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      page,
    });

    return result;
  } catch (error) {
    console.error("Contact form submission error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
