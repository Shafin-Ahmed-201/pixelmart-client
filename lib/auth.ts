// import { betterAuth } from "better-auth";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const client = new MongoClient(process.env.MONGODB_URI as string);
// const db = client.db("pixelmartDB");

// // The Express API (api/src/config/auth.js) mirrors this config so it can verify
// // the same session cookies from the same database.
// export const auth = betterAuth({
//   database: mongodbAdapter(db, { client }),
//   // Absolute origin of this app (localhost in dev, your domain in production).
//   // Better Auth builds the Google redirect/callback URLs from it, so callbacks
//   // work everywhere as long as BETTER_AUTH_URL matches the URL you visit.
//   baseURL: process.env.BETTER_AUTH_URL,
//   emailAndPassword: {
//     enabled: true,
//     minPasswordLength: 6, // extra rules (uppercase/lowercase) are checked on the register page
//   },
//   // Google login is optional — only enabled when both keys exist in .env.
//   ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
//     ? {
//         socialProviders: {
//           google: {
//             clientId: process.env.GOOGLE_CLIENT_ID,
//             clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//           },
//         },
//       }
//     : {}),
//   user: {
//     // input:false means a client can NEVER send role/status at signup —
//     // every account starts as buyer / active.
//     additionalFields: {
//       role: { type: "string", required: true, defaultValue: "buyer", input: false },
//       status: { type: "string", required: true, defaultValue: "active", input: false },
//       bio: { type: "string", required: false, defaultValue: "", input: true },
//       socialLinks: { type: "string", required: false, defaultValue: "", input: true },
//     },
//   },
//   databaseHooks: {
//     user: {
//       create: {
//         // Runs for EVERY new account — email/password AND "Continue with
//         // Google". So Google users are always created as buyer / active
//         // (never seller), except the single configured ADMIN_EMAIL.
//         before: async (user) => ({
//           data: {
//             ...user,
//             role: user.email === process.env.ADMIN_EMAIL ? "admin" : "buyer",
//             status: "active",
//           },
//         }),
//       },
//     },
//   },
// });


import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("pixelmartDB");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  // Frontend Better Auth URL
  baseURL: process.env.BETTER_AUTH_URL,

  // Allow requests from your frontend origin
  trustedOrigins: [
    "https://pixelmart-client-two.vercel.app",
  ],

  // Cross-site cookie configuration
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  // Optional Google authentication
  ...(process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET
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
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "buyer",
        input: false,
      },
      status: {
        type: "string",
        required: true,
        defaultValue: "active",
        input: false,
      },
      bio: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      socialLinks: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role:
              user.email === process.env.ADMIN_EMAIL
                ? "admin"
                : "buyer",
            status: "active",
          },
        }),
      },
    },
  },
});

