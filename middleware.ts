import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect
} from "@convex-dev/auth/nextjs/server";

const protectedRoutes = createRouteMatcher([
  "/onboarding(.*)",
  "/dashboard(.*)",
  "/case(.*)",
  "/resolution(.*)",
  "/account(.*)"
]);

export default convexAuthNextjsMiddleware(async (request, { convexAuth }) => {
  if (protectedRoutes(request) && !(await convexAuth.isAuthenticated())) {
    return nextjsMiddlewareRedirect(request, "/");
  }

  return undefined;
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"]
};
