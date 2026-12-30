/**
 * GET /api/finance/real-data
 * Returns the company's financial data (real or demo) as JSON.
 * Used by the useCompanyData() client hook.
 */

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getCompanyData } from "@/lib/data/company";

export async function GET() {
  const { userId } = await auth();
  const data = await getCompanyData(userId ?? null);
  return NextResponse.json(data);
}
