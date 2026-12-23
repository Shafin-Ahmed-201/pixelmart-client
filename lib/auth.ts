import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Missing MONGO_URI environment variable");
}

const client = new MongoClient(uri, {
  maxPoolSize: 10,
});

const clientPromise = client.connect();

const db = (await clientPromise).db("pixelmartDB");

const isProduction = process.env.NODE_ENV === "production";

// Browser origins allowed to use the auth routes: the deployed frontend
// (CLIENT_URL) plus localhost during development.
const trustedOrigins = [process.env.CLIENT_URL, "http://localhost:3000"].filter(
  (url): url is string => Boolean(url)
);

// The Express API (api/src/config/auth.js) mirrors this config so it can verify
// the same session cookies from the same database.
export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  // Absolute origin of this app (localhost in dev, your domain in production).
  // Better Auth builds the Google redirect/callback URLs from it, so callbacks
  // work everywhere as long as BETTER_AUTH_URL matches the URL you visit.
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins,
  // Cookies: in production the frontend and backend live on different domains,
  // so the session cookie must allow cross-site sends (HTTPS only). Local
  // development keeps Better Auth's defaults (SameSite=Lax, Secure off) for HTTP.
  ...(isProduction
    ? {
        advanced: {
          defaultCookieAttributes: { sameSite: "none", secure: true, httpOnly: true },
        },
      }
    : {}),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6, // extra rules (uppercase/lowercase) are checked on the register page
  },
  // Google login is optional — only enabled when both keys exist in .env.
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),
  user: {
    // input:false means a client can NEVER send role/status at signup —
    // every account starts as buyer / active.
    additionalFields: {
      role: { type: "string", required: true, defaultValue: "buyer", input: false },
      status: { type: "string", required: true, defaultValue: "active", input: false },
      bio: { type: "string", required: false, defaultValue: "", input: true },
      socialLinks: { type: "string", required: false, defaultValue: "", input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Runs for EVERY new account — email/password AND "Continue with
        // Google". So Google users are always created as buyer / active
        // (never seller), except the single configured ADMIN_EMAIL.
        before: async (user) => ({
          data: {
            ...user,
            role: user.email === process.env.ADMIN_EMAIL ? "admin" : "buyer",
            status: "active",
          },
        }),
      },
    },
  },
});
