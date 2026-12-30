import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid/client";

export async function POST() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const res = await plaidClient.link.createToken({
    user: { client_user_id: userId },
    client_name: "Vantora",
    products: ["transactions"],
    country_codes: ["US"],
    language: "en",
  });

  return NextResponse.json({ link_token: res.link_token });
}
