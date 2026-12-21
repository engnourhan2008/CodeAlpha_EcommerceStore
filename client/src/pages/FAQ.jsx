import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import './FAQ.css';

const questions = [
  {
    question: 'How can I place an order?',
    answer: 'Browse our collection, choose your favorite products, add them to your cart, and complete the checkout form.',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'Currently, Cash on Delivery is available. More payment options may be added later.',
  },
  {
    question: 'How long does shipping take?',
    answer: 'Delivery times depend on your location. Our team will contact you with order details.',
  },
  {
    question: 'Can I return or exchange a product?',
    answer: 'Please contact our support team with your order details to ask about return or exchange options.',
  },
  {
    question: 'How can I track my order?',
    answer: 'You can contact our support team for updates about your order status.',
  },
  {
    question: 'How can I contact LUXORA?',
    answer: 'Visit our Contact Us page and send us a message. We will be happy to help.',
  },
];

function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState(0);

  return (
    <>
      <Navbar />

      <main className="faq-page">
        <section className="faq-header">
          <span>NEED SOME HELP?</span>
          <h1>Frequently Asked Questions</h1>
          <p>Find answers to the most common questions about LUXORA.</p>
        </section>

        <section className="container faq-content">
          {questions.map((item, index) => (
            <div className="faq-item" key={index}>
              <button
                className={`faq-question ${activeQuestion === index ? 'active' : ''}`}
                onClick={() =>
                  setActiveQuestion(
                    activeQuestion === index ? -1 : index
                  )
                }
              >
                <span>{item.question}</span>
                {activeQuestion === index ? <Minus /> : <Plus />}
              </button>

              {activeQuestion === index && (
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default FAQ;