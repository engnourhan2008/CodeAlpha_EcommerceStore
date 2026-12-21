
import { useState } from 'react';
import { Send } from 'lucide-react';
import './Newsletter.css';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setMessage('Thank you for subscribing!');
    setEmail('');
  };

  return (
    <section className="newsletter-section">
      <div className="container">
        <div className="newsletter-content">
          <span className="section-label">STAY INSPIRED</span>

          <h2>Something Beautiful<br />Is Coming Your Way.</h2>

          <p>
            Subscribe to receive updates, exclusive offers
            and a little inspiration in your inbox.
          </p>

          <form className="newsletter-form" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit">
              Subscribe <Send size={16} />
            </button>
          </form>

          {message && <p className="newsletter-message">{message}</p>}

          <small>By subscribing, you agree to receive our updates.</small>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
