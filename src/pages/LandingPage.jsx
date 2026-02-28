import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Target, BarChart3, ShieldCheck, Clock, Users, Globe2, Mail } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-container">
            <nav className="landing-nav">
                <div className="nav-logo">
                    <img src="/logo.jpeg" alt="OptiSource" className="nav-logo-img" />
                </div>
                <div className="nav-actions">
                    <Link to="/buyer/auth" className="nav-link">For Buyers</Link>
                    <Link to="/retailer/auth" className="nav-link">For Retailers</Link>
                </div>
            </nav>

            <main className="landing-main">
                {/* Hero Section */}
                <section className="hero-section">
                    <div className="hero-content">
                        <h1 className="hero-title">
                            Smarter procurement. <br />
                            <span className="text-gradient">Maximum margin.</span>
                        </h1>
                        <p className="hero-subtitle">
                            The premier B2B marketplace connecting hardware buyers with top-tier retailers to optimize pricing, automate quoting, and drive ultimate savings.
                        </p>
                        <div className="hero-cta-group">
                            <button onClick={() => navigate('/buyer/auth')} className="btn-primary-large">
                                Start Saving as a Buyer <ArrowRight size={20} />
                            </button>
                            <button onClick={() => navigate('/retailer/auth')} className="btn-secondary-large">
                                Sell as a Retailer
                            </button>
                        </div>
                    </div>

                    <div className="hero-visual">
                        <div className="visual-background">
                            <div className="bg-card bg-card-1"></div>
                            <div className="bg-card bg-card-2"></div>
                        </div>

                        <div className="glass-panel main-panel">
                            <div className="panel-header">
                                <Target size={24} className="icon-target" />
                                <span>Optimization Engine Active</span>
                            </div>
                            <div className="panel-stat">
                                <span className="stat-label">Total Savings Projected</span>
                                <span className="stat-value text-success">$1,204,500</span>
                            </div>
                            <div className="panel-graph mt-4">
                                <BarChart3 size={120} className="icon-graph" />
                            </div>
                        </div>

                        <div className="glass-panel float-panel float-1">
                            <div className="float-content">
                                <div className="float-icon-wrapper"><Users size={16} /></div>
                                <div className="float-text">
                                    <span className="float-title">Retailer Bids</span>
                                    <span className="float-detail">14 active quotes</span>
                                </div>
                            </div>
                        </div>

                        <div className="glass-panel float-panel float-2">
                            <div className="float-content">
                                <div className="float-icon-wrapper success"><Zap size={16} /></div>
                                <div className="float-text">
                                    <span className="float-title">Best Price Match</span>
                                    <span className="float-detail text-success">-15% variance</span>
                                </div>
                            </div>
                        </div>

                        <div className="hero-glow-blob"></div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="features-section">
                    <div className="section-header">
                        <h2 className="section-title">Built for scale, designed for savings</h2>
                        <p className="section-subtitle">Everything you need to modernize your hardware procurement pipeline in one unified platform.</p>
                    </div>

                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon"><Zap size={28} /></div>
                            <h3 className="feature-title">Instant Quote Automation</h3>
                            <p className="feature-desc">Upload your requirements and let our engine instantly source, compare, and optimize quotes across hundreds of verified retailers.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon"><ShieldCheck size={28} /></div>
                            <h3 className="feature-title">Verified Vendor Network</h3>
                            <p className="feature-desc">Every retailer in our ecosystem is thoroughly vetted for quality, reliability, and financial stability before they can bid.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon"><Clock size={28} /></div>
                            <h3 className="feature-title">Real-time Analytics</h3>
                            <p className="feature-desc">Track your procurement spend, analyze vendor performance, and predict future hardware costs with advanced dashboarding.</p>
                        </div>
                    </div>
                </section>

                {/* About Us Section */}
                <section className="about-section">
                    <div className="about-content">
                        <h2 className="section-title">About OptiSource</h2>
                        <p className="about-text">
                            We believe that B2B hardware procurement shouldn't be a black box of hidden margins and slow negotiations.
                            OptiSource was founded by industry veterans who saw firsthand how inefficient the traditional supply chain was.
                        </p>
                        <p className="about-text">
                            Today, we process millions of dollars in hardware transactions monthly, ensuring buyers get the lowest possible price while protecting retailer margins through sheer volume and efficiency. Our mission is to make enterprise procurement as simple as consumer shopping.
                        </p>
                        <div className="about-stats">
                            <div className="about-stat-item">
                                <span className="stat-number">500+</span>
                                <span className="stat-label">Verified Retailers</span>
                            </div>
                            <div className="about-stat-item">
                                <span className="stat-number">$50M+</span>
                                <span className="stat-label">Sourced Annually</span>
                            </div>
                            <div className="about-stat-item">
                                <span className="stat-number">18%</span>
                                <span className="stat-label">Avg. Savings</span>
                            </div>
                        </div>
                    </div>
                    <div className="about-visual">
                        <div className="globe-placeholder">
                            <Globe2 size={180} strokeWidth={1} />
                        </div>
                    </div>
                </section>

            </main>

            {/* Footer Section */}
            <footer className="landing-footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <div className="nav-logo mb-4">
                            <img src="/logo.jpeg" alt="OptiSource" className="nav-logo-img" />
                        </div>
                        <p className="footer-desc">The intelligent B2B hardware marketplace.</p>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">Platform</h4>
                        <Link to="/buyer/auth" className="footer-link">For Buyers</Link>
                        <Link to="/retailer/auth" className="footer-link">For Retailers</Link>
                        <a href="#" className="footer-link">Pricing</a>
                    </div>

                    <div className="footer-links-group">
                        <h4 className="footer-heading">Company</h4>
                        <a href="#" className="footer-link">About Us</a>
                        <a href="#" className="footer-link">Careers</a>
                        <a href="#" className="footer-link">Contact</a>
                    </div>

                    <div className="footer-contact">
                        <h4 className="footer-heading">Get in touch</h4>
                        <a href="mailto:hello@optisource.com" className="footer-link flex-center">
                            <Mail size={16} style={{ marginRight: '0.5rem' }} /> hello@optisource.com
                        </a>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; 2026 OptiSource Inc. All rights reserved.</p>
                    <div className="footer-legal">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                    </div>
                </div>
            </footer>

            <div className="landing-bg-blobs">
                <div className="blob blob-1"></div>
                <div className="blob blob-2"></div>
            </div>
        </div>
    );
};

export default LandingPage;
