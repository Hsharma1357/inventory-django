import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api";

const EMPTY = { name: "", sku: "", price: "", quantity: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => {
    getProducts().then((r) => setProducts(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku, price: p.price, quantity: p.quantity });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.sku || form.price === "" || form.quantity === "") {
      toast.error("All fields are required"); return;
    }
    const payload = { ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
    setSaving(true);
    try {
      if (editing) {
        await updateProduct(editing.id, payload);
        toast.success("Product updated");
      } else {
        await createProduct(payload);
        toast.success("Product created");
      }
      setShowModal(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error saving product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      toast.success("Product deleted");
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error deleting product");
    }
  };

  const stockStatus = (qty) => {
    if (qty <= 5) return { cls: "dot-red", color: "var(--danger)" };
    if (qty <= 10) return { cls: "dot-orange", color: "var(--orange)" };
    return { cls: "dot-green", color: "var(--success)" };
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your product catalog</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add product</button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">{products.length} products</span>
        </div>
        {loading ? (
          <div className="loader">Loading…</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◫</div>
            No products yet. Add your first one!
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const s = stockStatus(p.quantity);
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td><span className="mono">{p.sku}</span></td>
                      <td><span className="mono">₹{parseFloat(p.price).toFixed(2)}</span></td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <span className={`stock-dot ${s.cls}`}></span>
                          <span style={{ fontWeight: 500, color: s.color }}>{p.quantity}</span>
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">{editing ? "Edit product" : "Add product"}</div>
            <div className="form-grid">
              <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                <label>Product name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Widget Pro" />
              </div>
              <div className="form-group">
                <label>SKU / Code</label>
                <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. WGT-001" />
              </div>
              <div className="form-group">
                <label>Price (₹)</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
              </div>
              <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                <label>Quantity in stock</label>
                <input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? "Saving…" : editing ? "Save changes" : "Create product"}
              </button>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
