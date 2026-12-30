import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getOrCreateCompany } from "@/lib/data/company";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, industry } = await req.json();

  const company = await getOrCreateCompany(userId, name);
  if (industry) {
    const { db } = await import("@/lib/db");
    await db.company.update({ where: { id: company.id }, data: { industry } });
  }

  return NextResponse.json({ success: true });
}
