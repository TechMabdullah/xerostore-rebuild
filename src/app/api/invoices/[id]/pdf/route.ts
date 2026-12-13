import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { generateInvoicePdfBuffer, type InvoicePdfData } from "@/lib/invoice-pdf";
import { Invoice } from "@/lib/models";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid invoice ID." }, { status: 400 });
    }

    await connectDB();
    const invoice = await Invoice.findById(id).lean();
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    if (
      invoice.userId.toString() !== user.id.toString() &&
      user.role !== "admin"
    ) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const pdfBuffer = await generateInvoicePdfBuffer(
      invoice.snapshot as InvoicePdfData,
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Unable to render invoice PDF." },
      { status: 500 },
    );
  }
}
