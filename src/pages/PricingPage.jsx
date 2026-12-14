import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../config/firebase';
import { useToast } from '../components/Toast';
import { TIERS } from '../config/tiers';
import './PricingPage.css';

const PRODUCT_IDS = {
  pro: import.meta.env.VITE_POLAR_PRO_PRODUCT_ID || '',
  team: import.meta.env.VITE_POLAR_TEAM_PRODUCT_ID || '',
};

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const TIER_DESCRIPTIONS = {
  free: 'For personal notes and quick markdown sharing.',
  pro: 'For writers and developers needing larger notes and PDF exports.',
  team: 'For power users and teams needing bulk exports and max capacity.',
};

const TIER_ORDER = { free: 0, pro: 1, team: 2 };

const TIER_FEATURES = {
  free: [
    '25,000 characters per note',
    'Up to 25 notes & 3 collections',
    'Markdown & Text export',
    'Public & private link sharing',
  ],
  pro: [
    '150,000 characters per note',
    'Up to 200 notes & 20 collections',
    'PDF, Markdown & Text export',
    'Everything in Free included',
  ],
  team: [
    '500,000 characters per note',
    'Unlimited notes & collections',
    'Bulk collection ZIP export',
    'Everything in Pro included',
  ],
};

export default function PricingPage() {
  const { user, plan, subscriptionInfo, isGuest } = useAuth();
  const toast = useToast();
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [confirmSwitchTier, setConfirmSwitchTier] = useState(null);
  const [switchDiscountNote, setSwitchDiscountNote] = useState(null);
  const [showPromoInfo, setShowPromoInfo] = useState(false);

  const openCustomerPortal = async (loadingKey = 'portal') => {
    if (!user || isGuest || !auth.currentUser) return;
    setLoadingPlan(loadingKey);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const response = await fetch('/api/customer-portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Could not open billing portal.');
      }
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const performPlanSwitch = async (tierId) => {
    setConfirmSwitchTier(null);
    setLoadingPlan(tierId);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const response = await fetch('/api/switch-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ planId: tierId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not switch plan.');
      }
      toast.success(`Switched to ${tierId.toUpperCase()}! Syncing...`);
    } catch (err) {
      toast.error(err.message || 'Plan switch failed. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const handlePlanAction = async (tierId) => {
    if (!user || isGuest || !auth.currentUser) {
      toast.error('Please sign in with Google first to manage your plan.');
      return;
    }

    if (plan !== 'free') {
      if (tierId === 'free') {
        await openCustomerPortal(tierId);
        return;
      }
      setSwitchDiscountNote(null);
      setConfirmSwitchTier(tierId);
      try {
        const idToken = await auth.currentUser.getIdToken();
        const res = await fetch(`/api/switch-plan?planId=${encodeURIComponent(tierId)}`, {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          setSwitchDiscountNote(data?.discountNote || null);
        }
      } catch {
        // Keep modal open even if discount check fails
      }
      return;
    }

    const productId = PRODUCT_IDS[tierId];
    if (!productId) {
      toast.error('Checkout is not configured yet. Please try again later.');
      return;
    }

    setLoadingPlan(tierId);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const response = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Could not start checkout.');
      }

      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="pricing-page animate-fade-in">
      <div className="pricing-page__container">
        <div className="pricing-page__nav">
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowLeftIcon />
            <span>{user ? 'Back to Dashboard' : 'Back to Home'}</span>
          </Link>
          {plan !== 'free' && (
            <button
              className="btn btn-ghost btn-sm"
              disabled={loadingPlan === 'portal'}
              onClick={() => openCustomerPortal('portal')}
            >
              {loadingPlan === 'portal' ? 'Opening...' : 'Manage Billing / Cancel'}
            </button>
          )}
        </div>

        <header className="pricing-page__header">
          <span className="pricing-page__eyebrow">Plans &amp; Pricing</span>
          <h1 className="pricing-page__title">Simple, transparent pricing.</h1>
          <p className="pricing-page__subtitle">
            Start free with 25,000 characters per note. Upgrade anytime for higher limits, PDF exports, and bulk downloads.
          </p>
        </header>

        <div className="pricing-page__grid">
          {Object.values(TIERS).map((tier) => {
            const isCurrent = plan === tier.id;
            const isPaid = tier.priceMonthly > 0;
            const isFeatured = tier.id === 'pro';
            const isUpgrade = TIER_ORDER[tier.id] > TIER_ORDER[plan];
            const renewalDate =
              isCurrent && isPaid && subscriptionInfo?.currentPeriodEnd
                ? new Date(subscriptionInfo.currentPeriodEnd).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : null;

            return (
              <section
                key={tier.id}
                className={`pricing-tier ${isFeatured ? 'pricing-tier--featured' : ''} ${
                  isCurrent ? 'pricing-tier--current' : ''
                }`}
              >
                <div className="pricing-tier__head">
                  <div className="pricing-tier__title-row">
                    <h2>{tier.name}</h2>
                    {isFeatured && !isCurrent && (
                      <span className="pricing-tier__badge">Popular</span>
                    )}
                    {isCurrent && (
                      <span className="pricing-tier__badge pricing-tier__badge--active">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="pricing-tier__desc">{TIER_DESCRIPTIONS[tier.id]}</p>

                  <div className="pricing-tier__price-wrap">
                    <div className="pricing-tier__price">
                      <span className="pricing-tier__amount">${tier.priceMonthly}</span>
                      <span className="pricing-tier__period">/month</span>
                    </div>
                    {renewalDate && (
                      <span className="pricing-tier__renewal">
                        {subscriptionInfo.cancelAtPeriodEnd
                          ? `Ends ${renewalDate}`
                          : `Renews ${renewalDate}`}
                      </span>
                    )}
                  </div>
                </div>

                <ul className="pricing-tier__features">
                  {TIER_FEATURES[tier.id].map((feature) => (
                    <li key={feature}>
                      <CheckIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {!(plan === 'free' && isPaid) && (
                <button
                  className={`btn ${isUpgrade ? 'btn-solid' : 'btn-ghost'} pricing-tier__cta ${
                    !isUpgrade && !isCurrent ? 'pricing-tier__cta--outline' : ''
                  }`}
                  disabled={isCurrent || (plan === 'free' && !isPaid) || loadingPlan === tier.id}
                  onClick={() => handlePlanAction(tier.id)}
                >
                  {isCurrent
                    ? 'Current Plan'
                    : loadingPlan === tier.id
                    ? 'Redirecting...'
                    : plan !== 'free'
                    ? isPaid
                      ? isUpgrade
                        ? `Upgrade to ${tier.name}`
                        : `Downgrade to ${tier.name}`
                      : 'Downgrade to Free'
                    : isPaid
                    ? `Upgrade to ${tier.name}`
                    : 'Included Free'}
                </button>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {confirmSwitchTier && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setConfirmSwitchTier(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '480px',
              background: 'var(--bg-elevated, var(--bg-primary, #111111))',
              color: 'var(--text-primary, #f4f4f5)',
              border: '1px solid var(--border-color, rgba(255,255,255,0.12))',
              borderRadius: '16px',
              padding: '1.5rem',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', fontWeight: 700 }}>
              {confirmSwitchTier === 'team' ? 'Upgrade to Team?' : 'Switch to Pro?'}
            </h3>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.95rem' }}>
              New plan price: <strong>{confirmSwitchTier === 'team' ? '$15/mo' : '$6/mo'}</strong>
            </p>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.875rem', lineHeight: 1.5, color: 'var(--text-secondary, #a1a1aa)' }}>
              {confirmSwitchTier === 'team'
                ? 'You will only pay the price difference for the days left in this month.'
                : 'Your unused days on the current plan will be credited toward your next bill.'}
            </p>
            {switchDiscountNote && (
              <p style={{ margin: '0 0 1.25rem', fontSize: '0.875rem', lineHeight: 1.5, fontWeight: 500, color: 'var(--text-primary, #f4f4f5)' }}>
                {switchDiscountNote}
              </p>
            )}
            <div
              style={{
                margin: '0 0 1.25rem',
                fontSize: '0.8rem',
                lineHeight: 1.45,
                color: 'var(--text-secondary, #a1a1aa)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.45rem', marginBottom: '0.35rem' }}>
                <strong style={{ color: 'var(--text-primary, #f4f4f5)' }}>
                  Have a promo code?
                </strong>
                <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                  <button
                    type="button"
                    aria-label="Promo code details"
                    onClick={() => setShowPromoInfo((prev) => !prev)}
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '999px',
                      border: '1px solid var(--border-color, rgba(255,255,255,0.2))',
                      background: 'transparent',
                      color: 'var(--text-secondary, #a1a1aa)',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      lineHeight: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    i
                  </button>
                  {showPromoInfo && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 'calc(100% + 8px)',
                        right: 0,
                        width: '340px',
                        maxWidth: '85vw',
                        zIndex: 1300,
                        background: 'var(--bg-elevated, var(--bg-primary, #111111))',
                        color: 'var(--text-secondary, #a1a1aa)',
                        border: '1px solid var(--border-color, rgba(255,255,255,0.16))',
                        borderRadius: '12px',
                        padding: '0.85rem 1rem',
                        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)',
                        fontSize: '0.78rem',
                        lineHeight: 1.45,
                      }}
                    >
                      <strong style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-primary, #f4f4f5)' }}>
                        How promo codes work
                      </strong>
                      <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                        <li><strong>Switching plans:</strong> New promo codes cannot be entered here. Any active ongoing discount will carry over automatically.</li>
                        <li style={{ marginTop: '0.25rem' }}><strong>Using a new code:</strong> Cancel your current plan first, then subscribe to the new plan and apply your code at checkout.</li>
                        <li style={{ marginTop: '0.25rem' }}><strong>One-time codes:</strong> First-payment-only codes do not apply again when switching plans.</li>
                        <li style={{ marginTop: '0.25rem' }}><strong>Code limits:</strong> Some codes are limited to specific plans or have a per-customer usage limit.</li>
                      </ul>
                    </div>
                  )}
                </span>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                <li>Promo codes can only be applied at a new checkout.</li>
                <li style={{ marginTop: '0.25rem' }}>
                  Cancel your current plan in <strong>Downgrade to Free</strong> (now or at period end), then subscribe to the new plan with your code.
                </li>
              </ul>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setConfirmSwitchTier(null)}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '10px',
                  background: 'transparent',
                  color: 'var(--text-primary, #f4f4f5)',
                  border: '1px solid var(--border-color, rgba(255,255,255,0.18))',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => performPlanSwitch(confirmSwitchTier)}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '10px',
                  background: 'var(--accent-primary, #4f46e5)',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Confirm Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
