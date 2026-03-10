import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      profile(params) {
        const email = String(params.email ?? "").trim().toLowerCase();
        const now = Date.now();

        return {
          email,
          authUserId: email,
          displayName: "",
          investigatorAlias: "",
          createdAt: now,
          updatedAt: now,
          role: "member",
          onboardingCompleted: false,
        };
      },
    }),
  ],
});
