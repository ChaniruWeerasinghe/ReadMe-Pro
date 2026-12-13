import { Link } from 'react-router-dom';
import { GithubIcon, LinkedinIcon, FacebookIcon, InstagramIcon } from './Icons';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__top">
          <div className="footer__brand-section">
            <Link to="/" className="footer__logo">
              <img src="/favicon.png" alt="ReadMe Logo" className="footer__logo-img" />
              <span className="footer__logo-text">ReadMe</span>
            </Link>
            <p className="footer__tagline">
              Structured markdown notes, code snippets, and collections built for fast, clean sharing.
            </p>
            <a href="mailto:support@cstacks.app" className="footer__contact-link">
              support@cstacks.app
            </a>
          </div>

          <div className="footer__nav-section">
            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Platform</h4>
              <Link to="/home" className="footer__nav-link">Home</Link>
              <Link to="/" className="footer__nav-link">Dashboard</Link>
              <Link to="/pricing" className="footer__nav-link">Pricing &amp; Plans</Link>
              <Link to="/login" className="footer__nav-link">Sign In</Link>
            </div>

            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Legal &amp; Support</h4>
              <Link to="/privacy" className="footer__nav-link">Privacy Policy</Link>
              <Link to="/terms" className="footer__nav-link">Terms of Service</Link>
              <a href="mailto:support@cstacks.app" className="footer__nav-link">support@cstacks.app</a>
            </div>

            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Build Stack</h4>
              <div className="footer__stack-list">
                <span className="footer__stack-badge">React + Vite</span>
                <span className="footer__stack-badge">Firebase &amp; Firestore</span>
                <span className="footer__stack-badge">Vercel + Polar</span>
                <span className="footer__stack-badge">Cloudflare DNS</span>
              </div>
            </div>

            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Connect</h4>
              <div className="footer__social-row">
                <div className="footer__github-wrapper">
                  <button
                    type="button"
                    className="footer__social-btn"
                    aria-label="GitHub Accounts"
                  >
                    <GithubIcon size={18} />
                  </button>
                  <div className="footer__github-dropdown">
                    <a
                      href="https://github.com/ChaniruWeerasinghe"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer__github-dropdown-item"
                    >
                      ChaniruWeerasinghe (New)
                    </a>
                    <a
                      href="https://github.com/Chanii2024"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer__github-dropdown-item"
                    >
                      Chanii2024 (Legacy)
                    </a>
                  </div>
                </div>

                <a
                  href="https://www.linkedin.com/in/chaniru-weerasinghe-36aa2a326/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social-btn"
                  aria-label="LinkedIn"
                >
                  <LinkedinIcon size={18} />
                </a>

                <a
                  href="https://web.facebook.com/Chanii2003/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social-btn"
                  aria-label="Facebook"
                >
                  <FacebookIcon size={18} />
                </a>

                <a
                  href="https://www.instagram.com/chaniruweerasinghe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social-btn"
                  aria-label="Instagram"
                >
                  <InstagramIcon size={18} />
                </a>
              </div>
              <span className="footer__location">Colombo, Sri Lanka</span>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            &copy; {currentYear} ReadMe by C-Stacks &middot; Developed by <span className="footer__author">Chaniru Weerasinghe</span>
          </p>
          <div className="footer__legal">
            <Link to="/privacy" className="footer__legal-link">Privacy Policy</Link>
            <Link to="/terms" className="footer__legal-link">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
