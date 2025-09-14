import React, { useEffect, useState , useContext } from "react";
import { useLocation } from "react-router-dom";
import "./PaymentSuccess.css";
import { HomeContext } from "../Context/HomeContext";



const PaymentSuccess = () => {
  const { search } = useLocation();
  const txnid = new URLSearchParams(search).get("txnid");
  const orderId = new URLSearchParams(search).get("orderId");
  const amountParam = new URLSearchParams(search).get("amount");

  const [loading, setLoading] = useState(Boolean(txnid));
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  // HomeContext - if your app provides clearCart, use it to clear client-side cart state
  const homeCtx = useContext(HomeContext);
  const clearCart = homeCtx?.clearCart || homeCtx?.clearCartItems || homeCtx?.clearCartData || null;

  useEffect(() => {
    if (!txnid) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchOrder = async () => {
      try {
        setLoading(true);
        // Try to fetch order by txnid. Adjust endpoint if your backend differs.
        const res = await fetch(`/orders/by-txn/${encodeURIComponent(txnid)}`, {
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          // fallback: not fatal, we still clear client cart locally
          throw new Error(`No order found (status ${res.status})`);
        }
        const data = await res.json();
        setOrder(data);

        // -------------------------
        // CLIENT-SIDE CART CLEARING
        // -------------------------
        // 1) Clear frontend context cart if available
        try {
          if (typeof clearCart === "function") {
            clearCart();
            console.log("Client: cleared cart via HomeContext.clearCart()");
          }
        } catch (err) {
          console.warn("clearCart threw:", err);
        }

        // 2) Clear common localStorage keys used by the app
        try {
          // Remove keys that might be used to store cart locally.
          // If your app uses different keys, add them here.
          const keysToRemove = ["cartItems", "cart", "checkout-mobile", "local_cart", "cart_data"];
          keysToRemove.forEach((k) => {
            if (localStorage.getItem(k) !== null) {
              localStorage.removeItem(k);
              console.log("Client: removed localStorage key", k);
            }
          });
        } catch (err) {
          console.warn("Failed removing localStorage cart keys:", err);
        }

        // 3) Optionally: call backend endpoint to clear server-side cart for this user.
        // NOTE: Your backend already clears cart in /api/easebuzz/verify on success.
        // If you still want to ensure server-side cart is cleared for the logged-in user,
        // you can call an endpoint like /clearcart or /sync-cart. It's commented out below:
        //
        // try {
        //   const token = localStorage.getItem('auth-token');
        //   await fetch('http://localhost:4000/clearcart', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json', ...(token ? { 'auth-token': token } : {}) },
        //     body: JSON.stringify({}) // nothing needed if server uses token to identify user
        //   });
        // } catch (err) { console.warn('failed calling server clearcart:', err); }
        //
        // Leave commented unless you create a server route for this.

      } catch (err) {
        console.warn("Couldn't fetch order by txnid:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
    return () => controller.abort();
  }, [txnid, clearCart]);

  // Build a consistent receipt representation used by print/download functions
  const buildReceipt = () => {
    const now = new Date();
    const dateISO = now.toLocaleString();

    const items = (order && order.items) || [
      {
        name: (order && order.itemName) || "Purchased items",
        qty: (order && order.qty) || 1,
        price: (order && order.amount) || amountParam || "—",
      },
    ];

    const total =
      (order &&
        (order.total ||
          order.amount ||
          items.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0))) ||
      amountParam ||
      items.reduce((s, it) => s + (Number(it.price) || 0) * (it.qty || 1), 0) ||
      "—";

    return {
      company: (order && order.company) || "Your Company Name",
      companyAddress: (order && order.companyAddress) || "Company address line 1, City, Country",
      receiptNumber: (order && (order._id || order.orderId)) || orderId || txnid || `RCPT-${Math.floor(Math.random() * 900000) + 100000}`,
      txnid: txnid || "—",
      date: (order && order.date) || dateISO,
      customerName: (order && (order.firstname || order.customer?.name || order.customerName)) || (order && order.email) || "Valued Customer",
      items,
      total,
      note: (order && order.note) || "Thank you for your purchase! If you have any questions contact support.",
    };
  };

  const printReceipt = () => {
    const r = buildReceipt();
    const printWindow = window.open("", "_blank", "noopener,noreferrer");
    if (!printWindow) {
      alert("Popup blocked. Please allow popups for this site to print the receipt.");
      return;
    }

    const printCSS = `
      body{font-family: Inter, -apple-system, 'Segoe UI', Roboto, Arial; color:#111; padding:20px;}
      .receipt{max-width:800px;margin:0 auto;border:1px solid #e9e9e9;padding:24px;border-radius:8px;}
      .top {display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;}
      .brand {display:flex;gap:12px;align-items:center;}
      .brand .logo {width:56px;height:56px;border-radius:10px;background:linear-gradient(135deg,#e94b4b,#e64a4a);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:20px;}
      .meta {text-align:right;font-size:13px;color:#374151;}
      .items table{width:100%;border-collapse:collapse;margin-top:12px;}
      .items th{ text-align:left;padding:10px 0;border-bottom:1px solid #eee;color:#6b7280;font-weight:700}
      .items td{padding:12px 0;border-bottom:1px dashed #f1f1f1}
      .total {display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:10px;border-top:1px solid #eee;font-weight:700;font-size:16px;}
      .note {margin-top:14px;color:#6b7280;font-size:13px;}
    `;

    const itemsHtml = r.items
      .map(
        (it) => `
      <tr>
        <td style="padding:8px 0">${escapeHtml(it.name)}</td>
        <td style="padding:8px 0;text-align:center">${it.qty || 1}</td>
        <td style="padding:8px 0;text-align:right">₹${formatNumber(it.price)}</td>
      </tr>`
      )
      .join("");

    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Receipt - ${escapeHtml(r.receiptNumber)}</title>
        <style>${printCSS}</style>
      </head>
      <body>
        <div class="receipt">
          <div class="top">
            <div class="brand">
              <div class="logo">YT</div>
              <div>
                <div style="font-weight:800;font-size:18px">${escapeHtml(r.company)}</div>
                <div style="font-size:13px;color:#6b7280">${escapeHtml(r.companyAddress)}</div>
              </div>
            </div>
            <div class="meta">
              <div>Receipt: <strong>${escapeHtml(String(r.receiptNumber))}</strong></div>
              <div>Txn ID: <strong>${escapeHtml(String(r.txnid))}</strong></div>
              <div>Date: ${escapeHtml(String(r.date))}</div>
              <div>Customer: ${escapeHtml(String(r.customerName))}</div>
            </div>
          </div>

          <div class="items">
            <table>
              <thead>
                <tr><th>Description</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th></tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
          </div>

          <div class="total">
            <div>Total</div>
            <div>₹${formatNumber(r.total)}</div>
          </div>

          <div class="note">${escapeHtml(r.note)}</div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 450);
  };

  const downloadHtml = () => {
    const r = buildReceipt();
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Receipt ${escapeHtml(r.receiptNumber)}</title></head><body>${escapeHtmlJson(buildReceipt())}</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt_${r.receiptNumber}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadJson = () => {
    const r = buildReceipt();
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt_${r.receiptNumber}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  function formatNumber(v) {
    if (v === "—" || v === undefined || v === null) return "—";
    const n = Number(v);
    if (isNaN(n)) return String(v);
    return n.toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 0 });
  }
  function escapeHtml(str) {
    if (str === undefined || str === null) return "";
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
  function escapeHtmlJson(obj) {
    return "<pre>" + escapeHtml(JSON.stringify(obj, null, 2)) + "</pre>";
  }

  const r = buildReceipt();

  return (
    <div className="ps-page">
      <div className="ps-card" role="main" aria-live="polite">
        <div className="ps-left">
          <div className="ps-badge">✅</div>
          <h1 className="ps-title">Payment Successful</h1>
          <p className="ps-sub">Thank you — your payment was processed successfully.</p>

          <div className="ps-meta">
            <div className="meta-row">
              <div className="meta-label">Transaction ID</div>
              <div className="meta-value">{txnid || "—"}</div>
            </div>
            <div className="meta-row">
              <div className="meta-label">Order / Receipt</div>
              <div className="meta-value">{r.receiptNumber}</div>
            </div>
            <div className="meta-row">
              <div className="meta-label">Amount</div>
              <div className="meta-value">₹{formatNumber(r.total)}</div>
            </div>
            <div className="meta-row">
              <div className="meta-label">Date</div>
              <div className="meta-value">{r.date}</div>
            </div>
            <div className="meta-row">
              <div className="meta-label">Customer</div>
              <div className="meta-value">{r.customerName}</div>
            </div>
          </div>

          <div className="ps-actions">
            <button className="btn primary" onClick={printReceipt}>
              Print / Save as PDF
            </button>
            <button className="btn" onClick={downloadHtml}>
              Download Receipt (HTML)
            </button>
            <button className="btn" onClick={downloadJson}>
              Download JSON
            </button>
          </div>

          <div className="ps-note">{r.note}</div>
          {error && <div className="ps-error">Note: {error}</div>}
          {loading && <div className="ps-loading">Loading order details…</div>}
        </div>

        <div className="ps-right" aria-hidden="true">
          <div className="ps-stamp">
            <div className="stamp-text">PAID</div>
          </div>
          <div className="ps-visual">
            <svg width="120" height="120" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path fill="#e94b4b" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1.2 6.8 4.6 4.6-5.6 5.6-2.4-2.4 3.4-3.4-2.2-2.2 2.2-2.2z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;