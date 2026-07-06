import { Link } from 'react-router-dom';
import { LogoIcon, GithubIcon, LinkedinIcon, FacebookIcon, InstagramIcon } from './Icons';
import brandLogo from '../assets/brand-logo.png';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__top">
          <div className="footer__brand-section">
            <Link to="/" className="footer__logo">
              <div className="footer__logo-icon">
                <img src={brandLogo} alt="ReadMe Logo" className="footer__logo-img" />
              </div>
              <span className="footer__logo-text">ReadMe</span>
            </Link>
            <p className="footer__tagline">Share structured notes and markdown beautifully.</p>
          </div>

          <div className="footer__nav-section">
            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Platform</h4>
              <Link to="/" className="footer__nav-link">Dashboard</Link>
              <Link to="/login" className="footer__nav-link">Sign In</Link>
            </div>
            
            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Build Stack</h4>
              <span className="footer__nav-link">React + Vite</span>
              <span className="footer__nav-link">Firebase (Auth & Firestore)</span>
              <span className="footer__nav-link">Vanilla CSS</span>
            </div>

            <div className="footer__nav-group">
              <h4 className="footer__nav-title">Social</h4>
              <div className="footer__social-link footer__github-wrapper">
                <div className="footer__github-trigger">
                  <GithubIcon size={18} />
                  <span>GitHub</span>
                </div>
                <div className="footer__github-dropdown">
                  <a href="https://github.com/ChaniruWeerasinghe" target="_blank" rel="noopener noreferrer" className="footer__github-dropdown-item">
                    ChaniruWeerasinghe (New)
                  </a>
                  <a href="https://github.com/Chanii2024" target="_blank" rel="noopener noreferrer" className="footer__github-dropdown-item">
                    Chanii2024 (Legacy)
                  </a>
                </div>
              </div>
              <a href="https://www.linkedin.com/in/chaniru-weerasinghe-36aa2a326/" target="_blank" rel="noopener noreferrer" className="footer__social-link">
                <LinkedinIcon size={18} />
                <span>LinkedIn</span>
              </a>
              <a href="https://web.facebook.com/Chanii2003/" target="_blank" rel="noopener noreferrer" className="footer__social-link">
                <FacebookIcon size={18} />
                <span>Facebook</span>
              </a>
              <a href="https://www.instagram.com/chaniruweerasinghe" target="_blank" rel="noopener noreferrer" className="footer__social-link">
                <InstagramIcon size={18} />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <div className="footer__copyright-group">
            <p className="footer__copyright">
              &copy; {currentYear} ReadMe. Built with passion for the developer community.
            </p>
            <p className="footer__designer">Developed by Chaniru Weerasinghe</p>
          </div>
          <div className="footer__legal">
            <Link to="/privacy" className="footer__legal-link">Privacy Policy</Link>
            <Link to="/terms" className="footer__legal-link">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
