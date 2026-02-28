import { useState } from 'react';

export default function QuoteForm() {
    const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [quoteResult, setQuoteResult] = useState(null);

    const handleAddItem = () => {
        setItems([...items, { product_id: '', quantity: 1 }]);
    };

    const handleRemoveItem = (index) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setQuoteResult(null);

        try {
            // Validate inputs
            const validItems = items.filter(i => i.product_id && i.quantity > 0);
            if (validItems.length === 0) {
                throw new Error('Please add at least one valid product ID and quantity.');
            }

            // Convert values to appropriate types
            const payload = validItems.map(item => ({
                product_id: parseInt(item.product_id, 10),
                quantity: parseInt(item.quantity, 10)
            }));

            const response = await fetch('http://localhost:5000/api/quote', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Server error: ${response.status}`);
            }

            const data = await response.json();
            setQuoteResult(data);
        } catch (err) {
            setError(err.message || 'Failed to connect to the server. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);

    return (
        <div className="quote-generator-section">
            <div className="quote-form-container glass-card">
                <div className="quote-header">
                    <h2>Generate Hardware Quote</h2>
                    <p>Add products to calculate optimized pricing instantly.</p>
                </div>

                <form onSubmit={handleSubmit} className="quote-form">
                    <div className="form-items-list">
                        <div className="form-labels">
                            <span>Product ID</span>
                            <span>Quantity</span>
                            <span></span>
                        </div>

                        {items.map((item, index) => (
                            <div key={index} className="form-row">
                                <input
                                    type="number"
                                    placeholder="e.g. 101"
                                    value={item.product_id}
                                    onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                                    required
                                    min="1"
                                    className="premium-input"
                                />
                                <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                    required
                                    min="1"
                                    className="premium-input"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleRemoveItem(index)}
                                    className="icon-button danger"
                                    disabled={items.length <= 1}
                                    aria-label="Remove item"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="form-actions">
                        <button type="button" onClick={handleAddItem} className="outline-button">
                            + Add Product
                        </button>
                        <button type="submit" className="primary-button" disabled={loading}>
                            {loading ? <span className="spinner"></span> : 'Calculate Quote'}
                        </button>
                    </div>
                </form>

                {error && (
                    <div className="alert error">
                        <span className="alert-icon">⚠️</span>
                        <p>{error}</p>
                    </div>
                )}
            </div>

            {quoteResult && (
                <div className="quote-results-container glass-card results-reveal">
                    <div className="results-header">
                        <h3>Optimized Quote Results</h3>
                        <span className="badge success">Success</span>
                    </div>

                    <div className="results-grid">
                        <div className="result-kpi">
                            <span className="kpi-label">Optimized Total</span>
                            <span className="kpi-value primary">{formatCurrency(quoteResult.optimized_total)}</span>
                        </div>
                        <div className="result-kpi">
                            <span className="kpi-label">Total Savings</span>
                            <span className="kpi-value success">{formatCurrency(quoteResult.savings)}</span>
                        </div>
                    </div>

                    <h4 className="line-items-title">Approved Line Items</h4>
                    <div className="table-container inline-table">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Product ID</th>
                                    <th>Product Name</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quoteResult.items && quoteResult.items.map((item, idx) => (
                                    <tr key={idx}>
                                        <td><span className="badge">ID: {item.product_id}</span></td>
                                        <td className="product-name">{item.product_name || 'Generic Hardware'}</td>
                                        <td>{item.quantity}</td>
                                        <td className="currency">{formatCurrency(item.price)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
