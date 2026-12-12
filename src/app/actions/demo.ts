import { postForm } from "@/lib/forms-client";

export async function submitDemoForm(
  name: string,
  email: string,
  company: string,
  problem: string,
  page?: string
) {
  try {
    const result = await postForm({
      kind: "demo",
      name: name.trim(),
      email: email.trim(),
      fields: {
        Company: company.trim(),
        "What do you want to solve?": problem.trim(),
      },
      page,
    });

    return result;
  } catch (error) {
    console.error("Demo form submission error:", error);
    return { success: false, error: "An error occurred. Please try again later." };
  }
}
