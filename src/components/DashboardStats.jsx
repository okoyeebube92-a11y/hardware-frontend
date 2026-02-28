export default function DashboardStats({ data }) {
    const totalOriginal = data.reduce((acc, curr) => acc + curr.originalTotal, 0);
    const totalOptimized = data.reduce((acc, curr) => acc + curr.optimizedTotal, 0);
    const totalSavings = data.reduce((acc, curr) => acc + curr.savings, 0);

    const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

    return (
        <div className="stats-grid">
            <div className="stat-item">
                <div className="stat-header">
                    <div className="stat-label">Original Value</div>
                    <div className="stat-icon neutral">💰</div>
                </div>
                <div className="stat-value">
                    {formatCurrency(totalOriginal)}
                </div>
            </div>
            <div className="stat-item">
                <div className="stat-header">
                    <div className="stat-label">Optimized Output</div>
                    <div className="stat-icon primary">⚡</div>
                </div>
                <div className="stat-value">
                    {formatCurrency(totalOptimized)}
                </div>
            </div>
            <div className="stat-item">
                <div className="stat-header">
                    <div className="stat-label">Net Savings</div>
                    <div className="stat-icon success">🌿</div>
                </div>
                <div className="stat-value success">
                    {formatCurrency(totalSavings)}
                </div>
            </div>
        </div>
    );
}
