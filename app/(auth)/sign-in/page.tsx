// Placeholder route — the real sign-in page lives at /login (per AGENT.md structure).
import { redirect } from "next/navigation";

export default function SignInAlias() {
  redirect("/login");
}
