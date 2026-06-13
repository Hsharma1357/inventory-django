import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);
  const [saving, setSaving] = useState(false);

  const load = () => {
    getOrders().then((r) => setOrders(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getCustomers().then((r) => setCustomers(r.data));
    getProducts().then((r) => setProducts(r.data));
  }, []);

  const addItem = () => setItems([...items, { product_id: "", quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: val };
    setItems(updated);
  };

  const handleCreate = async () => {
    if (!customerId) { toast.error("Select a customer"); return; }
    if (items.some((it) => !it.product_id)) { toast.error("Select a product for each item"); return; }
    if (items.some((it) => parseInt(it.quantity) < 1)) { toast.error("Quantity must be at least 1"); return; }
    setSaving(true);
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: items.map((it) => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })),
      });
      toast.success("Order placed successfully");
      setShowCreate(false);
      setCustomerId("");
      setItems([{ product_id: "", quantity: 1 }]);
      load();
      getProducts().then((r) => setProducts(r.data));
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error placing order");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await deleteOrder(id);
      toast.success("Order cancelled");
      load();
      getProducts().then((r) => setProducts(r.data));
    } catch (e) {
      toast.error("Error cancelling order");
    }
  };

  const openDetail = async (id) => {
    const r = await getOrder(id);
    setShowDetail(r.data);
  };

  const statusBadge = (s) => {
    if (s === "completed") return <span className="badge badge-green">Completed</span>;
    if (s === "cancelled") return <span className="badge badge-red">Cancelled</span>;
    return <span className="badge badge-orange">Pending</span>;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Track and manage customer orders</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New order</button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">{orders.length} orders</span>
        </div>
        {loading ? (
          <div className="loader">Loading…</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◈</div>
            No orders yet.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><span className="mono" style={{ color: "var(--text-dim)" }}>#{o.id}</span></td>
                    <td>{o.customer?.name ?? `Customer #${o.customer_id}`}</td>
                    <td><span className="mono">₹{parseFloat(o.total_amount).toFixed(2)}</span></td>
                    <td>{statusBadge(o.status)}</td>
                    <td style={{ color: "var(--text-dim)", fontSize: 12 }}>
                      {new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openDetail(o.id)}>View</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Cancel</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">New order</div>
            <div className="form-group" style={{ marginBottom: 18 }}>
              <label>Customer</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer…</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
              </select>
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 10 }}>Order items</div>
            {items.map((item, i) => (
              <div className="item-row" key={i}>
                <div className="form-group">
                  <label>Product</label>
                  <select value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)}>
                    <option value="">Select…</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} (stock: {p.quantity}) — ₹{p.price}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Qty</label>
                  <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(i, "quantity", e.target.value)} />
                </div>
                {items.length > 1 && (
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ marginBottom: 0, alignSelf: "flex-end" }}
                    onClick={() => removeItem(i)}
                  >✕</button>
                )}
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }} onClick={addItem}>+ Add item</button>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? "Placing…" : "Place order"}
              </button>
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-backdrop" onClick={() => setShowDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Order #{showDetail.id}</div>
            <div style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: "12px 14px", marginBottom: 18, fontSize: 13 }}>
              <div style={{ fontWeight: 500, marginBottom: 4 }}>{showDetail.customer?.name}</div>
              <div style={{ color: "var(--text-muted)" }}>{showDetail.customer?.email}</div>
              <div style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 4 }}>
                {new Date(showDetail.created_at).toLocaleString("en-IN")}
              </div>
            </div>
            <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Product", "Qty", "Unit price", "Subtotal"].map((h) => (
                    <th key={h} style={{ textAlign: h === "Product" ? "left" : "right", padding: "8px 0", color: "var(--text-dim)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.6px", borderBottom: "1px solid var(--border)", fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {showDetail.items.map((it) => (
                  <tr key={it.id}>
                    <td style={{ padding: "10px 0", borderBottom: "1px solid var(--border)", fontWeight: 500, color: "var(--text)" }}>{it.product?.name ?? `Product #${it.product_id}`}</td>
                    <td style={{ textAlign: "right", padding: "10px 0", borderBottom: "1px solid var(--border)", color: "var(--text-muted)" }}>{it.quantity}</td>
                    <td style={{ textAlign: "right", padding: "10px 0", borderBottom: "1px solid var(--border)" }} className="mono">₹{parseFloat(it.unit_price).toFixed(2)}</td>
                    <td style={{ textAlign: "right", padding: "10px 0", borderBottom: "1px solid var(--border)" }} className="mono">₹{(it.quantity * parseFloat(it.unit_price)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16, gap: 12, alignItems: "baseline" }}>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Total</span>
              <span style={{ fontSize: 20, fontWeight: 600, fontFamily: "var(--mono)", color: "var(--orange)" }}>
                ₹{parseFloat(showDetail.total_amount).toFixed(2)}
              </span>
            </div>
            <div className="form-actions" style={{ marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShowDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
