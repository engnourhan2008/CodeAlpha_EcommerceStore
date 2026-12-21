import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import './Contact.css';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(true);

    setFormData({
      name: '',
      email: '',
      subject: '',
      message: '',
    });
  };

  return (
    <>
      <Navbar />

      <main className="contact-page">
        <section className="contact-header">
          <span>GET IN TOUCH</span>
          <h1>Contact Us</h1>
          <p>We would love to hear from you. Send us a message!</p>
        </section>

        <section className="container contact-content">
          <div className="contact-info">
            <span className="section-label">CONTACT INFORMATION</span>
            <h2>Let's Start a Conversation.</h2>
            <p>
              Have a question about our products or your order?
              Our team is happy to help.
            </p>

            <div className="contact-info-item">
              <Mail />
              <div>
                <h4>Email</h4>
                <p>hello@luxora.com</p>
              </div>
            </div>

            <div className="contact-info-item">
              <Phone />
              <div>
                <h4>Phone</h4>
                <p>+20 100 000 0000</p>
              </div>
            </div>

            <div className="contact-info-item">
              <MapPin />
              <div>
                <h4>Location</h4>
                <p>Egypt</p>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <h2>Send Us a Message</h2>

            <div className="contact-form-group">
              <label>Your Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="contact-form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="contact-form-group">
              <label>Subject</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Message subject"
                required
              />
            </div>

            <div className="contact-form-group">
              <label>Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message..."
                rows="5"
                required
              />
            </div>

            <button type="submit">
              Send Message <Send size={17} />
            </button>

            {success && (
              <p className="contact-success">
                Thank you! Your message has been received.
              </p>
            )}
          </form>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Contact;