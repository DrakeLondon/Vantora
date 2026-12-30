import { PlaidClient, PlaidEnvironment } from "plaid";

export const plaidClient = new PlaidClient({
  clientId: process.env.PLAID_CLIENT_ID!,
  secret: process.env.PLAID_SECRET!,
  environment:
    process.env.PLAID_ENV === "production"
      ? PlaidEnvironment.Production
      : PlaidEnvironment.Sandbox,
});
