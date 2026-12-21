
import { ArrowUpRight } from 'lucide-react';
import './Hero.css';

function Hero() {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-content">

          <div className="hero-text">
            <span className="hero-label">
              THE ART OF EVERYDAY LIVING
            </span>

            <h1>
              Elevate Your
              <br />
              Everyday <span>Style.</span>
            </h1>

            <p>
              Discover a curated collection of timeless pieces,
              designed to bring elegance and beauty into every
              detail of your life.
            </p>

            <div className="hero-buttons">
              <a href="/shop" className="hero-primary-btn">
                Shop Collection
                <ArrowUpRight size={18} />
              </a>

              <a href="/about" className="hero-secondary-btn">
                Discover More
              </a>
            </div>

            <div className="hero-note">
              <span></span>
              ELEGANCE IN EVERY DETAIL
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85"
              alt="Luxury shopping collection"
            />

            <div className="hero-image-tag">
              <span>CURATED FOR YOU</span>
              <strong>Simply Timeless.</strong>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Hero;
