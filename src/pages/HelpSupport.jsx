import React from 'react';
import { Mail, Phone, Clock, FileQuestion } from 'lucide-react';

const HelpSupport = () => {
  return (
    <div style={{ padding: '32px', backgroundColor: '#f8f9fa', minHeight: '100%' }}>
      
      <h1 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1A1A1A' }}>
        Help & Support
      </h1>

      <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '8px', border: '1px solid #EAEAEA', maxWidth: '800px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ 
            width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#FFF0F2', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid #FFE4E8' 
          }}>
            <FileQuestion size={32} color="#A01E35" />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#333', margin: '0 0 8px 0' }}>How can we help you?</h2>
          <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
            Find answers to common questions or reach out to our dedicated merchant support team.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
          
          <div style={{ padding: '24px', backgroundColor: '#F9F9F9', borderRadius: '8px', border: '1px solid #E6E6E6', textAlign: 'center' }}>
            <Phone size={24} color="#666" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#333', margin: '0 0 8px 0' }}>Call Us</h3>
            <p style={{ fontSize: '14px', color: '#666', margin: '0 0 16px 0' }}>Available Mon-Sat, 9 AM to 6 PM</p>
            <a href="tel:18001802222" style={{ fontSize: '16px', fontWeight: '700', color: '#A01E35', textDecoration: 'none' }}>
              1800 180 2222
            </a>
          </div>

          <div style={{ padding: '24px', backgroundColor: '#F9F9F9', borderRadius: '8px', border: '1px solid #E6E6E6', textAlign: 'center' }}>
            <Mail size={24} color="#666" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#333', margin: '0 0 8px 0' }}>Email Support</h3>
            <p style={{ fontSize: '14px', color: '#666', margin: '0 0 16px 0' }}>Drop us a line anytime</p>
            <a href="mailto:merchantsupport@pnb.co.in" style={{ fontSize: '14px', fontWeight: '600', color: '#A01E35', textDecoration: 'none' }}>
              merchantsupport@pnb.co.in
            </a>
          </div>

          <div style={{ padding: '24px', backgroundColor: '#F9F9F9', borderRadius: '8px', border: '1px solid #E6E6E6', textAlign: 'center' }}>
            <Clock size={24} color="#666" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#333', margin: '0 0 8px 0' }}>Response Time</h3>
            <p style={{ fontSize: '14px', color: '#666', margin: '0' }}>We typically reply within 24 hours.</p>
          </div>

        </div>

        <div>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#333', margin: '0 0 16px 0', borderBottom: '1px solid #EAEAEA', paddingBottom: '16px' }}>
            Frequently Asked Questions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', borderRadius: '6px', backgroundColor: '#F9F9F9' }}>
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#333', margin: '0 0 8px 0' }}>How do I download my monthly transaction reports?</p>
              <p style={{ fontSize: '13px', color: '#666', margin: 0, lineHeight: 1.5 }}>You can navigate to the Transaction Reports tab, select "Monthly" from the filter options, select your desired month, and click Download to get the CSV file.</p>
            </div>
            <div style={{ padding: '16px', borderRadius: '6px', backgroundColor: '#F9F9F9' }}>
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#333', margin: '0 0 8px 0' }}>How long does it take for language updates to reflect on my soundbox?</p>
              <p style={{ fontSize: '13px', color: '#666', margin: 0, lineHeight: 1.5 }}>Language updates are sent remotely to your terminal. Please ensure your soundbox is powered on and connected to the network, and allow up to 15 minutes for it to sync the new configuration.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HelpSupport;
