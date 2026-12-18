import { createAuthClient } from "better-auth/react";

// Client talks to the Better Auth route handler mounted in app/api/auth/[...all].
// baseURL is only needed when the API runs on another origin.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "",
});

export const { signIn, signUp, signOut, useSession } = authClient;
