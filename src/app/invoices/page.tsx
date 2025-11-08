"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Invoice = {
  id: number;
  orderId: number;
  subtotal: number;
  fee: number;
  tax: number;
  total: number;
  status: string;
  createdAt: string;
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchInvoices() {
      try {
        const res = await fetch("/api/invoices");
        if (!res.ok) throw new Error("Failed to load invoices");
        const data = await res.json();
        setInvoices(data);
      } catch (err: any) {
        setError(err.message || "Error fetching invoices");
      } finally {
        setLoading(false);
      }
    }

    fetchInvoices();
  }, []);

  // Handler to mark invoice as paid
  const handleMarkAsPaid = async (invoiceId: number) => {
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: "PAID" } : inv
        )
      );

      alert(`Invoice #${invoiceId} marked as PAID`);
    } catch (err: any) {
      alert(err.message || "Failed to update status");
    }
  };

  if (loading) return <p className="p-4">Loading invoices...</p>;
  if (error) return <p className="p-4 text-red-500">{error}</p>;
  if (invoices.length === 0) return <p className="p-4">No invoices found.</p>;

  return (
    <div className="p-6">
      {/* Back to Orders button */}
      <Link
        href="/"
        className="inline-block mb-4 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
      >
        ← Back to Orders
      </Link>

      <h1 className="text-2xl font-semibold mb-4">Invoices</h1>

      <table className="w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2 text-left">Invoice ID</th>
            <th className="border p-2 text-left">Order ID</th>
            <th className="border p-2 text-left">Subtotal</th>
            <th className="border p-2 text-left">Fee</th>
            <th className="border p-2 text-left">Tax</th>
            <th className="border p-2 text-left">Total</th>
            <th className="border p-2 text-left">Status</th>
            <th className="border p-2 text-left">Date</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id} className="hover:bg-gray-50">
              <td className="border p-2">
                <Link
                  href={`/invoices/${inv.id}`}
                  className="text-blue-600 underline"
                >
                  {inv.id}
                </Link>
              </td>
              <td className="border p-2">{inv.orderId}</td>
              <td className="border p-2">
                ₹{inv.subtotal?.toFixed(2) ?? "0.00"}
              </td>
              <td className="border p-2">₹{inv.fee?.toFixed(2) ?? "0.00"}</td>
              <td className="border p-2">₹{inv.tax?.toFixed(2) ?? "0.00"}</td>
              <td className="border p-2">₹{inv.total?.toFixed(2) ?? "0.00"}</td>
              <td className="border p-2 flex items-center gap-2">
                {inv.status}
                {inv.status === "UNPAID" && (
                  <button
                    className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs"
                    onClick={() => handleMarkAsPaid(inv.id)}
                  >
                    Mark as Paid
                  </button>
                )}
              </td>
              <td className="border p-2">
                {new Date(inv.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
