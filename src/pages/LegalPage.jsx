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
        <span className="legal-page__last-updated">
          ReadMe by C-Stacks &middot; Colombo, Sri Lanka &middot; Effective December 2026
        </span>

        {isPrivacy ? (
          <>
            <div className="legal-page__section">
              <h2 className="legal-page__section-title">1. Introduction &amp; Scope</h2>
              <p className="legal-page__text">
                Welcome to ReadMe (&ldquo;ReadMe&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), a structured note-sharing, markdown, and code-snippet platform operated under C-Stacks in Colombo, Sri Lanka, accessible at readme.cstacks.app (the &ldquo;Service&rdquo;). We respect your privacy and are committed to protecting the personal data and content you entrust to us.
              </p>
              <p className="legal-page__text">
                This Privacy Policy explains what information we collect, how we use and safeguard it, how third-party infrastructure and payment providers process data on our behalf, and the rights you hold regarding your personal information. By creating an account, browsing shared links, or subscribing to a paid plan, you acknowledge the practices described in this policy.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">2. Information We Collect</h2>
              <p className="legal-page__text">
                We follow a strict data-minimization principle and only collect information necessary to operate ReadMe, sync your notes, and manage your subscription:
              </p>
              <ul className="legal-page__list">
                <li><strong>Account &amp; Identity Data:</strong> When you sign in with Google, we receive your display name, email address, profile photo URL, and unique Firebase user ID. If you use Guest mode, an anonymous session identifier is created.</li>
                <li><strong>Content Data:</strong> The notes, markdown documents, code snippets, collections, titles, and share settings (public, private, download, or edit permissions) that you create and store on the Service.</li>
                <li><strong>Subscription &amp; Billing Data:</strong> Your active plan tier (Free, Pro, or Team), subscription status, billing period end date, auto-renewal status, and payment provider identifiers (customer and subscription IDs).</li>
                <li><strong>Technical &amp; Edge Metadata:</strong> Standard request headers processed by our hosting infrastructure—such as IP address, browser type, device viewport, referring URL, and approximate region—used to route traffic, prevent abuse, and serve dynamic link previews.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">3. Cookies &amp; Local Storage</h2>
              <p className="legal-page__text">
                ReadMe uses essential browser storage and cookies strictly required for core functionality:
              </p>
              <ul className="legal-page__list">
                <li><strong>Authentication Session:</strong> Keeps you signed in across page reloads via Firebase Authentication tokens.</li>
                <li><strong>Theme &amp; UI Preferences:</strong> Remembers your Light or Dark mode selection and editor/view preferences locally in your browser.</li>
              </ul>
              <p className="legal-page__text">
                We do not use invasive cross-site advertising trackers or sell behavioral profiles. You can clear browser storage at any time, though doing so will sign you out and reset local theme preferences.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">4. How We Use Your Information</h2>
              <p className="legal-page__text">
                We process your information solely to deliver and improve ReadMe, including:
              </p>
              <ul className="legal-page__list">
                <li>Authenticating your account and syncing your notes, collections, and share links across devices.</li>
                <li>Rendering shared note pages and Open Graph link previews when you share URLs externally.</li>
                <li>Enforcing plan quotas, character limits, and export features (such as PDF and bulk ZIP exports).</li>
                <li>Processing subscription upgrades, plan switches, and cancellations, and responding to support requests.</li>
                <li>Preventing fraud, unauthorized access, abuse, and violations of our Terms of Service.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">5. Payments &amp; Third-Party Subprocessors</h2>
              <p className="legal-page__text">
                We rely on established third-party infrastructure and payment providers to run ReadMe securely:
              </p>
              <ul className="legal-page__list">
                <li><strong>Polar (polar.sh):</strong> Acts as our Merchant of Record for all paid subscriptions. Polar processes checkout, payment cards, invoicing, and global sales tax/VAT compliance. ReadMe does not collect or store your payment card numbers on our servers.</li>
                <li><strong>Firebase (Google):</strong> Provides authentication and Cloud Firestore database storage for user profiles, notes, collections, share links, and subscription status.</li>
                <li><strong>Vercel &amp; Cloudflare:</strong> Host the web application, run serverless API routes (checkout, customer portal, webhooks, and dynamic meta tags), and provide DNS and edge security.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">6. Data Sharing &amp; Zero Selling Policy</h2>
              <p className="legal-page__text">
                We do not sell, rent, lease, or trade your personal information or note content to advertisers, data brokers, or third-party marketers under any circumstances.
              </p>
              <p className="legal-page__text">
                Data is shared only: (a) when you explicitly generate and share a public or link-accessible note or collection URL; (b) with the technical subprocessors listed above under strict confidentiality obligations; or (c) if required by a valid legal order or applicable law.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">7. Data Retention &amp; Security Measures</h2>
              <p className="legal-page__text">
                We retain your notes, collections, and account metadata for as long as your account remains active or until you delete them. When you delete a note or collection from your dashboard, it is removed from Firestore. Billing records retained by Polar are governed by statutory tax and accounting requirements.
              </p>
              <p className="legal-page__text">
                All traffic to ReadMe is encrypted in transit via TLS/HTTPS. Database access is governed by strict Firestore Security Rules that isolate private data, prevent unauthorized plan modifications, and validate document ownership on every request.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">8. Your Privacy Rights</h2>
              <p className="legal-page__text">
                Regardless of where you reside, you maintain control over your personal data. Subject to applicable law, you have the right to:
              </p>
              <ul className="legal-page__list">
                <li>Access and export your notes and collections at any time using ReadMe&apos;s built-in export tools.</li>
                <li>Request a copy of the personal account data we hold about you.</li>
                <li>Request correction of inaccurate account details or deletion of your account and associated data.</li>
                <li>Revoke third-party Google sign-in access through your Google Account security settings.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">9. International Data Transfers</h2>
              <p className="legal-page__text">
                Because ReadMe is operated from Sri Lanka and hosted on global cloud infrastructure (Vercel, Cloudflare, Firebase, and Polar), your data may be processed in data centers located outside your country of residence. Our infrastructure partners maintain industry-standard contractual and cryptographic safeguards for cross-border transfers.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">10. Third-Party Links &amp; Children&apos;s Privacy</h2>
              <p className="legal-page__text">
                Notes shared on ReadMe may contain external links created by users. We are not responsible for the privacy practices of external websites. ReadMe is intended for users aged 16 and older, and we do not knowingly collect personal data from children under 16.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">11. Updates &amp; Contact Information</h2>
              <p className="legal-page__text">
                We may update this Privacy Policy from time to time to reflect new features, regulatory changes, or infrastructure updates. The effective date at the top of this page reflects the latest revision. For privacy inquiries, data export requests, or deletion requests, contact us at support@cstacks.app.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="legal-page__section">
              <h2 className="legal-page__section-title">1. Acceptance of Terms</h2>
              <p className="legal-page__text">
                These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of ReadMe (readme.cstacks.app), operated under C-Stacks in Colombo, Sri Lanka (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;). By accessing the Service, signing in, creating content, or purchasing a subscription, you agree to be bound by these Terms. If you disagree with any part of these Terms, you must not use the Service.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">2. Eligibility &amp; User Accounts</h2>
              <p className="legal-page__text">
                You must be at least 16 years old to use ReadMe. When you create an account via Google Sign-In or use a Guest session, you are responsible for maintaining the security of your device and account credentials and for all activity occurring under your account. Guest sessions are temporary and may not persist across devices or cleared browser storage.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">3. Subscriptions, Billing &amp; Plan Limits</h2>
              <p className="legal-page__text">
                ReadMe offers a Free plan as well as paid subscription tiers (Pro and Team) with expanded per-note character limits, higher note and collection quotas, and advanced export capabilities (such as PDF and bulk ZIP exports).
              </p>
              <ul className="legal-page__list">
                <li><strong>Merchant of Record:</strong> All paid subscriptions are processed by Polar (polar.sh), which handles payment collection, invoicing, and applicable global sales taxes or VAT.</li>
                <li><strong>Recurring Billing:</strong> Paid plans are billed on a recurring monthly basis at the rate displayed at checkout unless canceled prior to the next renewal date.</li>
                <li><strong>Promotional Codes:</strong> Promotional or discount codes are subject to their stated redemption limits, product restrictions, and expiration dates.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">4. Cancellations, Upgrades &amp; Downgrades</h2>
              <p className="legal-page__text">
                You can manage your subscription, switch plans, or cancel auto-renewal at any time through the billing portal linked on the Pricing page:
              </p>
              <ul className="legal-page__list">
                <li><strong>Canceling Auto-Renewal:</strong> When you cancel auto-renewal, your paid features remain active until the end of your current billing cycle, after which your account automatically reverts to the Free plan.</li>
                <li><strong>Upgrades &amp; Plan Switches:</strong> Switching between Pro and Team plans is handled via the Polar Customer Portal with prorated adjustments as displayed before confirmation.</li>
                <li><strong>Existing Content on Downgrade:</strong> If your account downgrades to Free, all notes and collections you created during your paid period remain intact and readable. However, creating new items or editing notes beyond Free tier limits requires an active paid plan.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">5. Content Ownership &amp; License</h2>
              <p className="legal-page__text">
                You retain full ownership of all notes, markdown files, code snippets, and collections you create on ReadMe. By storing or sharing content on the Service, you grant us a limited, non-exclusive license to host, store, render, and transmit that content solely as needed to operate ReadMe and display it to anyone you share it with.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">6. Acceptable Use &amp; Prohibited Conduct</h2>
              <p className="legal-page__text">
                You are solely responsible for the content you publish or share. You agree not to use ReadMe to:
              </p>
              <ul className="legal-page__list">
                <li>Store, distribute, or share illegal, defamatory, infringing, or malicious content (including malware, phishing pages, or credential harvesters).</li>
                <li>Attempt to bypass plan limits, database security rules, rate limits, or payment verification checks.</li>
                <li>Scrape, disrupt, or overload the Service or interfere with other users&apos; access.</li>
              </ul>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">7. Platform Intellectual Property</h2>
              <p className="legal-page__text">
                All rights, title, and interest in ReadMe&apos;s software, interface design, branding, and documentation (excluding user-created content) remain the property of C-Stacks. You may not copy, resell, or reverse-engineer the Service except as permitted by applicable law.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">8. Service Availability &amp; Changes</h2>
              <p className="legal-page__text">
                We strive to keep ReadMe fast and reliable, but we do not guarantee uninterrupted or error-free operation. We may modify, suspend, or discontinue features, or adjust plan limits and pricing with reasonable advance notice on the Service.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">9. Account Termination</h2>
              <p className="legal-page__text">
                We reserve the right to suspend or terminate accounts that violate these Terms, abuse platform resources, or engage in fraudulent payment activity. You may stop using the Service and cancel any active subscription at any time.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">10. Disclaimers, Liability &amp; Indemnification</h2>
              <p className="legal-page__text">
                ReadMe is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. To the maximum extent permitted by law, ReadMe and C-Stacks shall not be liable for any indirect, incidental, consequential, or punitive damages, or loss of data or profits, arising from your use of the Service. You agree to indemnify and hold us harmless from claims arising out of content you publish or your breach of these Terms.
              </p>
            </div>

            <div className="legal-page__section">
              <h2 className="legal-page__section-title">11. Governing Law &amp; Contact</h2>
              <p className="legal-page__text">
                These Terms are governed by the laws of the Democratic Socialist Republic of Sri Lanka. Any disputes arising under these Terms shall first be addressed in good faith, and failing resolution, submitted to the competent courts of Colombo, Sri Lanka. For questions about these Terms or your subscription, contact us at support@cstacks.app.
              </p>
            </div>
          </>
        )}

        <div className="legal-page__footer-updated">
          Last updated: December 13, 2026
        </div>
      </div>
    </div>
  );
}
