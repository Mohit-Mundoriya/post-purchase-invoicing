"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";

type LineItem = {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
};

type Invoice = {
  id: number;
  orderId: number;
  subtotal: number;
  fee: number;
  tax: number;
  total: number;
  status: string;
  lineItems?: LineItem[];
  rounding?: number | string; // handle string or number
};

export default function InvoiceDetail({ invoice }: { invoice: Invoice }) {
  const [status, setStatus] = useState(invoice.status);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const markAsPaid = async () => {
    const res = await fetch(`/api/invoices/${invoice.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    if (res.ok) setStatus("PAID");
    else alert("Failed to update status");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const invoiceElement = invoiceRef.current;
    if (!invoiceElement) return;

    // 🩶 Temporarily fix Tailwind v4 color functions
    invoiceElement.style.backgroundColor = "white";
    document.body.style.backgroundColor = "white";

    const canvas = await html2canvas(invoiceElement, {
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`invoice-${invoice.id}.pdf`);
  };

  // Safe rounding conversion
  const roundingValue = invoice.rounding != null ? Number(invoice.rounding) : 0;

  return (
    <div className="min-h-screen flex justify-center items-start p-6 bg-gray-100">
      <div
        ref={invoiceRef}
        className="w-full max-w-3xl bg-white p-6 rounded shadow-lg print:w-full print:shadow-none print:p-0"
      >
        {/* Back & Action Buttons */}
        <div className="flex justify-between mb-4 print:hidden">
          <Link
            href="/invoices"
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
          >
            ← Back to Invoices
          </Link>
          <div className="space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Print
            </button>
            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Download PDF
            </button>
          </div>
        </div>

        {/* Invoice Header */}
        <h1 className="text-2xl font-bold mb-6 text-center">
          Invoice #{invoice.id}
        </h1>

        {/* Info Section */}
        <div className="mb-4">
          <div className="flex justify-between mb-1">
            <span className="font-medium">Order ID:</span>
            <span>{invoice.orderId}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span className="font-medium">Status:</span>
            <span>{status}</span>
          </div>
        </div>

        {/* Amount Breakdown */}
        <div className="border-t border-b py-4 mb-4">
          <div className="flex justify-between mb-1">
            <span>Subtotal:</span>
            <span>₹{invoice.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Fee:</span>
            <span>₹{invoice.fee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Tax:</span>
            <span>₹{invoice.tax.toFixed(2)}</span>
          </div>

          {roundingValue !== 0 && (
            <div className="flex justify-between mb-1">
              <span>Rounding:</span>
              <span>₹{roundingValue.toFixed(2)}</span>
            </div>
          )}

          <div className="flex justify-between mt-2 font-bold text-lg border-t pt-2">
            <span>Total:</span>
            <span>₹{invoice.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Line Items */}
        <div>
          <h2 className="font-semibold mb-2">Line Items</h2>
          {invoice.lineItems && invoice.lineItems.length > 0 ? (
            <table className="w-full border-collapse border border-gray-300 text-sm mb-4">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2 text-left">Description</th>
                  <th className="border p-2 text-right">Qty</th>
                  <th className="border p-2 text-right">Unit Price</th>
                  <th className="border p-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="border p-2">{item.description}</td>
                    <td className="border p-2 text-right">{item.quantity}</td>
                    <td className="border p-2 text-right">
                      ₹{item.unitPrice.toFixed(2)}
                    </td>
                    <td className="border p-2 text-right">
                      ₹{item.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No line items.</p>
          )}
        </div>

        {/* Mark as Paid Button */}
        {status !== "PAID" && (
          <div className="print:hidden">
            <button
              onClick={markAsPaid}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Mark as Paid
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
