import { Anonymous } from "@convex-dev/auth/providers/Anonymous";
import { convexAuth } from "@convex-dev/auth/server";

export const { auth, isAuthenticated, signIn, signOut, store } = convexAuth({
  providers: [
    Anonymous({
      profile: () => {
        const now = Date.now();
        const authUserId = crypto.randomUUID();

        return {
          authUserId,
          createdAt: now,
          displayName: "",
          email: `anonymous-${authUserId}@ashfall.local`,
          investigatorAlias: "",
          updatedAt: now,
          isAnonymous: true
        };
      }
    })
  ]
});
