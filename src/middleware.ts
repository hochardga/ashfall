import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/case(.*)",
  "/resolution(.*)",
  "/account(.*)",
  "/onboarding(.*)",
]);

export default convexAuthNextjsMiddleware(async (request, { convexAuth }) => {
  if (isProtectedRoute(request) && !(await convexAuth.isAuthenticated())) {
    const next = `${request.nextUrl.pathname}${request.nextUrl.search}`;

    return nextjsMiddlewareRedirect(
      request,
      `/sign-in?next=${encodeURIComponent(next)}`,
    );
  }
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
