import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import './About.css';

function About() {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <section className="about-header">
          <span>OUR STORY</span>
          <h1>About LUXORA</h1>
          <p>
            Redefining everyday elegance through timeless style
            and carefully selected pieces.
          </p>
        </section>

        <section className="container about-content">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=85"
              alt="LUXORA fashion store"
            />
          </div>

          <div className="about-text">
            <span>WHO WE ARE</span>
            <h2>Elegance in Every Detail.</h2>
            <p>
              LUXORA is more than a shopping destination.
              It is a celebration of modern elegance,
              simplicity, and individuality.
            </p>
            <p>
              We bring together fashion, beauty, accessories,
              and home essentials to make everyday living
              feel a little more special.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default About;