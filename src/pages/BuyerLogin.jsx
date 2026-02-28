import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Zap, Target, TrendingUp } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import './AuthPages.css';

const BuyerLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [company, setCompany] = useState('');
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
            ? { email, password, name, company, phone, role: 'buyer' }
            : { email, password, role: 'buyer' };

        const result = await login(payload);
        if (!result.success) {
            setError(result.error);
        }
    };

    return (
        <div className="auth-wrapper buyer-auth-container">
            <div className="buyer-form-section">
                <Link to="/" className="buyer-logo">
                    <img src="/logo.jpeg" alt="OptiSource" />
                </Link>

                <div>
                    <h2 className="buyer-title">{isSignUp ? 'Create Buyer Account' : 'Welcome back'}</h2>
                    <p className="buyer-subtitle">
                        {isSignUp
                            ? 'Join thousands of procurement teams maximizing their budget.'
                            : 'Enter your credentials to access your procurement dashboard.'}
                    </p>

                    {error && <div style={{ color: '#ef4444', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        {isSignUp && (
                            <>
                                <div className="auth-input-group">
                                    <label className="auth-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="auth-input buyer-input"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="John Doe"
                                    />
                                </div>
                                
                                <div className="auth-input-group">
                                    <label className="auth-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="auth-input buyer-input"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+1 (555) 000-0000"
                                    />
                                </div>
                            </>
                        )}
                        <div className="auth-input-group">
                            <label className="auth-label">Email Address</label>
                            <input
                                type="email"
                                className="auth-input buyer-input"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="buyer@test.com"
                            />
                        </div>
                        <div className="auth-input-group">
                            <label className="auth-label">Password</label>
                            <PasswordInput
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                inputClassName="auth-input buyer-input"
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
                                    inputClassName="auth-input buyer-input"
                                    required
                                />
                            </div>
                        )}
                        <button type="submit" className="auth-submit-btn buyer-btn">
                            {isSignUp ? 'Sign Up' : 'Sign In'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                        <button
                            type="button"
                            onClick={() => {
                                setIsSignUp(!isSignUp);
                                setConfirmPassword('');
                                setError('');
                            }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}
                            className="auth-link buyer-link"
                        >
                            {isSignUp ? 'Log in' : 'Sign up'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="buyer-info-section">
                <div className="buyer-glass-card">
                    <Target size={48} color="#818cf8" style={{ marginBottom: '1.5rem' }} />
                    <h3 className="buyer-card-title">Automate your acquiring</h3>
                    <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '2rem' }}>
                        OptiSource connects you directly with the best retailers, aggressively matching prices to eliminate overspending.
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#34d399', fontWeight: '500' }}>
                        <TrendingUp size={20} /> Average 18% cost reduction
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BuyerLogin;
