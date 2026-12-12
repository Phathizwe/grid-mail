import { postForm } from "@/lib/forms-client";

export async function submitFeatureForm(
  email: string,
  feature: string,
  useCase: string,
  page?: string
) {
  try {
    const result = await postForm({
      kind: "feature",
      email: email.trim(),
      message: feature.trim(),
      fields: {
        "What are you trying to do?": useCase.trim(),
      },
      page,
    });

    return result;
  } catch (error) {
    console.error("Feature form submission error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
