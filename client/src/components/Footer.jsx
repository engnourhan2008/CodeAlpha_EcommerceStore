import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';

import './Footer.css';

function Footer() {
  return (
    <footer className="footer-section">
      <div className="container">
        <div className="footer-grid">

          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              LUXORA<span>.</span>
            </Link>

            <p>
              Discover timeless elegance and thoughtfully
              curated pieces for every part of your life.
            </p>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <Link to="/">Home</Link>
            <Link to="/shop">Shop All</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-column">
            <h4>Customer Care</h4>
            <Link to="/faq">FAQs</Link>
            <Link to="/shipping">Shipping Policy</Link>
            <Link to="/returns">Returns & Exchanges</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </div>

          <div className="footer-column footer-contact">
            <h4>Get In Touch</h4>
            <p><Mail /> hello@luxora.com</p>
            <p><Phone /> +20 100 000 0000</p>
            <p><MapPin /> Egypt</p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 LUXORA. All rights reserved.</p>
          <p>Designed & Developed by Nourhan Mahmoud ♡</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;  