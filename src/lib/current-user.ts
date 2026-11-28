import type { AppUser } from "@/lib/store";

/**
 * The app's signed-in user, from its own session: who paid features belong to (src/lib/store.ts). The
 * starter has no sign-in, so nobody is signed in. An app with its own (Growth) returns its user here:
 * its stable id and the email it has for them, read from the session on the server, never from a form.
 */
export async function currentUser(): Promise<AppUser | null> {
  return null;
}
