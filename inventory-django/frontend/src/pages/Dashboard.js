import React, { useEffect, useState } from "react";
import { getDashboard } from "../api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="loader">Loading…</div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your inventory at a glance</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card accent">
          <div className="stat-label">Total Products</div>
          <div className="stat-value orange">{data?.total_products ?? 0}</div>
          <div className="stat-change">in catalog</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Customers</div>
          <div className="stat-value">{data?.total_customers ?? 0}</div>
          <div className="stat-change">registered</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Orders</div>
          <div className="stat-value">{data?.total_orders ?? 0}</div>
          <div className="stat-change">total placed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock</div>
          <div className="stat-value">{data?.low_stock_products?.length ?? 0}</div>
          <div className="stat-change">need attention</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Low stock alerts</span>
          <span className="badge badge-orange">≤ 10 units</span>
        </div>
        {data?.low_stock_products?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✓</div>
            All products are well-stocked
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Stock</th></tr>
              </thead>
              <tbody>
                {data?.low_stock_products?.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td><span className="mono">{p.sku}</span></td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <span className={`stock-dot ${p.quantity <= 5 ? "dot-red" : "dot-orange"}`}></span>
                        <span style={{ fontWeight: 600, color: p.quantity <= 5 ? "var(--danger)" : "var(--orange)" }}>
                          {p.quantity}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
