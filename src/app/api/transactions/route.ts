import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { getCFEnv } from "@/lib/cf";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()));
  const month = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1));

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const prisma = await getPrisma(await getCFEnv());
  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: start, lt: end } },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(transactions);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { amount, type, category, note, date } = body;

  if (!amount || !type || !category) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const prisma = await getPrisma(await getCFEnv());
  const tx = await prisma.transaction.create({
    data: {
      amount: parseFloat(amount),
      type,
      category,
      note: note ?? null,
      date: date ? new Date(date) : new Date(),
      createdBy: session.user?.name ?? "unknown",
    },
  });

  return NextResponse.json(tx, { status: 201 });
}
