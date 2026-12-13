import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { TIERS } from '../config/tiers';
import './PricingModal.css';

const PRODUCT_IDS = {
  pro: import.meta.env.VITE_POLAR_PRO_PRODUCT_ID || '',
  team: import.meta.env.VITE_POLAR_TEAM_PRODUCT_ID || '',
};

export default function PricingModal({ isOpen, onClose }) {
  const { user, plan, isGuest } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleUpgrade = async (tierId) => {
    setError('');

    if (!user || isGuest) {
      setError('Please sign in with Google first to upgrade your plan.');
      return;
    }

    const productId = PRODUCT_IDS[tierId];
    if (!productId) {
      setError('Checkout is not configured yet. Please try again later.');
      return;
    }

    setLoadingPlan(tierId);
    try {
      const response = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          userId: user.uid,
          userEmail: user.email,
          planId: tierId,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Could not start checkout.');
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="pricing-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="pricing-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pricing-header">
          <div>
            <h2>Choose Your Plan</h2>
            <p>Unlock higher character limits, custom links, and exports.</p>
          </div>
          <button className="pricing-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {error && <div className="pricing-error">{error}</div>}

        <div className="pricing-grid">
          {Object.values(TIERS).map((tier) => {
            const isCurrent = plan === tier.id;
            const isPaid = tier.priceMonthly > 0;

            return (
              <div
                key={tier.id}
                className={`pricing-card ${isCurrent ? 'pricing-card--current' : ''}`}
              >
                <div className="pricing-card-top">
                  <h3>{tier.name}</h3>
                  <div className="pricing-price">
                    ${tier.priceMonthly}
                    <span>/mo</span>
                  </div>
                </div>

                <ul className="pricing-features">
                  <li>{tier.maxContentLength.toLocaleString()} characters per note</li>
                  <li>
                    {tier.maxNotes === Infinity ? 'Unlimited notes' : `Up to ${tier.maxNotes} notes`}
                  </li>
                  <li>
                    {tier.maxCollections === Infinity
                      ? 'Unlimited collections'
                      : `Up to ${tier.maxCollections} collections`}
                  </li>
                  <li>{tier.features.customSlugs ? 'Custom share URLs' : 'Standard share URLs'}</li>
                  <li>{tier.features.pdfExport ? 'PDF & Markdown export' : 'Markdown export'}</li>
                </ul>

                <button
                  className="pricing-btn"
                  disabled={isCurrent || !isPaid || loadingPlan === tier.id}
                  onClick={() => handleUpgrade(tier.id)}
                >
                  {isCurrent
                    ? 'Current Plan'
                    : loadingPlan === tier.id
                    ? 'Redirecting...'
                    : isPaid
                    ? `Upgrade to ${tier.name}`
                    : 'Free Plan'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
