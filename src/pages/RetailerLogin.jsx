import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Store, ArrowLeft } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import './AuthPages.css';

const RetailerLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (isSignUp && password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        const payload = isSignUp
            ? { email, password, name, businessName, phone, role: 'retailer' }
            : { email, password, role: 'retailer' };

        const result = await login(payload);
        if (!result.success) {
            setError(result.error);
        }
    };

    return (
        <div className="auth-wrapper retailer-auth-container">
            <div className="retailer-auth-box">
                <div className="retailer-logo">
                    <img src="/logo.jpeg" alt="OptiSource" />
                </div>

                <h2 className="retailer-title">{isSignUp ? 'Become a Partner' : 'Retailer Portal'}</h2>
                <p className="retailer-subtitle">
                    {isSignUp ? 'Open your digital storefront to thousands of buyers.' : 'Manage inventory, quotes, and grow your hardware sales.'}
                </p>

                {error && <div style={{ color: '#fca5a5', marginBottom: '1.5rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.15)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    {isSignUp && (
                        <>
                            <div className="auth-input-group">
                                <label className="auth-label">Owner Full Name</label>
                                <input
                                    type="text"
                                    className="auth-input retailer-input"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Jane Smith"
                                />
                            </div>
                            <div className="auth-input-group">
                                <label className="auth-label">Store/Business Name</label>
                                <input
                                    type="text"
                                    className="auth-input retailer-input"
                                    required
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    placeholder="Central Hardware Supply"
                                />
                            </div>
                            <div className="auth-input-group">
                                <label className="auth-label">Business Phone</label>
                                <input
                                    type="tel"
                                    className="auth-input retailer-input"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+1 (555) 123-4567"
                                />
                            </div>
                        </>
                    )}
                    <div className="auth-input-group">
                        <label className="auth-label">Business Email</label>
                        <input
                            type="email"
                            className="auth-input retailer-input"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="retailer@domain.com"
                        />
                    </div>
                    <div className="auth-input-group">
                        <label className="auth-label">Password</label>
                        <PasswordInput
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            inputClassName="auth-input retailer-input"
                            required
                        />
                    </div>
                    {isSignUp && (
                        <div className="auth-input-group">
                            <label className="auth-label">Confirm Password</label>
                            <PasswordInput
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                inputClassName="auth-input retailer-input"
                                required
                            />
                        </div>
                    )}
                    <button type="submit" className="auth-submit-btn retailer-btn">
                        {isSignUp ? 'Create Store Account' : 'Access Portal'}
                    </button>
                </form>

                <div className="auth-footer">
                    {isSignUp ? 'Already registered?' : "Don't have a partner account?"}
                    <button
                        type="button"
                        onClick={() => {
                            setIsSignUp(!isSignUp);
                            setConfirmPassword('');
                            setError('');
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}
                        className="auth-link retailer-link"
                    >
                        {isSignUp ? 'Sign in' : 'Apply now'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RetailerLogin;
