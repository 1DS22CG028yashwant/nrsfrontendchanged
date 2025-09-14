import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Orders.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:4000";

/* Helpers (similar to previous extractor — keeps item display stable) */
function normalizeItem(it) {
  const name = it.productName || it.name || (it.product && it.product.name) || it.title || "Item";
  const qty = Number(it.quantity ?? it.qty ?? it.count ?? 1);
  const unitPrice = Number(it.pricePerUnit ?? it.price ?? it.unitPrice ?? it.mrp ?? (it.product && it.product.new_price) ?? 0);
  const totalPrice = Number(it.totalPrice ?? it.total ?? (unitPrice * qty));
  const image = it.image || (it.product && Array.isArray(it.product.images) && it.product.images[0]) || "/images/placeholder.png";
  return { name, qty, unitPrice, totalPrice, image, raw: it };
}

function extractItems(order) {
  if (!order) return [];
  if (Array.isArray(order.items) && order.items.length) return order.items.map(normalizeItem);
  if (order.raw && Array.isArray(order.raw.items) && order.raw.items.length) return order.raw.items.map(normalizeItem);
  if (Array.isArray(order.orderItems) && order.orderItems.length) return order.orderItems.map(normalizeItem);
  // fallback: empty
  return [];
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("auth-token") || null;

  async function fetchOrders(page = 1) {
    setErr(null);
    setLoading(true);
    try {
      if (!token) {
        setErr("Not authenticated. Please log in.");
        setOrders([]);
        setLoading(false);
        return;
      }
      const res = await axios.get(`${API_BASE}/allorders`, {
        headers: { "auth-token": token },
        params: { page, limit: 10 },
        timeout: 12000,
      });

      const { meta: m, orders: fetched } = res.data || {};
      setOrders(Array.isArray(fetched) ? fetched : []);
      setMeta(m || { page, limit: 10, total: (Array.isArray(fetched) ? fetched.length : 0), pages: 1 });
    } catch (error) {
      console.error("fetchOrders error:", error);
      if (error.response) setErr(error.response.data?.message || `Server ${error.response.status}`);
      else if (error.request) setErr("No response from server (CORS/network).");
      else setErr(error.message);
    } finally {
      setLoading(false);
      setSelectedOrderId(null); // clear selection on refresh
    }
  }

  useEffect(() => {
    fetchOrders(1);
    // eslint-disable-next-line
  }, []);

  const selectOrder = (id) => {
    setSelectedOrderId((prev) => (prev === id ? null : id));
  };

  const deleteSelected = async () => {
    if (!selectedOrderId) return;
    const confirmed = window.confirm("Delete this order permanently? This action cannot be undone.");
    if (!confirmed) return;

    const tokenLocal = localStorage.getItem("auth-token");
    if (!tokenLocal) {
      alert("You must be logged in to delete orders.");
      return;
    }

    try {
      setDeletingId(selectedOrderId);
      const res = await axios.delete(`${API_BASE}/api/orders/${selectedOrderId}`, {
        headers: { "auth-token": tokenLocal },
        timeout: 10000,
      });

      if (res.data && res.data.success) {
        // Refresh first page so UI still shows up to 10 latest orders
        await fetchOrders(1);
        alert("Order deleted.");
      } else {
        alert(res.data?.message || "Could not delete the order.");
      }
    } catch (err) {
      console.error("delete error", err);
      alert(err.response?.data?.message || err.message || "Server error while deleting.");
    } finally {
      setDeletingId(null);
      setSelectedOrderId(null);
    }
  };

  return (
    <div className="orders-root">
      <div className="orders-header">
        <h1>Your recent orders</h1>
        <div className="orders-actions">
          <button
            className="btn-danger"
            onClick={deleteSelected}
            disabled={!selectedOrderId || deletingId === selectedOrderId}
            title={!selectedOrderId ? "Select an order to delete" : "Delete selected order"}
          >
            {deletingId === selectedOrderId ? "Deleting..." : "Delete Selected"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="orders-list">
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="order-card skeleton" key={i}>
              <div className="order-head">
                <div className="s-line short shimmer" />
                <div className="s-line medium shimmer" />
              </div>
              <div className="s-items">
                <div className="s-line long shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : err ? (
        <div className="error-block">
          <div className="error-message">{err}</div>
          <div style={{ marginTop: 10 }}>
            <button className="btn-ghost" onClick={() => fetchOrders(1)}>Retry</button>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty">You haven't placed any orders yet.</div>
      ) : (
        <>
          <div className="orders-list">
            {orders.map((order) => {
              const items = extractSimpleItems(order);
              const isSelected = selectedOrderId === String(order._id);
              return (
                <article
                  className={`order-card selectable ${isSelected ? "selected" : ""}`}
                  key={order._id}
                  onClick={() => selectOrder(String(order._id))}
                >
                  <header className="order-head">
                    <div className="left-meta">
                      <div className="order-id">Order #{String(order._id).slice(-8)}</div>
                      <div className="order-meta">
                        <span className="muted">{new Date(order.createdAt || order.date || Date.now()).toLocaleString()}</span>
                        <span className={`status ${String(order.status || "pending").toLowerCase()}`}>{order.status || order.paymentStatus || "Pending"}</span>
                      </div>
                    </div>

                    <div className="order-total">₹ {Number(order.totalAmount || order.total || 0).toFixed(2)}</div>
                  </header>

                  <div className="order-items small">
                    {items.length ? (
                      items.slice(0, 3).map((it, idx) => (
                        <div className="order-item" key={idx}>
                          <img className="item-thumb" src={it.image} alt={it.name} onError={(e)=> e.target.src='/images/placeholder.png'} />
                          <div className="item-meta">
                            <div className="item-name">{it.name}</div>
                            <div className="item-sub muted">{it.qty} × ₹{Number(it.unitPrice).toFixed(2)}</div>
                          </div>
                          <div className="item-line-total">₹ {Number(it.totalPrice).toFixed(2)}</div>
                        </div>
                      ))
                    ) : (
                      <div className="muted">No structured items recorded.</div>
                    )}

                    {/* if more than 3 items, show small hint */}
                    {items.length > 3 && <div className="muted small">+{items.length - 3} more items</div>}
                  </div>

                  <footer className="order-footer compact">
                    <div className="left muted">Payment: {order.paymentMethod || order.paymentMode || "—"}</div>
                    <div className="right">
                      <button className="btn-ghost" onClick={(e) => { e.stopPropagation(); alert("Open order details (implement /orders/:id)"); }}>
                        View details
                      </button>
                    </div>
                  </footer>
                </article>
              );
            })}
          </div>

          <div className="orders-footer">
            <div className="meta">
              Showing {orders.length} most recent orders
            </div>
          </div>
        </>
      )}
    </div>
  );

  // ---------- local helpers ----------
  function extractSimpleItems(order) {
    // try normalized items first
    if (Array.isArray(order.items) && order.items.length) return order.items.map(normalizeItem);
    // raw
    if (order.raw && Array.isArray(order.raw.items) && order.raw.items.length) return order.raw.items.map(normalizeItem);
    if (Array.isArray(order.orderItems) && order.orderItems.length) return order.orderItems.map(normalizeItem);
    // attempt other common fields (productinfo parsing omitted here; keep simple)
    return [];
  }
}
