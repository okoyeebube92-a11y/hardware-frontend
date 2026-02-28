import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Package, Activity, Plus, Zap, ArrowLeft, Store, TrendingUp, Box, LogOut, Send } from 'lucide-react';

export default function RetailerDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/retailer/auth');
        }
    }, [user, navigate]);

    if (!user) return null;

    const [activeTab, setActiveTab] = useState('inventory');

    const [products, setProducts] = useState([]);
    const [activity, setActivity] = useState([]);
    const [topBuyers, setTopBuyers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formMsg, setFormMsg] = useState(null); // { type: 'success'|'error', text }

    // Form State
    const [productName, setProductName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');

    // News Form State
    const [newsTitle, setNewsTitle] = useState('');
    const [newsContent, setNewsContent] = useState('');

    const loadData = async () => {
        setLoading(true);
        try {
            const [prodRes, actRes, topRes] = await Promise.all([
                api.get(`/retailer/products?retailer_id=${user.id}`),
                api.get(`/retailer/activity?retailer_id=${user.id}`),
                api.get(`/retailer/top-buyers?retailer_id=${user.id}`),
            ]);
            setProducts(prodRes.data);
            setActivity(actRes.data);
            setTopBuyers(topRes.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const handleAdjustStock = async (retailerProductId, newStock) => {
        if (newStock < 0) return;
        try {
            await api.patch(`/retailer/products/${retailerProductId}`, {
                stock: newStock,
            });
            loadData();
        } catch (err) {
            console.error('Failed to update stock', err);
        }
    };

    const handleDeleteProduct = async (retailerProductId) => {
        const confirmDelete = window.confirm('Remove this listing from your catalog?');
        if (!confirmDelete) return;
        try {
            await api.delete(`/retailer/products/${retailerProductId}`);
            loadData();
        } catch (err) {
            console.error('Failed to delete listing', err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setFormMsg(null);
        try {
            await api.post('/retailer/products', {
                retailer_id: user.id,
                product_name: productName,
                description,
                price: parseFloat(price),
                stock: parseInt(stock, 10)
            });
            setFormMsg({ type: 'success', text: 'Product saved successfully!' });
            setProductName('');
            setDescription('');
            setPrice('');
            setStock('');
            loadData();
        } catch (err) {
            console.error(err);
            setFormMsg({ type: 'error', text: 'Failed to save product. Please try again.' });
        }
    };

    const handleSendNews = async (e) => {
        e.preventDefault();
        setFormMsg(null);
        try {
            await api.post('/news', {
                retailer_id: user.id,
                title: newsTitle,
                content: newsContent
            });
            setFormMsg({ type: 'success', text: 'News sent to all buyers successfully!' });
            setNewsTitle('');
            setNewsContent('');
        } catch (err) {
            console.error(err);
            setFormMsg({ type: 'error', text: 'Failed to send news. Please try again.' });
        }
    };

    const totalRevenue = activity.reduce((sum, a) => sum + parseFloat(a.price_paid || 0), 0);

    return (
        <div className="rd-wrapper">
            <div className="rd-glow-blob blob-1"></div>
            <div className="rd-glow-blob blob-2"></div>
            {/* Sidebar */}
            <aside className="rd-sidebar">
                <div className="rd-logo">
                    <img src="/logo.jpeg" alt="OptiSource" className="rd-logo-img" />
                </div>

                <nav className="rd-nav">
                    <button
                        onClick={() => setActiveTab('inventory')}
                        className={`rd-nav-btn ${activeTab === 'inventory' ? 'active' : ''}`}
                    >
                        <Package size={19} /> Manage Inventory
                    </button>
                    <button
                        onClick={() => setActiveTab('activity')}
                        className={`rd-nav-btn ${activeTab === 'activity' ? 'active' : ''}`}
                    >
                        <Activity size={19} />
                        Customer Activity
                        {activity.length > 0 && (
                            <span className="rd-nav-badge">{activity.length}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('news')}
                        className={`rd-nav-btn ${activeTab === 'news' ? 'active' : ''}`}
                    >
                        <Send size={19} />
                        Send News
                    </button>
                </nav>

                <div className="rd-sidebar-bottom">
                    <button onClick={() => navigate('/')} className="rd-home-btn">
                        <ArrowLeft size={17} /> Back to Home
                    </button>
                    <div className="rd-user-block">
                        <div className="rd-avatar">{user.name[0]}</div>
                        <div className="rd-user-text">
                            <span className="rd-username">{user.name}</span>
                            <span className="rd-user-role">Retailer Account</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <main className="rd-main">
                {/* Header */}
                <header className="rd-header">
                    <div>
                        <h1 className="rd-page-title">
                            {activeTab === 'inventory' ? 'Product Catalog' : activeTab === 'activity' ? 'Customer Activity' : 'Send News to Buyers'}
                        </h1>
                        <p className="rd-page-sub">{user.name} · Supplier Portal</p>
                    </div>
                    <div className="rd-header-stats">
                        <div className="rd-stat-card">
                            <Box size={18} className="rd-stat-icon" />
                            <div>
                                <span className="rd-stat-label">Active SKUs</span>
                                <span className="rd-stat-val">{products.length}</span>
                            </div>
                        </div>
                        <div className="rd-stat-card">
                            <TrendingUp size={18} className="rd-stat-icon green" />
                            <div>
                                <span className="rd-stat-label">Total Revenue</span>
                                <span className="rd-stat-val green">${totalRevenue.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="rd-stat-card">
                            <Store size={18} className="rd-stat-icon purple" />
                            <div>
                                <span className="rd-stat-label">Recent Sales</span>
                                <span className="rd-stat-val purple">{activity.length}</span>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="rd-content">
                    {/* ── INVENTORY TAB ── */}
                    {activeTab === 'inventory' && (
                        <div className="rd-inventory-grid">
                            {/* Form */}
                            <div className="rd-card rd-form-card">
                                <h2 className="rd-card-title">
                                    <Plus size={18} /> Add / Update Listing
                                </h2>

                                {formMsg && (
                                    <div className={`rd-alert ${formMsg.type}`}>
                                        {formMsg.text}
                                    </div>
                                )}

                                <form onSubmit={handleAddProduct} className="rd-form">
                                    <div className="rd-field">
                                        <label>Product Name (Global SKU)</label>
                                        <input
                                            required
                                            type="text"
                                            value={productName}
                                            onChange={e => setProductName(e.target.value)}
                                            placeholder="e.g. NVIDIA RTX 5090"
                                        />
                                    </div>
                                    <div className="rd-field">
                                        <label>Description <span className="optional">(Optional)</span></label>
                                        <textarea
                                            value={description}
                                            onChange={e => setDescription(e.target.value)}
                                            placeholder="Hardware specs, condition, warranty..."
                                            rows={3}
                                        />
                                    </div>
                                    <div className="rd-field-row">
                                        <div className="rd-field">
                                            <label>Your Price ($)</label>
                                            <input
                                                required
                                                type="number"
                                                step="0.01"
                                                value={price}
                                                onChange={e => setPrice(e.target.value)}
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <div className="rd-field">
                                            <label>Stock Qty</label>
                                            <input
                                                required
                                                type="number"
                                                value={stock}
                                                onChange={e => setStock(e.target.value)}
                                                placeholder="100"
                                            />
                                        </div>
                                    </div>
                                    <button type="submit" className="rd-submit-btn">
                                        <Plus size={16} /> Save Listing
                                    </button>
                                </form>
                            </div>

                            {/* Table */}
                            <div className="rd-card">
                                <h2 className="rd-card-title">
                                    <Package size={18} /> Your Active Catalog
                                </h2>
                                {loading ? (
                                    <div className="rd-loader">Loading catalog...</div>
                                ) : products.length === 0 ? (
                                    <div className="rd-empty">
                                        <Box size={48} />
                                        <p>No products listed yet.</p>
                                        <span>Add your first SKU using the form.</span>
                                    </div>
                                ) : (
                                    <div className="rd-table-wrapper">
                                        <table className="rd-table">
                                            <thead>
                                                <tr>
                                                    <th>Product</th>
                                                    <th>Description</th>
                                                    <th>Price</th>
                                                    <th>Stock</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {products.map(p => (
                                                    <tr key={p.retailer_product_id}>
                                                        <td className="td-name">{p.name}</td>
                                                        <td className="td-desc">{p.description || '—'}</td>
                                                        <td className="td-price">${parseFloat(p.price).toLocaleString()}</td>
                                                        <td>
                                                            <span className={`rd-badge ${parseInt(p.stock) < 10 ? 'low' : ''}`}>
                                                                {p.stock} units
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="rd-stock-actions">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAdjustStock(p.retailer_product_id, parseInt(p.stock, 10) - 1)}
                                                                    disabled={parseInt(p.stock, 10) <= 0}
                                                                >
                                                                    -1
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAdjustStock(p.retailer_product_id, parseInt(p.stock, 10) + 1)}
                                                                >
                                                                    +1
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="rd-delete-btn"
                                                                    onClick={() => handleDeleteProduct(p.retailer_product_id)}
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── ACTIVITY TAB ── */}
                            {activeTab === 'activity' && (
                                <div className="rd-activity-grid">
                                    <div className="rd-card">
                                        <h2 className="rd-card-title">
                                            <Activity size={18} /> Recent Buyer Purchases
                                        </h2>
                                        {loading ? (
                                            <div className="rd-loader">Loading activity...</div>
                                        ) : activity.length === 0 ? (
                                            <div className="rd-empty">
                                                <Activity size={48} />
                                                <p>No purchases recorded yet.</p>
                                                <span>Sales will appear here once buyers complete orders.</span>
                                            </div>
                                        ) : (
                                            <div className="rd-activity-list">
                                                {activity.map(act => (
                                                    <div key={act.id} className="rd-activity-row">
                                                        <div className="act-icon-wrap">
                                                            <Package size={18} />
                                                        </div>
                                                        <div className="act-details">
                                                            <h4>{act.product_name}</h4>
                                                            <p className="act-primary">
                                                                <span className="act-buyer">{act.buyer_name}</span>
                                                            </p>
                                                            {act.buyer_phone && (
                                                                <p className="act-secondary">
                                                                    <span className="act-phone">{act.buyer_phone}</span>
                                                                    {act.buyer_email && (
                                                                        <span className="act-email"> · {act.buyer_email}</span>
                                                                    )}
                                                                </p>
                                                            )}
                                                            {!act.buyer_phone && act.buyer_email && (
                                                                <p className="act-secondary">
                                                                    <span className="act-email">{act.buyer_email}</span>
                                                                </p>
                                                            )}
                                                            <p className="act-date">
                                                                {new Date(act.created_at).toLocaleString()}
                                                            </p>
                                                        </div>
                                                        <div className="act-amount">
                                                            +${parseFloat(act.price_paid).toLocaleString()}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="rd-card rd-top-buyers-card">
                                        <h2 className="rd-card-title">
                                            <TrendingUp size={18} /> Top Buyers
                                        </h2>
                                        {loading ? (
                                            <div className="rd-loader">Loading buyers...</div>
                                        ) : topBuyers.length === 0 ? (
                                            <div className="rd-empty">
                                                <Store size={32} />
                                                <p>No buyer history yet.</p>
                                                <span>Your most valuable customers will appear here.</span>
                                            </div>
                                        ) : (
                                            <div className="rd-top-buyers-list">
                                                {topBuyers.map((buyer, idx) => (
                                                    <div key={buyer.buyer_id} className="rd-top-buyer-row">
                                                        <div className="rd-top-buyer-rank">#{idx + 1}</div>
                                                        <div className="rd-top-buyer-details">
                                                            <span className="rd-top-buyer-name">{buyer.buyer_name}</span>
                                                            <span className="rd-top-buyer-meta">
                                                                {buyer.buyer_phone && `${buyer.buyer_phone} · `}
                                                                {buyer.orders_count} orders
                                                            </span>
                                                        </div>
                                                        <div className="rd-top-buyer-spend">
                                                            ${parseFloat(buyer.total_spend || 0).toLocaleString()}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                    {/* ── NEWS TAB ── */}
                    {activeTab === 'news' && (
                        <div className="rd-news-grid">
                            <div className="rd-card rd-news-form-card">
                                <h2 className="rd-card-title">
                                    <Send size={18} /> Send News to Buyers
                                </h2>
                                <p className="rd-news-desc">
                                    Send important updates, promotions, or announcements to all buyers. They will receive a notification on their dashboard.
                                </p>

                                {formMsg && (
                                    <div className={`rd-alert ${formMsg.type}`}>
                                        {formMsg.text}
                                    </div>
                                )}

                                <form onSubmit={handleSendNews} className="rd-form">
                                    <div className="rd-field">
                                        <label>News Title</label>
                                        <input
                                            required
                                            type="text"
                                            value={newsTitle}
                                            onChange={e => setNewsTitle(e.target.value)}
                                            placeholder="e.g., Special Discount Offer!"
                                        />
                                    </div>
                                    <div className="rd-field">
                                        <label>News Content</label>
                                        <textarea
                                            required
                                            rows="6"
                                            value={newsContent}
                                            onChange={e => setNewsContent(e.target.value)}
                                            placeholder="Write your news or announcement here..."
                                            className="rd-textarea"
                                        />
                                    </div>
                                    <button type="submit" className="rd-submit-btn rd-send-news-btn">
                                        <Send size={16} /> Send to All Buyers
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }

                .rd-wrapper {
                    display: grid;
                    grid-template-columns: 260px 1fr;
                    height: 100vh;
                    background: #ffffff;
                    color: #1e293b;
                    font-family: 'Inter', system-ui, sans-serif;
                    overflow: hidden;
                }

                /* ── SIDEBAR ── */
                .rd-wrapper {
                    display: grid;
                    grid-template-columns: 260px 1fr;
                    height: 100vh;
                    background: #f8fafc;
                    position: relative;
                    overflow: hidden;
                }

                .rd-glow-blob {
                    position: absolute;
                    width: 700px;
                    height: 700px;
                    background: radial-gradient(circle, rgba(232, 168, 45, 0.03) 0%, transparent 70%);
                    z-index: 0;
                    pointer-events: none;
                    animation: rd-pulse 18s ease-in-out infinite;
                }

                .rd-glow-blob.blob-1 { top: -15%; right: -5%; }
                .rd-glow-blob.blob-2 { bottom: -15%; left: -5%; background: radial-gradient(circle, rgba(27, 54, 93, 0.03) 0%, transparent 70%); }

                @keyframes rd-pulse {
                    0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.4; }
                    50% { transform: scale(1.15) translate(-30px, 30px); opacity: 0.6; }
                }

                .rd-sidebar {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(20px);
                    border-right: 1px solid #e2e8f0;
                    display: flex;
                    flex-direction: column;
                    padding: 2rem 1.25rem;
                    gap: 0.5rem;
                    z-index: 10;
                }

                .rd-logo {
                    margin-bottom: 2.5rem;
                    display: flex;
                    justify-content: center;
                }
                .rd-logo-img { max-height: 120px; width: auto; }

                .rd-nav { display: flex; flex-direction: column; gap: 0.35rem; flex: 1; }

                .rd-nav-btn {
                    background: transparent;
                    border: none;
                    color: #64748b;
                    padding: 0.85rem 1rem;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    gap: 0.85rem;
                    cursor: pointer;
                    font-size: 0.9rem;
                    font-weight: 500;
                    transition: all 0.2s;
                    text-align: left;
                }
                .rd-nav-btn:hover { background: #f1f5f9; color: #0f172a; }
                .rd-nav-btn.active { background: #ffffff; color: var(--accent-secondary); border: 1px solid var(--border-color); box-shadow: 0 1px 2px rgba(0,0,0,0.05); }

                .rd-nav-badge {
                    margin-left: auto;
                    background: #fef3c7;
                    color: var(--accent-secondary);
                    font-size: 0.7rem;
                    font-weight: 700;
                    padding: 2px 7px;
                    border-radius: 20px;
                }

                .rd-sidebar-bottom {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    border-top: 1px solid var(--border-color);
                    padding-top: 1.25rem;
                    margin-top: auto;
                }

                .rd-home-btn {
                    background: #f8fafc;
                    border: 1px solid var(--border-color);
                    color: var(--text-muted);
                    padding: 0.7rem 1rem;
                    border-radius: 10px;
                    cursor: pointer;
                    font-size: 0.85rem;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 0.6rem;
                    transition: all 0.2s;
                    width: 100%;
                }
                .rd-home-btn:hover { background: #ffffff; color: var(--accent-primary); border-color: #cbd5e1; }

                .rd-user-block {
                    display: flex;
                    align-items: center;
                    gap: 0.85rem;
                }
                .rd-avatar {
                    width: 38px;
                    height: 38px;
                    border-radius: 10px;
                    background: #fef3c7;
                    color: var(--accent-secondary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    font-size: 1rem;
                }
                .rd-user-text { display: flex; flex-direction: column; }
                .rd-username { font-weight: 600; font-size: 0.88rem; color: var(--accent-primary); }
                .rd-user-role { font-size: 0.72rem; color: var(--text-muted); }

                /* ── MAIN ── */
                .rd-main { overflow-y: auto; background: #ffffff; }

                .rd-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    padding: 2.5rem 2.5rem 1.5rem;
                    border-bottom: 1px solid #f1f5f9;
                    gap: 1rem;
                }
                .rd-page-title { font-size: 1.75rem; font-weight: 700; color: var(--accent-primary); letter-spacing: -0.02em; }
                .rd-page-sub { color: var(--text-muted); font-size: 0.85rem; margin-top: 0.25rem; }

                .rd-header-stats { display: flex; gap: 1rem; }

                .rd-stat-card {
                    background: #ffffff;
                    border: 1px solid var(--border-color);
                    border-radius: 14px;
                    padding: 1rem 1.25rem;
                    display: flex;
                    align-items: center;
                    gap: 0.85rem;
                    min-width: 160px;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.03);
                }
                .rd-stat-icon { color: #94a3b8; }
                .rd-stat-icon.green { color: var(--success-color); }
                .rd-stat-icon.purple { color: #8b5cf6; }
                .rd-stat-label { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; margin-bottom: 0.1rem; display: block; }
                .rd-stat-val { font-size: 1.25rem; font-weight: 700; color: var(--accent-primary); display: block; }
                .rd-stat-val.green { color: var(--success-color); }
                .rd-stat-val.purple { color: #7c3aed; }

                /* Content */
                .rd-content { padding: 2rem 2.5rem; }

                .rd-inventory-grid {
                    display: grid;
                    grid-template-columns: 360px 1fr;
                    gap: 2rem;
                    align-items: start;
                }

                .rd-card {
                    background: #ffffff;
                    border: 1px solid var(--border-color);
                    border-radius: 16px;
                    padding: 1.75rem;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                }

                .rd-card-title {
                    display: flex;
                    align-items: center;
                    gap: 0.6rem;
                    font-size: 1.05rem;
                    font-weight: 600;
                    color: var(--accent-primary);
                    margin-bottom: 1.5rem;
                }

                /* Alert */
                .rd-alert {
                    padding: 0.75rem 1rem;
                    border-radius: 10px;
                    font-size: 0.85rem;
                    margin-bottom: 1.25rem;
                }
                .rd-alert.success { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
                .rd-alert.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }

                /* Form */
                .rd-form { display: flex; flex-direction: column; gap: 1.25rem; }

                .rd-field { display: flex; flex-direction: column; gap: 0.5rem; }
                .rd-field label { font-size: 0.8rem; font-weight: 600; color: #475569; }
                .rd-field .optional { font-weight: 400; color: #94a3b8; }

                .rd-field input,
                .rd-field textarea {
                    background: #ffffff;
                    border: 1px solid #d1d5db;
                    border-radius: 8px;
                    padding: 0.7rem 0.9rem;
                    color: var(--accent-primary);
                    font-size: 0.9rem;
                    outline: none;
                    transition: border-color 0.2s;
                }
                .rd-field input:focus,
                .rd-field textarea:focus { border-color: var(--accent-secondary); box-shadow: 0 0 0 3px rgba(232,168,45,0.1); }

                /* FIXED OVERLAPPING STOCK QTY SIZE */
                .rd-field-row { display: flex; gap: 1rem; }
                .rd-field-row .rd-field:first-child { flex: 2; }
                .rd-field-row .rd-field:last-child { flex: 1; min-width: 100px; }

                .rd-submit-btn {
                    background: var(--accent-primary);
                    color: #ffffff;
                    border: none;
                    padding: 0.85rem;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 0.9rem;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    transition: all 0.2s;
                    margin-top: 0.5rem;
                }
                .rd-submit-btn:hover { background: #334155; }

                /* Table */
                .rd-table-wrapper { overflow-x: auto; margin-top: -0.5rem; }
                .rd-table { width: 100%; border-collapse: collapse; }
                .rd-table th {
                    text-align: left;
                    padding: 1rem;
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    background: #f8fafc;
                }
                .rd-table td { padding: 1.1rem 1rem; border-bottom: 1px solid #f1f5f9; }
                .rd-table tbody tr:hover { background: #fcfcfd; }

                .td-name { font-weight: 600; color: var(--accent-primary); }
                .td-desc { color: var(--text-muted); font-size: 0.85rem; max-width: 240px; }
                .td-price { font-weight: 700; color: var(--success-color); }

                .rd-badge {
                    background: #eff6ff;
                    color: #2563eb;
                    padding: 3px 10px;
                    border-radius: 6px;
                    font-size: 0.75rem;
                    font-weight: 600;
                }
                .rd-badge.low { background: #fff1f2; color: #e11d48; }

                .rd-stock-actions {
                    display: flex;
                    gap: 0.4rem;
                    align-items: center;
                }
                .rd-stock-actions button {
                    border-radius: 6px;
                    border: 1px solid #e2e8f0;
                    padding: 4px 8px;
                    font-size: 0.75rem;
                    background: #f8fafc;
                    cursor: pointer;
                    color: #475569;
                }
                .rd-stock-actions button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .rd-stock-actions button:hover:not(:disabled) {
                    background: #e5e7eb;
                }
                .rd-delete-btn {
                    color: #b91c1c;
                    border-color: #fecaca;
                    background: #fef2f2;
                }
                .rd-delete-btn:hover:not(:disabled) {
                    background: #fee2e2;
                }

                /* Activity List */
                .rd-activity-grid {
                    display: grid;
                    grid-template-columns: 1.6fr 1fr;
                    gap: 1.5rem;
                }

                .rd-activity-list { display: flex; flex-direction: column; gap: 0.85rem; }
                .rd-activity-row {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1.1rem;
                    background: #ffffff;
                    border: 1px solid var(--border-color);
                    border-radius: 12px;
                    transition: all 0.2s;
                }
                .rd-activity-row:hover { border-color: #cbd5e1; transform: translateX(4px); }
                .act-icon-wrap {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    background: #f8fafc;
                    color: var(--text-muted);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .act-amount { font-size: 1.15rem; font-weight: 700; color: var(--success-color); }
                .act-details h4 { font-size: 0.95rem; font-weight: 600; color: var(--accent-primary); margin-bottom: 0.2rem; }
                .act-details p { font-size: 0.82rem; color: var(--text-muted); }
                .act-phone { color: #94a3b8; }

                .rd-top-buyers-card { align-self: flex-start; }
                .rd-top-buyers-list { display: flex; flex-direction: column; gap: 0.75rem; }
                .rd-top-buyer-row {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.75rem 0.5rem;
                    border-bottom: 1px solid #f1f5f9;
                }
                .rd-top-buyer-row:last-child { border-bottom: none; }
                .rd-top-buyer-rank {
                    width: 28px;
                    height: 28px;
                    border-radius: 999px;
                    background: #eff6ff;
                    color: #1d4ed8;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.8rem;
                    font-weight: 700;
                }
                .rd-top-buyer-details { flex: 1; display: flex; flex-direction: column; }
                .rd-top-buyer-name { font-size: 0.9rem; font-weight: 600; color: var(--accent-primary); }
                .rd-top-buyer-meta { font-size: 0.78rem; color: var(--text-muted); }
                .rd-top-buyer-spend { font-weight: 700; color: var(--accent-primary); font-size: 0.9rem; }

                .rd-empty { display: flex; flex-direction: column; align-items: center; padding: 4rem; color: #94a3b8; }
            `}</style>
        </div>
    );
}
