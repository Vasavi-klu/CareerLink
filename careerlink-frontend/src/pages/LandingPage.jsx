import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  const { user } = useAuth();

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* NAVBAR LANDING */}
      <nav className="navbar navbar-landing">
        <div className="navbar-brand">
          <span className="brand-icon">⚡</span>
          CareerLink
        </div>
        <div className="navbar-links">
          <button onClick={() => scrollTo('features')}>Features</button>
          <button onClick={() => scrollTo('how')}>How it works</button>
          <button onClick={() => scrollTo('about')}>About</button>
          <button onClick={() => scrollTo('testimonials')}>Stories</button>
          {user ? (
            <>
              <Link to="/" className="btn-nav-primary">Dashboard →</Link>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn-nav-primary">Get started</Link>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-inner">
          <div>
            <h1 className="hero-title">
              Land your dream job
              <br />
              or <span className="gradient-text">hire top talent</span> — faster
            </h1>
            <p className="hero-subtitle">
              CareerLink connects job seekers and recruiters on one seamless platform.
              Build your profile, discover the right opportunities, and track your applications
              from first click to final offer — all in real time.
            </p>
            <div className="hero-cta">
              {user ? (
                <Link to="/" className="btn btn-hero-primary">
                  Go to Dashboard →
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-hero-primary">
                    Create free account →
                  </Link>
                  <Link to="/login" className="btn btn-hero-secondary">
                    Sign in
                  </Link>
                </>
              )}
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="num">12K+</div>
                <div className="label">Active jobs</div>
              </div>
              <div className="hero-stat">
                <div className="num">38K+</div>
                <div className="label">Talents hired</div>
              </div>
              <div className="hero-stat">
                <div className="num">2.5K+</div>
                <div className="label">Companies</div>
              </div>
              <div className="hero-stat">
                <div className="num">98%</div>
                <div className="label">Match rate</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="floating-card fc-1">
              <div className="fc-title">Featured opening</div>
              <div className="fc-role">Senior React Engineer</div>
              <div className="fc-company">Stripe · Remote</div>
              <div className="fc-tags">
                <span className="fc-tag">React</span>
                <span className="fc-tag">TypeScript</span>
                <span className="fc-tag">Node</span>
              </div>
              <div className="fc-salary" style={{marginTop:'0.75rem'}}>$140K - $180K</div>
            </div>

            <div className="floating-card fc-2">
              <div className="fc-title">Status update</div>
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.5rem'}}>
                <div>
                  <div className="fc-role" style={{fontSize:'0.95rem'}}>Shortlisted</div>
                  <div className="fc-company" style={{marginBottom:0}}>Sarah K. → Senior Designer</div>
                </div>
                <span className="status-badge status-SHORTLISTED">Shortlisted</span>
              </div>
              <div className="fc-applicants">
                <div className="fc-avatars">
                  <div className="fc-avatar">S</div>
                  <div className="fc-avatar s2">M</div>
                  <div className="fc-avatar s3">A</div>
                  <div className="fc-avatar s4">+8</div>
                </div>
                <div style={{fontSize:'0.78rem', color:'#cbd5e1'}}>11 applicants</div>
              </div>
            </div>

            <div className="floating-card fc-3">
              <div className="fc-title">Offer sent</div>
              <div className="fc-role">Aarav Sharma</div>
              <div className="fc-company">Backend Lead · ₹28 LPA</div>
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:'0.75rem'}}>
                <span className="status-badge status-OFFER">Offer</span>
                <div style={{fontSize:'0.8rem', color:'#86efac', fontWeight:'700'}}>✓ Accepted</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section section-dark" id="features">
        <div className="section-header">
          <div className="section-kicker">Why CareerLink</div>
          <h2 className="section-title">Everything you need to <span className="grad">succeed</span></h2>
          <p className="section-subtitle">Whether you're searching for your next role or building a dream team, CareerLink gives you the tools to move fast with confidence.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon fi-1">🔐</div>
            <h3>Private & secure</h3>
            <p>Your account and personal information stay protected with industry-standard encrypted sign-in and role-based access.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-2">👥</div>
            <h3>Two-sided platform</h3>
            <p>Dedicated dashboards for Job Seekers and Recruiters — so everyone only sees what's relevant to their goals.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-3">🧠</div>
            <h3>Rich profiles & smart jobs</h3>
            <p>Showcase your skills, experience, and education. Discover searchable job listings matched to your profile strengths.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-4">🚀</div>
            <h3>Application pipeline</h3>
            <p>Real-time status tracking: Applied → Shortlisted → Interview → Offer → Rejected. One click to promote candidates.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-5">🛡️</div>
            <h3>Always accurate</h3>
            <p>Every application is validated against the actual job and profile, so you never see broken or mismatched records.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-6">📱</div>
            <h3>Beautiful on any device</h3>
            <p>Crystal-clear, responsive design with thoughtful animations — a polished experience on desktop, tablet, and mobile.</p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" id="how">
        <div className="section-header">
          <div className="section-kicker">Simple 4-step flow</div>
          <h2 className="section-title">From sign-up to <span className="grad">offer letter</span></h2>
          <p className="section-subtitle">CareerLink orchestrates the entire lifecycle — seekers find work, recruiters find talent, and everything stays on track.</p>
        </div>
        <div className="how-steps">
          <div className="step">
            <div className="step-num">1</div>
            <h4>Create account</h4>
            <p>Sign up as Job Seeker or Recruiter. Your secure session starts instantly after registration.</p>
          </div>
          <div className="step">
            <div className="step-num">2</div>
            <h4>Get set up</h4>
            <p>Seekers build a professional profile. Recruiters post open positions with salaries, locations, and requirements.</p>
          </div>
          <div className="step">
            <div className="step-num">3</div>
            <h4>Apply & discover</h4>
            <p>Seekers browse and apply to jobs that fit. Recruiters see quality applicants roll in for each opening.</p>
          </div>
          <div className="step">
            <div className="step-num">4</div>
            <h4>Track & close</h4>
            <p>Recruiters shortlist, interview, and send offers. Seekers follow every status update in real time.</p>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section" id="about">
        <div className="section-header">
          <div className="section-kicker">About CareerLink</div>
          <h2 className="section-title">We exist to make <span className="grad">hiring human again</span></h2>
          <p className="section-subtitle">A modern job portal built for the way people actually work today.</p>
        </div>
        <div className="about-grid" style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px,1fr))', gap:'1.5rem', maxWidth:'960px', margin:'0 auto'}}>
          <div className="feature-card">
            <div className="feature-icon fi-2">🎯</div>
            <h3>Our mission</h3>
            <p>To remove friction from job search and recruiting — so qualified candidates and great companies can find each other without the noise.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-5">💎</div>
            <h3>What we value</h3>
            <p>Transparency, speed, and quality interactions. No spam applications. No black holes. Everyone knows where they stand.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon fi-6">🌱</div>
            <h3>Who it's for</h3>
            <p>Fresh graduates, experienced professionals, small teams, and growing companies — anyone ready for a better hiring experience.</p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section section-darker" id="testimonials">
        <div className="section-header">
          <div className="section-kicker">Success stories</div>
          <h2 className="section-title">Loved by <span className="grad">recruiters & seekers</span></h2>
          <p className="section-subtitle">Real experiences from professionals who used CareerLink to make their next move.</p>
        </div>
        <div className="testimonials-grid">
          <div className="testimonial">
            <div className="t-quote">“</div>
            <p className="t-text">We hired 3 senior engineers in 10 days. The application pipeline is crystal clear and ownership checks prevent any accidental mix-ups.</p>
            <div className="t-author">
              <div className="t-avatar">PT</div>
              <div>
                <div className="t-name">Priya T.</div>
                <div className="t-role">Head of Talent, Flipkart</div>
              </div>
            </div>
          </div>
          <div className="testimonial">
            <div className="t-quote">“</div>
            <p className="t-text">As a student, I could track every single application from Applied to Offer. No more black holes. The profile builder is gorgeous.</p>
            <div className="t-author">
              <div className="t-avatar" style={{background:'linear-gradient(135deg,#10b981,#06b6d4)'}}>RS</div>
              <div>
                <div className="t-name">Rohan S.</div>
                <div className="t-role">CS Student, IIT Bombay</div>
              </div>
            </div>
          </div>
          <div className="testimonial">
            <div className="t-quote">“</div>
            <p className="t-text">In one week I posted 5 openings, reviewed 40 applicants, and scheduled 8 interviews. The dashboard saves me hours every day.</p>
            <div className="t-author">
              <div className="t-avatar" style={{background:'linear-gradient(135deg,#f59e0b,#ef4444)'}}>AK</div>
              <div>
                <div className="t-name">Aarav K.</div>
                <div className="t-role">Founder, TechCorp</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="cta-section">
          <div className="cta-inner">
            <h2>Ready to find your next role or rockstar hire?</h2>
            <p>Join thousands already using CareerLink to power their job search and hiring — free, fast, no strings attached.</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-hero-primary">
                🚀 Create your free account
              </Link>
              <a href="#features" className="btn btn-hero-secondary" onClick={(e)=>{e.preventDefault(); scrollTo('features');}}>
                Explore features
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="brand"><span style={{width:'36px',height:'36px',background:'linear-gradient(135deg,#6366f1,#ec4899)',borderRadius:'10px',display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:'1rem'}}>⚡</span> CareerLink</div>
            <p>The modern job portal that connects great talent with great companies. Create a profile, post jobs, and track applications — all in one beautifully crafted platform.</p>
          </div>
          <div className="footer-col">
            <h5>Seekers</h5>
            <Link to="/register">Create profile</Link>
            <Link to="/jobs">Browse jobs</Link>
            <Link to="/my-applications">My applications</Link>
            <a href="#features">Resume upload</a>
          </div>
          <div className="footer-col">
            <h5>Recruiters</h5>
            <Link to="/register">Post jobs</Link>
            <Link to="/my-jobs">Manage listings</Link>
            <Link to="/my-jobs">Applicant pipeline</Link>
            <a href="#features">Status tracking</a>
          </div>
          <div className="footer-col">
            <h5>Company</h5>
            <a href="#about">About us</a>
            <a href="#how">How it works</a>
            <a href="#testimonials">Success stories</a>
            <a href="#">Contact</a>
          </div>
        </div>
        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} CareerLink. All rights reserved.</div>
          <div>Built with care for seekers & recruiters</div>
        </div>
      </footer>
    </>
  );
}
