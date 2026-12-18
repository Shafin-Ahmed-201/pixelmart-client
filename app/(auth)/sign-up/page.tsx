// Placeholder route — the real sign-up page lives at /register (per AGENT.md structure).
import { redirect } from "next/navigation";

export default function SignUpAlias() {
  redirect("/register");
}
