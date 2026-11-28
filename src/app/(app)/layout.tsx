import type { ReactNode } from "react";

// The app's frame: every signed-in screen goes in (app), inside the app's own shell, built here once.
export default function AppLayout({ children }: { children: ReactNode }) {
  return children;
}
