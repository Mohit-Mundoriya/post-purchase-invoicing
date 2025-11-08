import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { InvoiceInputSchema, calculateInvoice } from "@/lib/invoice";

const prisma = new PrismaClient();

/**
 * GET /api/invoices
 * Returns all invoices (with related order details)
 */
export async function GET() {
  try {
    const invoices = await prisma.invoice.findMany({
      include: { order: true, lineItems: true },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(invoices);
  } catch (error) {
    console.error("GET /api/invoices error:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/invoices
 * Create a new invoice for a confirmed order.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = InvoiceInputSchema.parse(body);

    // Check that order exists and is confirmed
    const order = await prisma.order.findUnique({
      where: { id: parsed.orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if (order.status !== "confirmed") {
      return NextResponse.json(
        { error: "Only confirmed orders can produce an invoice" },
        { status: 400 }
      );
    }

    // Calculate invoice values using your shared logic
    const calc = calculateInvoice(
      parsed.subtotal,
      parsed.taxRate,
      parsed.feeLadder
    );

    // Create invoice with line item
    const invoice = await prisma.invoice.create({
      data: {
        orderId: parsed.orderId,
        subtotal: calc.subtotal,
        fee: calc.fee,
        tax: calc.tax,
        total: calc.total,
        rounding: String(calc.rounding),
        status: "UNPAID",
        lineItems: {
          create: [
            {
              description: "Order total",
              quantity: 1,
              unitPrice: calc.subtotal,
              amount: calc.subtotal,
            },
          ],
        },
      },
      include: { lineItems: true },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", issues: err.issues },
        { status: 422 }
      );
    }
    console.error("POST /api/invoices error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
