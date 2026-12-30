import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/stripe/webhook",
  "/api/plaid/webhook",
  // Demo dashboard — public, all data is fictional
  "/dashboard(.*)",
  "/profit-analysis(.*)",
  "/demo(.*)",
  "/forecasting(.*)",
  "/services(.*)",
  "/expenses(.*)",
  "/reports(.*)",
  "/cash-flow(.*)",
  "/budgets(.*)",
  "/invoices(.*)",
  "/integrations(.*)",
  "/settings(.*)",
  "/onboarding(.*)",
  "/api/ai/(.*)",
  "/api/finance/(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
