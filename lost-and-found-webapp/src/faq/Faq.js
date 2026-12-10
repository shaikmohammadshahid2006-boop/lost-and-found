import React, { useEffect, useState } from 'react';
import './Faq.css';
import image from './bg.jpg';

const FAQ_ITEMS = [
  {
    question: 'How does the Lost and Found web app work?',
    answer:
      'Our Lost and Found web app lets users report lost items, submit found items with photos, search across categories, and claim verified matches.',
  },
  {
    question: "What should I do if I've lost something?",
    answer:
      'Sign in, report the lost item with accurate details, and check the Found Items gallery and My Activity smart matches regularly.',
  },
  {
    question: 'Can I search for a lost item without creating an account?',
    answer:
      'No. Creating an account and verifying your email keeps this public lost-and-found platform safe and prevents spam.',
  },
  {
    question: 'What should I do if I find a lost item?',
    answer:
      'Sign in, open Report Found Item, upload a clear photo, and enter the location and description so the owner can find and claim it.',
  },
  {
    question: 'How long does it usually take to find a lost item?',
    answer:
      'Recovery time depends on item uniqueness and description accuracy. Detailed descriptions and photos improve automatic matching.',
  },
  {
    question: 'Is my personal information secure?',
    answer:
      'Yes. Authentication is enforced via verified Supabase Auth JWTs and Postgres Row Level Security so only authorized users access protected data.',
  },
];

const Faq = (props) => {
  const [activeIndex, setActiveIndex] = useState(null);

  const handleToggle = (index) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    if (props.theme !== 'dark') {
      document.body.style.background = `url(${image})`;
    } else {
      document.body.style.background = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${image})`;
    }
    return () => {
      document.body.style.background = null;
    };
  }, [props.theme]);

  return (
    <div>
      <section style={{ color: props.theme === 'dark' ? '#f5f5f5' : '#333', marginBottom: '150px' }}>
        <h1 className="title my-4">FAQs</h1>

        <div
          style={{
            backgroundColor: props.theme === 'dark' ? '#333' : 'whitesmoke',
            paddingLeft: '20px',
            borderRadius: '20px',
            paddingRight: '20px',
            paddingBottom: '50px',
            marginBottom: '50px',
          }}
        >
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = activeIndex === index;
            return (
              <div key={item.question} className={`faq ${isOpen ? 'active' : ''}`}>
                <button
                  type="button"
                  className="question icon-button-reset"
                  style={{ width: '100%', textAlign: 'left', justifyContent: 'space-between' }}
                  onClick={() => handleToggle(index)}
                  aria-expanded={isOpen}
                >
                  <h3>{item.question}</h3>
                  <svg width="15" height="10" viewBox="0 0 42 25" aria-hidden="true">
                    <path d="M3 3L21 21L39 3" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                  </svg>
                </button>
                <div className="answer">
                  <p>{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Faq;
