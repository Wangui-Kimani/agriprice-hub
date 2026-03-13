'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate form submission
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // In a real application, you would send data to your backend
      console.log('Form submitted:', formData);
      
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      
      // Reset success message after 3 seconds
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      maxWidth: '1200px', 
      margin: '0 auto', 
      padding: '2rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Hero Section */}
      <section style={{
        backgroundColor: '#f5f5f5',
        padding: '3rem 2rem',
        borderRadius: '8px',
        marginBottom: '3rem',
        textAlign: 'center'
      }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          color: '#2e7d32', 
          marginBottom: '1rem' 
        }}>
          Contact Us
        </h1>
        <p style={{ 
          fontSize: '1.1rem', 
          color: '#555', 
          maxWidth: '800px',
          margin: '0 auto'
        }}>
          Have questions or feedback? We'd love to hear from you. Get in touch with our team today.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
        {/* Contact Form */}
        <section>
          <h2 style={{ 
            fontSize: '1.8rem', 
            color: '#2e7d32', 
            marginBottom: '1.5rem',
            borderBottom: '2px solid #2e7d32',
            paddingBottom: '0.5rem'
          }}>
            Send us a Message
          </h2>

          {submitted && (
            <div style={{
              backgroundColor: '#d4edda',
              color: '#155724',
              padding: '1rem',
              borderRadius: '4px',
              marginBottom: '1.5rem',
              borderLeft: '4px solid #28a745'
            }}>
              ✓ Thank you for your message! We'll get back to you soon.
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  boxSizing: 'border-box'
                }}
                placeholder="Your name"
              />
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  boxSizing: 'border-box'
                }}
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Subject
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  boxSizing: 'border-box'
                }}
                placeholder="Message subject"
              />
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Message
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  fontFamily: 'Arial, sans-serif',
                  boxSizing: 'border-box',
                  resize: 'vertical'
                }}
                placeholder="Your message here..."
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                backgroundColor: '#2e7d32',
                color: 'white',
                padding: '0.75rem 1.5rem',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.7 : 1,
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => {
                if (!isLoading) (e.target as HTMLButtonElement).style.backgroundColor = '#1b5e20';
              }}
              onMouseOut={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = '#2e7d32';
              }}
            >
              {isLoading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </section>

        {/* Contact Information */}
        <section>
          <h2 style={{ 
            fontSize: '1.8rem', 
            color: '#2e7d32', 
            marginBottom: '1.5rem',
            borderBottom: '2px solid #2e7d32',
            paddingBottom: '0.5rem'
          }}>
            Contact Information
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Email */}
            <div>
              <h3 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>📧 Email</h3>
              <p style={{ color: '#555', margin: 0 }}>
                <a href="mailto:support@agripricehu.com" style={{ color: '#2e7d32', textDecoration: 'none' }}>
                  support@agripricehub.com
                </a>
              </p>
              <p style={{ color: '#999', fontSize: '0.9rem', margin: '0.5rem 0 0' }}>
                We respond within 24 hours
              </p>
            </div>

            {/* Phone */}
            <div>
              <h3 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>📱 Phone</h3>
              <p style={{ color: '#555', margin: 0 }}>
                <a href="tel:+1234567890" style={{ color: '#2e7d32', textDecoration: 'none' }}>
                  +254 712 567-890
                </a>
              </p>
              <p style={{ color: '#999', fontSize: '0.9rem', margin: '0.5rem 0 0' }}>
                Monday - Friday, 9:00 AM - 5:00 PM (WAT)
              </p>
            </div>

            {/* Office Address */}
            <div>
              <h3 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>📍 Office Address</h3>
              <p style={{ color: '#555', margin: 0, lineHeight: '1.6' }}>
                Agri Price Hub HQ<br />
                123 Agricultural Lane<br />
                Market District<br />
                Kenya
              </p>
            </div>

            {/* Business Hours */}
            <div>
              <h3 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>🕐 Business Hours</h3>
              <p style={{ color: '#555', margin: 0, lineHeight: '1.6' }}>
                Monday - Friday: 9:00 AM - 6:00 PM<br />
                Saturday: 10:00 AM - 4:00 PM<br />
                Sunday: Closed
              </p>
            </div>

            {/* Social Media */}
            <div>
              <h3 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>Follow Us</h3>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <a href="#" style={{ color: '#2e7d32', textDecoration: 'none', fontSize: '1.2rem' }}>Twitter</a>
                <a href="#" style={{ color: '#2e7d32', textDecoration: 'none', fontSize: '1.2rem' }}>Facebook</a>
                <a href="#" style={{ color: '#2e7d32', textDecoration: 'none', fontSize: '1.2rem' }}>LinkedIn</a>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FAQ Section */}
      <section style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #eee' }}>
        <h2 style={{ 
          fontSize: '1.8rem', 
          color: '#2e7d32', 
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          Frequently Asked Questions
        </h2>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1.5rem'
        }}>
          <div style={{ 
            backgroundColor: '#f9f9f9', 
            padding: '1.5rem', 
            borderRadius: '4px',
            borderLeft: '4px solid #2e7d32'
          }}>
            <h4 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>How do I create an account?</h4>
            <p style={{ color: '#555', margin: 0 }}>
              You can sign up on our platform by clicking the "Sign Up" button and filling in your details as a farmer, dealer, or market officer.
            </p>
          </div>

          <div style={{ 
            backgroundColor: '#f9f9f9', 
            padding: '1.5rem', 
            borderRadius: '4px',
            borderLeft: '4px solid #2e7d32'
          }}>
            <h4 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>Is my data secure?</h4>
            <p style={{ color: '#555', margin: 0 }}>
              Yes, we use industry-standard encryption and security protocols to protect your personal and business data.
            </p>
          </div>

          <div style={{ 
            backgroundColor: '#f9f9f9', 
            padding: '1.5rem', 
            borderRadius: '4px',
            borderLeft: '4px solid #2e7d32'
          }}>
            <h4 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>Is there a fee to use the platform?</h4>
            <p style={{ color: '#555', margin: 0 }}>
              Basic features are free for all users. Premium features and analytics are available for a small subscription fee.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
