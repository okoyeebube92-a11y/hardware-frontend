export default function OptimizationTable({ data }) {
    const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    const formatDate = (dateString) => new Date(dateString).toLocaleString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    return (
        <div className="table-container">
            <table className="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Items Optimized</th>
                        <th>Original Total</th>
                        <th>Optimized Total</th>
                        <th>Savings</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, idx) => (
                        <tr key={idx}>
                            <td>{formatDate(row.createdAt)}</td>
                            <td>
                                <div className="items-list">
                                    {row.items.map((item, i) => (
                                        <div className="item-row" key={i}>
                                            <span className="badge">ID: {item.product_id}</span>
                                            <span>× {item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            </td>
                            <td className="currency">{formatCurrency(row.originalTotal)}</td>
                            <td className="currency">{formatCurrency(row.optimizedTotal)}</td>
                            <td className="currency savings">{formatCurrency(row.savings)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
