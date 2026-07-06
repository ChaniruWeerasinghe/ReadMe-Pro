import React from 'react';
import './LegalPage.css';

export default function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="legal-page">
      <div className="legal-page__content animate-fade-in-up">
        <h1 className="legal-page__title">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <span className="legal-page__last-updated">Last Updated: {new Date().toLocaleDateString()}</span>

        {isPrivacy ? (
          <>
            <div className="legal-page__section">
              <h2 className="legal-page__section-title">1. Introduction</h2>
              <p className="legal-page__text">
                Welcome to ReadMe. We respect your privacy and are committed to protecting your personal data. 
                This privacy policy will inform you as to how we look after your personal data when you visit our 
                website and tell you about your privacy rights.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">2. Data We Collect</h2>
              <p className="legal-page__text">
                We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:
              </p>
              <ul className="legal-page__list">
                <li><strong>Identity Data:</strong> includes first name, last name, username or similar identifier, and profile picture.</li>
                <li><strong>Contact Data:</strong> includes email address.</li>
                <li><strong>Content Data:</strong> includes the notes, documents, and markdown you create on our platform.</li>
                <li><strong>Technical Data:</strong> includes internet protocol (IP) address, browser type and version, time zone setting and location.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">3. How We Use Your Data</h2>
              <p className="legal-page__text">
                We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:
              </p>
              <ul className="legal-page__list">
                <li>To provide and maintain our service, including to monitor the usage of our service.</li>
                <li>To manage your account and authentication via third-party providers (like Google).</li>
                <li>To securely store and sync your notes across devices.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">4. Data Security</h2>
              <p className="legal-page__text">
                We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorised way, altered or disclosed. We use industry-standard encryption for data at rest and in transit.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="legal-page__section">
              <h2 className="legal-page__section-title">1. Acceptance of Terms</h2>
              <p className="legal-page__text">
                By accessing or using ReadMe, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, then you may not access the service.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">2. User Accounts</h2>
              <p className="legal-page__text">
                When you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">3. Content and Ownership</h2>
              <p className="legal-page__text">
                Our Service allows you to post, link, store, share and otherwise make available certain information, text, graphics, or other material. You retain all of your ownership rights in your content, but you grant us a license to host, store, and display that content on the platform.
              </p>
              <p className="legal-page__text">
                You are solely responsible for the content that you create. You must not create content that is illegal, offensive, or violates the rights of others.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">4. Limitation of Liability</h2>
              <p className="legal-page__text">
                In no event shall ReadMe, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
