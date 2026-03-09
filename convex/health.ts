import { query } from "./_generated/server";

export const status = query({
  args: {},
  handler: async () => {
    return {
      service: "convex",
      status: "connected",
      checkedAt: new Date().toISOString(),
    };
  },
});
