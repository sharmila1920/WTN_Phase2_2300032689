import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, Boxes, ClipboardList, UserCog, Plus, Download,
  AlertTriangle, Trash2, Edit3, RefreshCw, X, CheckCircle2, ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ORDER_STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function FarmerDashboardPage() {
  const { user, isFarmer } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', description: '', categoryId: '', pricePerKg: '85', unit: 'kg',
    availableStockKg: '100', organic: true, origin: '', farmName: '', imageUrl: '',
  });
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockQty, setRestockQty] = useState('50');
  const [ledgerTarget, setLedgerTarget] = useState(null);
  const [ledgerRows, setLedgerRows] = useState([]);

  const loadAll = async () => {
    if (!user || !isFarmer) return;
    setLoading(true);
    try {
      const [cats, dash, prods, inv, ords, prof] = await Promise.all([
        api.getCategories(),
        api.getFarmerDashboard().catch(() => null),
        api.getProducts({ farmerId: user.id }),
        api.getInventory({ farmerId: user.id }).catch(() => []),
        api.getFarmerOrders().catch(() => []),
        api.getMyFarmerProfile().catch(() => null),
      ]);
      setCategories(cats || []);
      setDashboard(dash);
      setProducts(prods || []);
      setInventory(inv || []);
      setOrders(ords || []);
      setProfile(prof);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [user]);

  if (!user || !isFarmer) {
    return (
      <div className="container page-section" style={{ textAlign: 'center' }}>
        <div className="card card-padded" style={{ maxWidth: 500, margin: '0 auto', padding: 40 }}>
          <h2 className="display-title" style={{ marginBottom: 8 }}>Farmer Hub Access Required</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>
            Sign in with a <strong>FARMER</strong> account (or register a new farmer) to manage listings, stock, orders &amp; sales analytics.
          </p>
          <Link to="/login" className="btn btn-primary">Sign In as Farmer</Link>
        </div>
      </div>
    );
  }

  const openNewProduct = (presetRice = false) => {
    setEditingProduct(null);
    const riceCat = categories.find((c) => c.slug === 'rice') || categories[0];
    setProductForm({
      name: presetRice ? 'Organic Rice' : '',
      description: presetRice ? 'Freshly harvested chemical-free organic rice sold directly from farm.' : '',
      categoryId: riceCat ? String(riceCat.id) : '',
      pricePerKg: presetRice ? '85' : '',
      unit: 'kg',
      availableStockKg: presetRice ? '100' : '50',
      organic: true,
      origin: profile?.location || user.location || 'Thanjavur, Tamil Nadu',
      farmName: profile?.farmName || `${user.fullName}'s Farm`,
      imageUrl: presetRice ? 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80' : '',
    });
    setShowProductModal(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      description: p.description || '',
      categoryId: String(p.categoryId),
      pricePerKg: String(p.pricePerKg),
      unit: p.unit || 'kg',
      availableStockKg: String(p.availableStockKg),
      organic: p.organic,
      origin: p.origin || '',
      farmName: p.farmName || '',
      imageUrl: p.imageUrl || '',
    });
    setShowProductModal(true);
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        categoryId: Number(productForm.categoryId),
        pricePerKg: Number(productForm.pricePerKg),
        availableStockKg: Number(productForm.availableStockKg),
      };
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        showToast('Listing updated successfully');
      } else {
        await api.createProduct(payload);
        showToast('New agricultural product listed & synced to inventory!');
      }
      setShowProductModal(false);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.deleteProduct(id);
      showToast('Product removed from marketplace');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitRestock = async (e) => {
    e.preventDefault();
    try {
      await api.restockProduct(restockTarget.productId, {
        quantityKg: Number(restockQty),
        note: 'Replenished via Farmer Dashboard',
      });
      showToast(`Restocked +${restockQty} kg for ${restockTarget.productName}`);
      setRestockTarget(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openLedger = async (inv) => {
    setLedgerTarget(inv);
    try {
      const rows = await api.getInventoryLedger(inv.productId);
      setLedgerRows(rows || []);
    } catch {
      setLedgerRows([]);
    }
  };

  const advanceOrder = async (order, nextStatus) => {
    try {
      await api.updateOrderStatus(order.id, { status: nextStatus });
      showToast(`Order ${order.orderNumber} → ${nextStatus}`);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await api.updateMyFarmerProfile({
        farmName: profile.farmName,
        ownerName: profile.ownerName,
        phone: profile.phone,
        location: profile.location,
        state: profile.state,
        farmSizeAcres: profile.farmSizeAcres ? Number(profile.farmSizeAcres) : null,
        farmingPractice: profile.farmingPractice,
        certification: profile.certification,
        bio: profile.bio,
        upiId: profile.upiId,
      });
      setProfile(updated);
      showToast('Farm profile saved!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const exportCsv = () => {
    const header = 'OrderNumber,Buyer,Status,PaymentStatus,TotalAmount,CreatedAt\n';
    const rows = orders.map((o) =>
      `${o.orderNumber},"${o.buyerName}",${o.status},${o.paymentStatus},${o.totalAmount},${o.createdAt}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agridirect-sales-report-${user.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sales CSV report downloaded');
  };

  const stockChartData = inventory.map((i) => ({
    name: i.productName.split(' ').slice(0, 2).join(' '),
    available: Number(i.availableQuantityKg),
    sold: Number(i.soldQuantityKg),
  }));

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <span className="pill pill-green" style={{ marginBottom: 8 }}>Farmer Command Center</span>
          <h1 className="display-title" style={{ fontSize: '2.1rem' }}>
            {profile?.farmName || `${user.fullName}'s Farm`}
          </h1>
          <p style={{ color: 'var(--ink-muted)' }}>Manage harvests, stock levels, incoming orders &amp; sales reports</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-amber btn-sm" onClick={() => openNewProduct(true)}>
            <Plus size={15} /> Quick List: 100 kg Organic Rice
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => openNewProduct(false)}>
            <Plus size={15} /> Add Listing
          </button>
          <button className="btn btn-outline btn-sm" onClick={loadAll}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'overview', label: 'Sales & Reports', icon: LayoutDashboard },
          { id: 'listings', label: `My Listings (${products.length})`, icon: Package },
          { id: 'inventory', label: `Inventory & Alerts (${inventory.filter((i) => i.lowStock).length})`, icon: Boxes },
          { id: 'orders', label: `Incoming Orders (${orders.length})`, icon: ClipboardList },
          { id: 'profile', label: 'Farm Profile', icon: UserCog },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {loading && <div className="card card-padded" style={{ marginBottom: 20 }}>Syncing microservices data...</div>}

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div style={{ display: 'grid', gap: 22 }}>
          <div className="grid-kpis">
            <div className="card card-padded">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>TOTAL REVENUE</div>
              <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--green-900)', marginTop: 4 }}>
                ₹{Number(dashboard?.totalRevenue || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="card card-padded">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>TOTAL ORDERS</div>
              <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 4 }}>{dashboard?.totalOrders ?? orders.length}</div>
            </div>
            <div className="card card-padded">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>VOLUME SOLD</div>
              <div style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 4 }}>{Number(dashboard?.totalKgSold || 0)} kg</div>
            </div>
            <div className="card card-padded">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>INVENTORY VALUE</div>
              <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--amber-700)', marginTop: 4 }}>
                ₹{Number(dashboard?.inventoryValue || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="card card-padded">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>LOW STOCK ALERTS</div>
              <div style={{ fontSize: '1.9rem', fontWeight: 800, color: (dashboard?.lowStockCount || 0) > 0 ? 'var(--red-600)' : 'var(--green-700)', marginTop: 4 }}>
                {dashboard?.lowStockCount ?? inventory.filter((i) => i.lowStock).length}
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card card-padded">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3>Revenue by Category</h3>
                <button className="btn btn-outline btn-sm" onClick={exportCsv}><Download size={14} /> Export CSV</button>
              </div>
              {dashboard?.revenueByCategory?.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={dashboard.revenueByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4ded0" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                    <Bar dataKey="revenue" fill="#166534" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 220, display: 'grid', placeItems: 'center', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                  No sales recorded yet. Place an order to populate live revenue charts!
                </div>
              )}
            </div>

            <div className="card card-padded">
              <h3 style={{ marginBottom: 14 }}>Stock vs Sold (kg)</h3>
              {stockChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={stockChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4ded0" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="available" name="Available kg" fill="#15803d" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="sold" name="Sold kg" fill="#d97706" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 220, display: 'grid', placeItems: 'center', color: 'var(--ink-muted)' }}>
                  Add listings to visualize inventory levels.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LISTINGS TAB */}
      {tab === 'listings' && (
        <div className="card card-padded table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Sold</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>No listings yet. Click "Quick List: 100 kg Organic Rice" above to get started!</td></tr>
              ) : products.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong><div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{p.origin}</div></td>
                  <td>{p.categoryName}</td>
                  <td><strong>₹{Number(p.pricePerKg).toFixed(2)}</strong>/{p.unit}</td>
                  <td>{p.availableStockKg} kg</td>
                  <td>{p.soldQuantityKg} kg</td>
                  <td>{p.organic ? <span className="pill pill-green">Organic</span> : <span className="pill pill-neutral">Standard</span>}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEditProduct(p)}><Edit3 size={13} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(p.id)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* INVENTORY TAB */}
      {tab === 'inventory' && (
        <div className="card card-padded table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Available</th>
                <th>Reserved</th>
                <th>Sold</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>No inventory records found.</td></tr>
              ) : inventory.map((inv) => (
                <tr key={inv.id}>
                  <td><strong>{inv.productName}</strong><div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>Threshold: {inv.lowStockThresholdKg} kg</div></td>
                  <td><strong>{inv.availableQuantityKg} kg</strong></td>
                  <td>{inv.reservedQuantityKg} kg</td>
                  <td>{inv.soldQuantityKg} kg</td>
                  <td>
                    {inv.lowStock ? (
                      <span className="pill pill-amber"><AlertTriangle size={12} /> Low Stock</span>
                    ) : (
                      <span className="pill pill-green"><CheckCircle2 size={12} /> Healthy</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => { setRestockTarget(inv); setRestockQty('50'); }}>+ Restock</button>
                      <button className="btn btn-outline btn-sm" onClick={() => openLedger(inv)}>Ledger</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div style={{ display: 'grid', gap: 16 }}>
          {orders.length === 0 ? (
            <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
              No incoming buyer orders yet.
            </div>
          ) : orders.map((order) => {
            const idx = ORDER_STEPS.indexOf(order.status);
            const nextStatus = idx >= 0 && idx < ORDER_STEPS.length - 1 ? ORDER_STEPS[idx + 1] : null;
            return (
              <div key={order.id} className="card card-padded">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong>{order.orderNumber}</strong>
                      <span className="pill pill-amber">{order.status.replaceAll('_', ' ')}</span>
                      <span className="pill pill-green">Payment: {order.paymentStatus}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                      Buyer: <strong>{order.buyerName}</strong> ({order.buyerRole}) • {order.deliveryAddress}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-900)' }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</div>
                    {nextStatus && order.status !== 'CANCELLED' && (
                      <button className="btn btn-primary btn-sm" style={{ marginTop: 6 }} onClick={() => advanceOrder(order, nextStatus)}>
                        Mark {nextStatus.replaceAll('_', ' ')} <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                  {order.items?.map((i) => `${i.productName} (${i.quantityKg} kg)`).join(' • ')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PROFILE TAB */}
      {tab === 'profile' && profile && (
        <form className="card card-padded" onSubmit={saveProfile} style={{ maxWidth: 740, display: 'grid', gap: 16 }}>
          <h3>Farmer Profile Management</h3>
          <div className="grid-2">
            <div className="field"><label>Farm Name</label><input className="input" required value={profile.farmName || ''} onChange={(e) => setProfile({ ...profile, farmName: e.target.value })} /></div>
            <div className="field"><label>Owner Name</label><input className="input" value={profile.ownerName || ''} onChange={(e) => setProfile({ ...profile, ownerName: e.target.value })} /></div>
            <div className="field"><label>Location / District</label><input className="input" value={profile.location || ''} onChange={(e) => setProfile({ ...profile, location: e.target.value })} /></div>
            <div className="field"><label>State</label><input className="input" value={profile.state || ''} onChange={(e) => setProfile({ ...profile, state: e.target.value })} /></div>
            <div className="field"><label>Farm Size (acres)</label><input type="number" step="0.5" className="input" value={profile.farmSizeAcres || ''} onChange={(e) => setProfile({ ...profile, farmSizeAcres: e.target.value })} /></div>
            <div className="field">
              <label>Farming Practice</label>
              <select className="select" value={profile.farmingPractice || 'ORGANIC'} onChange={(e) => setProfile({ ...profile, farmingPractice: e.target.value })}>
                <option value="ORGANIC">Organic</option>
                <option value="NATURAL">Natural</option>
                <option value="CONVENTIONAL">Conventional</option>
              </select>
            </div>
            <div className="field"><label>Certification</label><input className="input" value={profile.certification || ''} onChange={(e) => setProfile({ ...profile, certification: e.target.value })} /></div>
            <div className="field"><label>UPI ID (for direct payouts)</label><input className="input" value={profile.upiId || ''} onChange={(e) => setProfile({ ...profile, upiId: e.target.value })} /></div>
          </div>
          <div className="field"><label>Farm Bio</label><textarea className="textarea" value={profile.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /></div>
          <div><button type="submit" className="btn btn-primary">Save Farm Profile</button></div>
        </form>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={submitProduct} style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{editingProduct ? 'Edit Listing' : 'Add Agricultural Product'}</h3>
              <button type="button" className="icon-btn" onClick={() => setShowProductModal(false)}><X size={16} /></button>
            </div>
            <div className="field"><label>Product Name</label><input className="input" required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} /></div>
            <div className="grid-2">
              <div className="field">
                <label>Category</label>
                <select className="select" required value={productForm.categoryId} onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="field"><label>Price per kg (₹)</label><input type="number" step="0.5" min="1" required className="input" value={productForm.pricePerKg} onChange={(e) => setProductForm({ ...productForm, pricePerKg: e.target.value })} /></div>
              <div className="field"><label>Available Stock (kg)</label><input type="number" min="0" required className="input" value={productForm.availableStockKg} onChange={(e) => setProductForm({ ...productForm, availableStockKg: e.target.value })} /></div>
              <div className="field"><label>Origin</label><input className="input" value={productForm.origin} onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })} /></div>
            </div>
            <div className="field"><label>Description</label><textarea className="textarea" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} /></div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', fontWeight: 600 }}>
              <input type="checkbox" checked={productForm.organic} onChange={(e) => setProductForm({ ...productForm, organic: e.target.checked })} />
              Certified Organic Harvest
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowProductModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingProduct ? 'Save Changes' : 'Publish Listing'}</button>
            </div>
          </form>
        </div>
      )}

      {/* Restock Modal */}
      {restockTarget && (
        <div className="modal-backdrop">
          <form className="modal-card" style={{ maxWidth: 420, display: 'grid', gap: 14 }} onSubmit={submitRestock}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Restock Inventory</h3>
              <button type="button" className="icon-btn" onClick={() => setRestockTarget(null)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              Adding stock to <strong>{restockTarget.productName}</strong> (currently {restockTarget.availableQuantityKg} kg available).
            </p>
            <div className="field"><label>Add Quantity (kg)</label><input type="number" min="1" required className="input" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} /></div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setRestockTarget(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Restock</button>
            </div>
          </form>
        </div>
      )}

      {/* Ledger Modal */}
      {ledgerTarget && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>Audit Ledger: {ledgerTarget.productName}</h3>
              <button className="icon-btn" onClick={() => setLedgerTarget(null)}><X size={16} /></button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Action</th><th>Delta</th><th>Reference</th><th>Time</th></tr></thead>
                <tbody>
                  {ledgerRows.map((row) => (
                    <tr key={row.id}>
                      <td><span className="pill pill-neutral">{row.action}</span></td>
                      <td style={{ fontWeight: 700, color: Number(row.quantityChangeKg) >= 0 ? 'var(--green-800)' : 'var(--red-600)' }}>
                        {Number(row.quantityChangeKg) >= 0 ? `+${row.quantityChangeKg}` : row.quantityChangeKg} kg
                      </td>
                      <td>{row.referenceId}</td>
                      <td style={{ fontSize: '0.78rem' }}>{new Date(row.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
