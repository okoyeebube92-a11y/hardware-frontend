import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Search, ShoppingCart, TrendingDown, History, Plus, Minus, Trash2, Zap, LayoutDashboard, BarChart3, ArrowLeft, Bell, Send } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function BuyerDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/buyer/auth');
        } else {
            loadNews();
            // Poll for new news every 30 seconds
            const interval = setInterval(loadNews, 30000);
            return () => clearInterval(interval);
        }
    }, [user, navigate]);

    if (!user) return null;

    const [search, setSearch] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [purchases, setPurchases] = useState([]);
    const [purchasesLoading, setPurchasesLoading] = useState(false);
    const [view, setView] = useState('search'); // 'search', 'cart', 'analytics', or 'news'
    const [news, setNews] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [newsLoading, setNewsLoading] = useState(false);

    const [cart, setCart] = useState([]);
    const [optimizationResult, setOptimizationResult] = useState(null);
    const [optimizing, setOptimizing] = useState(false);
    const [notification, setNotification] = useState(null);
    const [showInsights, setShowInsights] = useState(false);

    const showNotification = (text, type = 'success') => {
        setNotification({ text, type });
        setTimeout(() => setNotification(null), 4000);
    };

    const loadNews = async () => {
        setNewsLoading(true);
        try {
            const [newsRes, countRes] = await Promise.all([
                api.get(`/news?buyer_id=${user.id}`),
                api.get(`/news/unread-count?buyer_id=${user.id}`)
            ]);
            setNews(newsRes.data);
            setUnreadCount(countRes.data.unread_count);
        } catch (err) {
            console.error('Failed to load news:', err);
        }
        setNewsLoading(false);
    };

    const markNewsAsRead = async (newsId) => {
        try {
            await api.post(`/news/${newsId}/read`, { buyer_id: user.id });
            loadNews(); // Reload to update read status and count
        } catch (err) {
            console.error('Failed to mark news as read:', err);
        }
    };

    const markAllNewsAsRead = async () => {
        try {
            await api.post('/news/read-all', { buyer_id: user.id });
            loadNews();
        } catch (err) {
            console.error('Failed to mark all news as read:', err);
        }
    };

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        try {
            const res = await api.get(`/buyer/search?q=${search}`);
            setResults(res.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product_id === product.product_id);
            if (existing) {
                return prev.map(item =>
                    item.product_id === product.product_id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        setOptimizationResult(null); // Reset optimization if cart changes
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.product_id !== productId));
        setOptimizationResult(null);
    };

    const updateQuantity = (productId, delta) => {
        setCart(prev => prev.map(item => {
            if (item.product_id === productId) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
        setOptimizationResult(null);
    };

    const runOptimization = async () => {
        setOptimizing(true);
        try {
            const items = cart.map(item => ({
                product_id: item.product_id,
                quantity: item.quantity
            }));
            const res = await api.post('/quote', { items });
            setOptimizationResult(res.data);
            setView('analytics'); // Show results in analytics or a new view
        } catch (err) {
            console.error(err);
            showNotification('Optimization failed. Ensure items are in stock.', 'error');
        }
        setOptimizing(false);
    };

    const handlePurchaseOptimization = async () => {
        if (!optimizationResult) return;

        try {
            // In a real app, this would be a bulk transaction
            // For now, we'll just record them individually or assume success
            for (const item of optimizationResult.breakdown) {
                // Find matching product in our cart to get the product_id
                const cartItem = cart.find(c => c.product_name === item.product);

                await api.post('/buyer/purchase', {
                    buyer_id: user.id,
                    retailer_id: item.supplier_id,
                    product_id: cartItem.product_id,
                    price_paid: item.subtotal,
                    savings: (optimizationResult.savings / optimizationResult.breakdown.length) // Simplified
                });
            }
            showNotification('Bulk order processed successfully! Savings recorded.', 'success');
            setCart([]);
            setOptimizationResult(null);
            loadSavings();
            setView('analytics');
        } catch (err) {
            console.error(err);
            showNotification('Purchase failed.', 'error');
        }
    };

    const handleSinglePurchase = async (product) => {
        try {
            await api.post('/buyer/purchase', {
                buyer_id: user.id,
                retailer_id: product.retailer_id,
                product_id: product.product_id,
                price_paid: product.cheapest_price,
                savings: product.potential_savings
            });
            showNotification(`Purchased ${product.product_name} for $${parseFloat(product.cheapest_price).toLocaleString()}!`, 'success');
            loadSavings();
        } catch (err) {
            console.error(err);
            showNotification('Purchase failed.', 'error');
        }
    };

    const loadSavings = async () => {
        setPurchasesLoading(true);
        try {
            const res = await api.get(`/buyer/savings?buyer_id=${user.id}`);
            setPurchases(res.data);
        } catch (err) {
            console.error('Failed to load savings', err);
        } finally {
            setPurchasesLoading(false);
        }
    };

    useEffect(() => {
        loadSavings();
        handleSearch();
    }, []);

    const totalSavings = purchases.reduce((sum, p) => sum + parseFloat(p.savings || 0), 0);

    const chartData = useMemo(() => {
        let cumulative = 0;
        return purchases.map((p, index) => {
            cumulative += parseFloat(p.savings || 0);
            return {
                name: `P${index + 1}`,
                date: new Date(p.created_at).toLocaleDateString(),
                savings: parseFloat(p.savings || 0),
                cumulativeSavings: cumulative
            };
        });
    }, [purchases]);

    const bestSavings = useMemo(() => {
        if (!results || results.length === 0) return 0;
        return results.reduce(
            (max, item) => (item.potential_savings > max ? item.potential_savings : max),
            0
        );
    }, [results]);

    const priceTrendData = useMemo(
        () => [
            { label: 'Mon', value: 100 },
            { label: 'Tue', value: 96 },
            { label: 'Wed', value: 102 },
            { label: 'Thu', value: 94 },
            { label: 'Fri', value: 90 },
        ],
        []
    );

    const handleAddAndGoToCart = (product) => {
        addToCart(product);
        setView('cart');
    };

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-glow-blob blob-1"></div>
            <div className="dashboard-glow-blob blob-2"></div>
            {/* Sidebar / Nav */}
            <div className="dashboard-sidebar">
                <div className="sidebar-logo">
                    <img src="/logo.jpeg" alt="OptiSource" className="sidebar-logo-img" />
                </div>
                <nav className="sidebar-nav">
                    <button onClick={() => setView('search')} className={view === 'search' ? 'active' : ''}>
                        <LayoutDashboard size={20} /> Browser Deals
                    </button>
                    <button onClick={() => setView('cart')} className={view === 'cart' ? 'active' : ''}>
                        <div className="cart-icon-wrapper">
                            <ShoppingCart size={20} />
                            {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
                        </div>
                        Optimizer Cart
                    </button>
                    <button onClick={() => setView('analytics')} className={view === 'analytics' ? 'active' : ''}>
                        <BarChart3 size={20} /> Savings Analytics
                    </button>
                    <button onClick={() => { loadNews(); setView('news'); }} className={view === 'news' ? 'active' : ''}>
                        <div className="news-icon-wrapper">
                            <Bell size={20} />
                            {unreadCount > 0 && <span className="cart-badge">{unreadCount}</span>}
                        </div>
                        News
                    </button>
                </nav>
                <div className="sidebar-bottom-section">
                    <button onClick={() => navigate('/')} className="btn-back-home">
                        <ArrowLeft size={16} /> Back to Home
                    </button>
                    <div className="sidebar-user">
                        <div className="user-avatar">{user.name[0]}</div>
                        <div className="user-info">
                            <span className="user-name">{user.name}</span>
                            <span className="user-role">Hardware Buyer</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="dashboard-main-content">
                <header className="content-header">
                    <div className="header-text">
                        <h1>{view === 'search' ? 'Market Overview' : view === 'cart' ? 'Optimization Engine' : view === 'news' ? 'News from Retailers' : 'Performance Analytics'}</h1>
                        <p className="text-muted">Welcome back, Buyer. Your procurement engine is running at peak efficiency.</p>
                    </div>
                    <div className="header-right">
                        <div className="header-stats">
                            <div className="header-stat-card">
                                <span className="stat-label">Total Lifecycle Savings</span>
                                <span className="stat-value text-success">${totalSavings.toLocaleString()}</span>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="btn-secondary insights-btn news-btn"
                            onClick={() => { loadNews(); setView('news'); }}
                            title="View news from retailers"
                        >
                            <Bell size={16} />
                            News
                            {unreadCount > 0 && (
                                <span className="news-badge">{unreadCount}</span>
                            )}
                        </button>
                        <button
                            type="button"
                            className="btn-secondary insights-btn"
                            onClick={() => setShowInsights(true)}
                            title="View price trends and market news. See how hardware prices are moving and get alerts on deals."
                        >
                            <TrendingDown size={16} />
                            Market Signals
                        </button>
                    </div>
                </header>

                <div className="content-body">
                    {view === 'search' && (
                        <>
                            <form onSubmit={handleSearch} className="search-bar-container">
                                <Search size={20} className="search-icon" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search global inventory for construction materials, electronics..."
                                />
                                <button type="submit" className="btn-primary">Search</button>
                            </form>

                            <div className="deals-grid">
                                {loading ? (
                                    <div className="loader">Optimizing search results...</div>
                                ) : results.length === 0 ? (
                                    <div className="empty-state">No specialized products found matching your criteria.</div>
                                ) : (
                                    results.map((item) => (
                                        <div key={item.product_id} className="deal-card">
                                            <div className="deal-card-body">
                                                <div className="deal-header">
                                                    <div>
                                                        <h3>{item.product_name}</h3>
                                                        <div className="retailer-tag">
                                                            <span>{item.retailer_name}</span>
                                                            {item.retailer_phone && (
                                                                <span className="retailer-phone">
                                                                    {item.retailer_phone}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {item.is_best_deal && (
                                                        <span className="best-deal-pill">Best Deal</span>
                                                    )}
                                                </div>
                                                <p className="deal-desc">{item.product_description}</p>
                                                <div className="deal-price-info">
                                                    <span className="price-main">
                                                        ${parseFloat(item.cheapest_price).toLocaleString()}
                                                    </span>
                                                    {item.potential_savings > 0 && (
                                                        <span className="price-savings">
                                                            Save ${item.potential_savings.toFixed(0)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="deal-actions">
                                                <button
                                                    onClick={() => handleAddAndGoToCart(item)}
                                                    className="btn-secondary btn-add-cart"
                                                    title="Add to Optimizer Cart"
                                                >
                                                    <Plus size={16} />
                                                    Add to Cart
                                                </button>
                                                <button onClick={() => handleSinglePurchase(item)} className="btn-primary-sm">Buy Now</button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}

                    {view === 'cart' && (
                        <div className="optimizer-container">
                            <div className="cart-list card">
                                <h2>Your Procurement List</h2>
                                {cart.length === 0 ? (
                                    <div className="empty-cart">
                                        <ShoppingCart size={48} />
                                        <p>Your list is empty. Add products from the market to begin optimization.</p>
                                        <button onClick={() => setView('search')} className="btn-secondary">Browse Inventory</button>
                                    </div>
                                ) : (
                                    <div className="cart-items">
                                        {cart.map(item => (
                                            <div key={item.product_id} className="cart-item">
                                                <div className="item-details">
                                                    <h4>{item.product_name}</h4>
                                                    <p>Base Price: ${parseFloat(item.cheapest_price).toLocaleString()}</p>
                                                </div>
                                                <div className="qty-controls">
                                                    <button onClick={() => updateQuantity(item.product_id, -1)}><Minus size={16} /></button>
                                                    <span>{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.product_id, 1)}><Plus size={16} /></button>
                                                    <button onClick={() => removeFromCart(item.product_id)} className="text-danger"><Trash2 size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={runOptimization}
                                            className="btn-primary btn-block mt-4"
                                            disabled={optimizing}
                                        >
                                            {optimizing ? 'Calculating Savings...' : 'Generate Optimized Quote'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="optimization-preview card">
                                <h2>Optimization Visualizer</h2>
                                {!optimizationResult ? (
                                    <div className="empty-preview">
                                        <Zap size={32} />
                                        <p>Run the engine to see how we split your order across retailers for maximum margin protection.</p>
                                    </div>
                                ) : (
                                    <div className="opt-results">
                                        <div className="opt-summary">
                                            <div className="opt-stat">
                                                <label>Best Total Price</label>
                                                <span className="val">${optimizationResult.optimized_total.toLocaleString()}</span>
                                            </div>
                                            <div className="opt-stat">
                                                <label>Total Projected Savings</label>
                                                <span className="val text-success">${optimizationResult.savings.toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <div className="opt-breakdown">
                                            <h4>Retailer Selection Breakdown</h4>
                                            {optimizationResult.breakdown.map((b, i) => (
                                                <div key={i} className="breakdown-row">
                                                    <div className="breakdown-main">
                                                        <span>{b.product} x{b.quantity}</span>
                                                        <span className="text-muted">via {b.supplier}</span>
                                                        {b.supplier_phone && (
                                                            <span className="breakdown-phone">{b.supplier_phone}</span>
                                                        )}
                                                    </div>
                                                    <span className="fw-bold">${b.subtotal.toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <button onClick={handlePurchaseOptimization} className="btn-success btn-block mt-4">Confirm Bulk Purchase</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {view === 'analytics' && (
                        <div className="analytics-container">
                            <div className="charts-grid">
                                <div className="chart-card card">
                                    <h3>Cumulative Procurement Savings</h3>
                                    <div className="chart-wrapper">
                                        <ResponsiveContainer width="100%" height={300}>
                                            <LineChart data={chartData}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                                <XAxis dataKey="name" stroke="#64748b" />
                                                <YAxis stroke="#64748b" />
                                                <Tooltip
                                                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                                    itemStyle={{ color: '#10b981' }}
                                                />
                                                <Line type="monotone" dataKey="cumulativeSavings" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="history-card card">
                                    <h3>Recent Procurement Activity</h3>
                                    <div className="history-list">
                                        {purchasesLoading ? (
                                            <p className="text-muted">Loading purchase history...</p>
                                        ) : purchases.length === 0 ? (
                                            <p className="text-muted">No transactions recorded yet.</p>
                                        ) : (
                                            purchases
                                                .slice()
                                                .reverse()
                                                .map((p, i) => (
                                                    <div key={i} className="history-row">
                                                        <div className="hist-main">
                                                            <span className="hist-product">{p.product_name}</span>
                                                            <span className="hist-retailer">
                                                                from {p.retailer_name}
                                                            </span>
                                                            {p.retailer_phone && (
                                                                <span className="hist-phone">
                                                                    {p.retailer_phone}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="hist-meta">
                                                            <span className="hist-date">
                                                                {new Date(p.created_at).toLocaleDateString()}
                                                            </span>
                                                            <span className="hist-price">
                                                                ${parseFloat(p.price_paid).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {view === 'news' && (
                        <div className="news-container">
                            <div className="news-header-row">
                                <h2>News from Retailers</h2>
                                {unreadCount > 0 && (
                                    <button onClick={markAllNewsAsRead} className="btn-secondary">
                                        Mark all as read
                                    </button>
                                )}
                            </div>
                            {newsLoading ? (
                                <div className="loader">Loading news...</div>
                            ) : news.length === 0 ? (
                                <div className="empty-state">
                                    <Bell size={48} />
                                    <p>No news from retailers yet.</p>
                                    <span>Retailers will send you updates and announcements here.</span>
                                </div>
                            ) : (
                                <div className="news-list">
                                    {news.map((item) => (
                                        <div key={item.id} className={`news-card card ${!item.is_read ? 'unread' : ''}`} onClick={() => markNewsAsRead(item.id)}>
                                            <div className="news-card-header">
                                                <div className="news-retailer">
                                                    <Send size={14} />
                                                    {item.retailer_name}
                                                </div>
                                                <div className="news-date">
                                                    {new Date(item.created_at).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <h3 className="news-title">{item.title}</h3>
                                            <p className="news-content">{item.content}</p>
                                            {!item.is_read && <div className="unread-indicator"></div>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>

            {/* Premium Notification Overlay */}
            {notification && (
                <div className={`notification-toast ${notification.type}`}>
                    <div className="toast-content">
                        <Zap size={18} />
                        <span>{notification.text}</span>
                    </div>
                </div>
            )}

            {/* Market Signals popup - price trends & news */}
            {showInsights && (
                <div className="insights-backdrop" onClick={() => setShowInsights(false)}>
                    <div className="insights-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="insights-header">
                            <div>
                                <h2>Price Trends & Market Signals</h2>
                                <p>View hardware pricing shifts and curated market news.</p>
                            </div>
                            <button type="button" className="insights-close" onClick={() => setShowInsights(false)}>×</button>
                        </div>
                        <div className="insights-body">
                            <div className="insights-chart card">
                                <h3>Index of Key Components</h3>
                                <div className="chart-wrapper">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <LineChart data={priceTrendData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(15,23,42,0.08)" />
                                            <XAxis dataKey="label" stroke="#64748b" />
                                            <YAxis stroke="#64748b" />
                                            <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} itemStyle={{ color: '#38bdf8' }} />
                                            <Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                            <div className="insights-news card">
                                <h3>Signals to Watch</h3>
                                <ul>
                                    <li>GPU prices trending down ~10% week over week across EU suppliers.</li>
                                    <li>Memory modules show mild volatility; consider locking in Q2 contracts.</li>
                                    <li>Network hardware demand spike expected ahead of data center refresh cycles.</li>
                                    <li>Two of your frequent suppliers introduced new promotional tiers.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .dashboard-wrapper {
                    display: grid;
                    grid-template-columns: 280px 1fr;
                    height: 100vh;
                    background-color: #f8fafc;
                    overflow: hidden;
                    font-family: 'Inter', system-ui, sans-serif;
                    position: relative;
                }

                .dashboard-glow-blob {
                    position: absolute;
                    width: 600px;
                    height: 600px;
                    background: radial-gradient(circle, rgba(27, 54, 93, 0.03) 0%, transparent 70%);
                    z-index: 0;
                    pointer-events: none;
                    animation: dashboard-pulse 15s ease-in-out infinite;
                }

                .dashboard-glow-blob.blob-1 { top: -10%; right: -5%; }
                .dashboard-glow-blob.blob-2 { bottom: -10%; left: -5%; background: radial-gradient(circle, rgba(232, 168, 45, 0.03) 0%, transparent 70%); }

                @keyframes dashboard-pulse {
                    0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.4; }
                    50% { transform: scale(1.1) translate(-20px, 20px); opacity: 0.7; }
                }

                .dashboard-glow-blob.blob-1 { top: -10%; right: -5%; }
                .dashboard-glow-blob.blob-2 { bottom: -10%; left: -5%; background: radial-gradient(circle, rgba(232, 168, 45, 0.03) 0%, transparent 70%); }

                @keyframes dashboard-pulse {
                    0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.4; }
                    50% { transform: scale(1.1) translate(-20px, 20px); opacity: 0.7; }
                }

                .dashboard-sidebar {
                    width: 280px;
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(20px);
                    border-right: 1px solid #e2e8f0;
                    display: flex;
                    flex-direction: column;
                    padding: 2rem 1.5rem;
                    z-index: 10;
                }

                .sidebar-logo {
                    display: flex;
                    justify-content: center;
                    margin-bottom: 3rem;
                }
                .sidebar-logo-img { max-height: 120px; width: auto; }

                .sidebar-nav {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    flex: 1;
                }

                .sidebar-nav button {
                    background: transparent;
                    border: none;
                    color: #64748b;
                    padding: 1rem;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    cursor: pointer;
                    transition: all 0.2s;
                    text-align: left;
                    font-size: 0.95rem;
                    font-weight: 500;
                }

                .sidebar-nav button:hover {
                    background: #f1f5f9;
                    color: #0f172a;
                }

                .sidebar-nav button.active {
                    background: #ffffff;
                    color: var(--accent-primary);
                    border: 1px solid var(--border-color);
                    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
                }

                .cart-icon-wrapper { position: relative; }
                .cart-badge {
                    position: absolute;
                    top: -8px;
                    right: -10px;
                    background: var(--accent-secondary);
                    color: white;
                    font-size: 0.7rem;
                    padding: 2px 6px;
                    border-radius: 10px;
                    font-weight: bold;
                }

                .sidebar-user {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding-top: 2rem;
                    border-top: 1px solid var(--border-color);
                }

                .user-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    background: #eef2ff;
                    color: var(--accent-primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                }

                .user-info { display: flex; flex-direction: column; }
                .user-name { font-weight: 600; font-size: 0.9rem; color: var(--accent-primary); }
                .user-role { font-size: 0.75rem; color: var(--text-muted); }

                .dashboard-main-content {
                    overflow-y: auto;
                    padding: 2rem 3rem;
                    background: #ffffff;
                }

                .content-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 3rem;
                }

                .header-text h1 { font-size: 2rem; font-weight: 800; color: var(--accent-primary); margin-bottom: 0.4rem; }
                .text-muted { color: var(--text-muted); font-size: 0.95rem; }

                .header-stat-card {
                    background: #ffffff;
                    padding: 1rem 1.5rem;
                    border-radius: 14px;
                    display: flex;
                    flex-direction: column;
                    gap: 0.2rem;
                    border: 1px solid var(--border-color);
                    box-shadow: 0 1px 2px rgba(0,0,0,0.03);
                    transition: all 0.3s ease;
                    animation: float-stat 6s ease-in-out infinite;
                }

                .header-stat-card:nth-child(2) { animation-delay: 0.5s; }
                .header-stat-card:nth-child(3) { animation-delay: 1s; }

                @keyframes float-stat {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-8px); }
                }

                .stat-label { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; }
                .stat-value { font-size: 1.5rem; font-weight: 700; color: var(--accent-primary); }
                .text-success { color: var(--success-color); }

                .search-bar-container {
                    display: flex;
                    align-items: center;
                    background: #ffffff;
                    border: 1px solid #d1d5db;
                    border-radius: 12px;
                    padding: 0.4rem 1rem;
                    gap: 1rem;
                    margin-bottom: 2.5rem;
                    transition: border-color 0.2s;
                }
                .search-bar-container:focus-within { border-color: var(--accent-primary); box-shadow: 0 0 0 3px rgba(27,54,93,0.1); }

                .search-bar-container input {
                    background: transparent;
                    border: none;
                    flex: 1;
                    padding: 0.75rem 0;
                    color: var(--accent-primary);
                    outline: none;
                    font-size: 1rem;
                }
                .search-bar-container input::placeholder { color: #94a3b8; }

                .deals-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 1.5rem;
                }

                .deal-card {
                    background: #ffffff;
                    border: 1px solid var(--border-color);
                    border-radius: 16px;
                    padding: 1.5rem;
                    transition: all 0.2s;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                }
                .deal-card:hover { transform: translateY(-2px); border-color: #cbd5e1; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }

                .deal-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
                .deal-header h3 { font-size: 1.15rem; font-weight: 700; color: var(--accent-primary); }
                .retailer-tag {
                    background: #f8fafc;
                    border: 1px solid var(--border-color);
                    padding: 4px 10px;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    color: var(--text-muted);
                    font-weight: 500;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.25rem;
                }
                .retailer-phone {
                    font-size: 0.72rem;
                    color: #94a3b8;
                }

                .best-deal-pill {
                    background: #ecfeff;
                    color: #0891b2;
                    border-radius: 999px;
                    padding: 4px 10px;
                    font-size: 0.7rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                }

                .deal-desc { font-size: 0.95rem; color: var(--text-muted); line-height: 1.55; margin-bottom: 1.25rem; flex: 1; }
                .deal-price-info { display: flex; flex-direction: column; gap: 0.25rem; margin-bottom: 1.25rem; }
                .price-main { font-size: 1.6rem; font-weight: 800; color: var(--accent-primary); }
                .price-savings { font-size: 0.9rem; color: var(--success-color); font-weight: 600; }

                .deal-actions {
                    display: flex;
                    gap: 0.75rem;
                    padding-top: 1.25rem;
                    border-top: 1px solid #f1f5f9;
                    margin-top: auto;
                }
                .deal-actions .btn-add-cart { flex: 1; }

                .optimizer-container {
                    display: grid;
                    grid-template-columns: 1fr 1.2fr;
                    gap: 2rem;
                    align-items: start;
                }

                .card { background: #ffffff; padding: 2rem; border-radius: 20px; border: 1px solid var(--border-color); box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                .card h2 { font-size: 1.4rem; font-weight: 700; color: var(--accent-primary); margin-bottom: 1.5rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 1rem; }

                .cart-items { display: flex; flex-direction: column; gap: 0.85rem; }
                .cart-item { display: flex; justify-content: space-between; align-items: center; padding: 1.1rem; background: #f8fafc; border: 1px solid var(--border-color); border-radius: 12px; }
                
                .qty-controls { display: flex; align-items: center; gap: 1rem; }
                .qty-controls button { background: #ffffff; border: 1px solid #d1d5db; color: var(--accent-primary); width: 32px; height: 32px; border-radius: 8px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; }
                .qty-controls button:hover { border-color: var(--accent-primary); color: var(--accent-primary); }

                .opt-results { display: flex; flex-direction: column; gap: 2rem; }
                .opt-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
                .opt-stat { background: #f8fafc; border: 1px solid var(--border-color); padding: 1.5rem; border-radius: 16px; display: flex; flex-direction: column; gap: 0.4rem; }
                .opt-stat label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; font-weight: 600; }
                .opt-stat .val { font-size: 1.75rem; font-weight: 800; color: var(--accent-primary); }

                .breakdown-row { display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; color: #334155; }
                .breakdown-row:last-child { border-bottom: none; }
                .breakdown-main { display: flex; flex-direction: column; gap: 0.1rem; }
                .breakdown-phone { font-size: 0.82rem; color: #94a3b8; }

                .charts-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 2rem; }
                .history-list { display: flex; flex-direction: column; gap: 1rem; }
                .history-row { display: flex; justify-content: space-between; padding: 1.25rem; background: #ffffff; border-radius: 16px; border: 1px solid var(--border-color); transition: all 0.2s; }
                .history-row:hover { border-color: #cbd5e1; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
                .hist-product { display: block; font-weight: 700; color: var(--accent-primary); margin-bottom: 0.2rem; }
                .hist-retailer { font-size: 0.8rem; color: var(--text-muted); }
                .hist-phone { font-size: 0.78rem; color: #94a3b8; }
                .hist-meta { text-align: right; }
                .hist-date { display: block; font-size: 0.75rem; color: #94a3b8; margin-bottom: 0.4rem; }
                .hist-price { font-weight: 800; color: var(--success-color); }

                .btn-primary { background: var(--accent-primary); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 10px; cursor: pointer; font-weight: 600; transition: background 0.2s; }
                .btn-primary:hover { background: #334155; }
                .btn-primary-sm { background: var(--accent-primary); color: white; border: none; padding: 6px 14px; border-radius: 8px; cursor: pointer; font-size: 0.85rem; font-weight: 600; }
                .btn-icon-secondary { background: #f1f5f9; color: var(--text-muted); border: 1px solid var(--border-color); width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
                .btn-icon-secondary:hover { color: #f43f5e; border-color: #fca5a5; }
                .btn-success { background: var(--success-color); color: white; border: none; padding: 1.1rem; border-radius: 12px; cursor: pointer; font-weight: 700; font-size: 1rem; }
                .btn-success:hover { background: #3d8c40; }
                .btn-block { width: 100%; }
                .btn-secondary { background: #ffffff; border: 1px solid #d1d5db; color: #475569; padding: 0.75rem 1.5rem; border-radius: 10px; cursor: pointer; font-weight: 600; }
                .btn-secondary:hover { border-color: #cbd5e1; color: var(--accent-primary); }
                
                .empty-cart, .empty-preview { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; text-align: center; gap: 1.25rem; color: #94a3b8; }
                
                .text-danger { color: #dc2626; }
                .fw-bold { font-weight: 700; }
                .mt-4 { margin-top: 1.5rem; }

                .sidebar-bottom-section {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    border-top: 1px solid var(--border-color);
                    padding-top: 1.25rem;
                }

                .btn-back-home {
                    background: #f8fafc;
                    border: 1px solid var(--border-color);
                    color: var(--text-muted);
                    padding: 0.65rem 1rem;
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
                .btn-back-home:hover { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }

                /* Notification Toasts */
                .notification-toast {
                    position: fixed;
                    bottom: 2rem;
                    right: 2rem;
                    z-index: 1000;
                    animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .toast-content {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    padding: 1.1rem 1.75rem;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    gap: 0.85rem;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                    min-width: 320px;
                }

                .notification-toast.success .toast-content { border-left: 5px solid #10b981; }
                .notification-toast.success svg { color: #10b981; }

                .notification-toast.error .toast-content { border-left: 5px solid #ef4444; }
                .notification-toast.error svg { color: #ef4444; }

                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }

                .header-right { display: flex; align-items: center; gap: 1rem; }
                .insights-btn { display: inline-flex; align-items: center; gap: 0.5rem; }

                .insights-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,0.55); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 1200; }
                .insights-modal { background: #0f172a; color: #e5e7eb; width: min(960px, 100% - 3rem); border-radius: 18px; border: 1px solid #1e293b; box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.6); padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.5rem; }
                .insights-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; }
                .insights-header h2 { font-size: 1.4rem; font-weight: 700; margin-bottom: 0.25rem; }
                .insights-header p { font-size: 0.85rem; color: #9ca3af; }
                .insights-close { border: none; background: transparent; color: #9ca3af; font-size: 1.4rem; cursor: pointer; }
                .insights-close:hover { color: #e5e7eb; }
                .insights-body { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 1.5rem; }
                .insights-body .card { background: #020617; border: 1px solid #1e293b; border-radius: 16px; padding: 1.25rem; }
                .insights-news ul { margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.55rem; font-size: 0.9rem; color: #cbd5f5; }
                .insights-news li::marker { color: #38bdf8; }
            `}</style>
        </div>
    );
}
