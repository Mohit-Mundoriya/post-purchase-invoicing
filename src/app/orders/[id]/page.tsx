"use client";

import { JSX, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Invoice = {
  id: number;
  total: number;
  status: string;
};

type Order = {
  id: number;
  customer: string;
  amount: number;
  status: string;
  invoices: Invoice[];
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [successInvoice, setSuccessInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!params?.id || Array.isArray(params.id)) return;

    const orderId = parseInt(params.id, 10);
    if (isNaN(orderId)) return;

    fetch("/api/orders")
      .then((res) => res.json())
      .then((orders: Order[]) => {
        const found = orders.find((o) => o.id === orderId);
        if (found && !found.invoices) found.invoices = [];
        setOrder(found ?? null);
      });
  }, [params?.id]);

  const generateInvoice = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          subtotal: order.amount,
          taxRate: 0.1,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.error || "Failed to create invoice");
      }

      const invoice: Invoice = await res.json();
      setSuccessInvoice(invoice);
      setOrder({ ...order, invoices: [...order.invoices, invoice] });
    } catch (err: any) {
      alert(err.message || "Failed to create invoice");
    } finally {
      setLoading(false);
    }
  };

  if (!order)
    return <p className="p-8 text-center text-gray-600">Order not found</p>;

  const renderRow = (label: string, value: string | number | JSX.Element) => (
    <div className="flex justify-between border-b py-1">
      <span className="font-medium">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-lg">
        <Link
          href="/"
          className="inline-block mb-6 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
        >
          ← Back to Orders
        </Link>

        <h1 className="text-2xl font-bold mb-6 text-center">
          Order #{order.id}
        </h1>

        <div className="mb-4 space-y-2">
          {renderRow("Customer", order.customer)}
          {renderRow("Amount", `₹${order.amount.toFixed(2)}`)}
          {renderRow(
            "Status",
            <span
              className={`px-2 py-1 rounded text-white text-sm ${
                order.status === "confirmed" ? "bg-green-600" : "bg-yellow-500"
              }`}
            >
              {order.status}
            </span>
          )}
        </div>

        <h2 className="text-xl font-semibold mb-2">Invoices</h2>
        {order.invoices.length > 0 ? (
          <ul className="mb-4 space-y-2">
            {order.invoices.map((inv) => (
              <li
                key={inv.id}
                className="border rounded p-2 bg-gray-50 flex justify-between"
              >
                <span>Invoice #{inv.id}</span>
                <span>
                  ₹{inv.total.toFixed(2)} ({inv.status})
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-gray-600">No invoices yet.</p>
        )}

        {order.status === "confirmed" && !successInvoice && (
          <button
            onClick={generateInvoice}
            disabled={loading}
            className={`w-full mt-4 px-4 py-2 text-white rounded ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {loading ? "Generating..." : "Generate Invoice"}
          </button>
        )}

        {successInvoice && (
          <div className="mt-4 p-4 border rounded bg-green-100 text-center">
            <p>Invoice #{successInvoice.id} created successfully!</p>
            <div className="mt-2 flex justify-center gap-2">
              <button
                onClick={() => router.push("/invoices")}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                View All Invoices
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
