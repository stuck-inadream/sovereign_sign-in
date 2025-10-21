import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { claims, setGrant, getLatestAudit } from './consentStore';
import './App.css';

const partnerAppId = 'partner1';

function Dashboard() {
  const location = useLocation();
  const safeModeEnabled = import.meta.env.VITE_SAFE_MODE === '1';
  const [audit, setAudit] = useState(() => getLatestAudit());

  const navLinks = useMemo(
    () => [
      { href: '/', label: 'Dashboard', isActive: location.pathname === '/' },
      {
        href: '/partner',
        label: 'Partner view',
        isActive: location.pathname.startsWith('/partner'),
      },
    ],
    [location.pathname],
  );

  const approve = (claimId, label) => {
    setGrant(partnerAppId, [claimId]);
    setAudit(getLatestAudit());
    toast.success(`${label} claim approved`);
  };

  const denyAll = () => {
    setGrant(partnerAppId, []);
    setAudit(getLatestAudit());
    toast('Data leak blocked', { icon: '!' });
  };

  const auditLine = audit
    ? `${new Date(audit.timestamp).toLocaleTimeString()} - ${audit.appId} -> [${
        audit.claims.length ? audit.claims.join(', ') : 'none'
      }]`
    : 'No grants recorded yet.';

  return (
    <div className="app-shell">
      <Toaster position="top-center" />

      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Sovereign Sign In</p>
          <h1>Granular consent you can show in five minutes.</h1>
          <p>
            Apps knock, you decide. Approve a single claim, ship a signed token, and keep everything
            else locked down.
          </p>
          <ul>
            <li>Per-claim approvals with instant feedback</li>
            <li>JWT proof signed for five minutes via `jose`</li>
            <li>Partner demo verifies the payload client-side</li>
          </ul>
          {safeModeEnabled && (
            <div className="safe-mode" role="status">
              SAFE MODE is on — Clerk is bypassed so you can demo offline.
            </div>
          )}
        </div>
        <div className="hero-card" aria-label="Demo quick stats">
          <div>
            <h2>Demo steps</h2>
            <ol>
              <li>Approve organization on the dashboard</li>
              <li>Partner requests and verifies the token</li>
              <li>Deny all to block the leak &amp; log it</li>
            </ol>
          </div>
          <div className="hero-footer">
            <span className="hero-chip">Consent enforced</span>
            <span className="hero-chip hero-chip--accent">Audit ready</span>
          </div>
        </div>
      </header>

      <nav className="app-nav" aria-label="Primary navigation">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            aria-current={link.isActive ? 'page' : undefined}
            className={`nav-link${link.isActive ? ' nav-link--active' : ''}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <section className="grid-two">
        <article className="card" aria-label="Available identity claims">
          <div className="row">
            <h2>Claims ready to share</h2>
            <Link className="link-button" to="/partner" aria-label="Open partner view">
              Partner view
            </Link>
          </div>

          <div className="claims-grid" role="list">
            {claims.map((claim) => (
              <article key={claim.id} className="claim-card" role="listitem">
                <small className="pill">{claim.id}</small>
                <h3>{claim.label}</h3>
                <p>{claim.value}</p>
              </article>
            ))}
          </div>
        </article>

        <article className="card" aria-label="Respond to consent request">
          <h2>Partner request</h2>
          <p>
            “Stalker App” wants to know where you work. Approve a single claim or deny everything to
            block the data leak.
          </p>

          <div className="button-row">
            <button
              type="button"
              onClick={() => approve('organization', 'Organization')}
              aria-label="Approve sharing of the organization claim"
              className="btn btn--primary"
            >
              Approve organization
            </button>
            <button
              type="button"
              onClick={() => approve('email', 'Email')}
              aria-label="Approve sharing of the email claim"
              className="btn btn--ghost"
            >
              Approve email
            </button>
            <button
              type="button"
              onClick={denyAll}
              aria-label="Deny all requested claims"
              className="btn btn--danger"
            >
              Deny all
            </button>
          </div>
        </article>
      </section>

      <section className="card audit-card" aria-label="Latest consent audit entry">
        <h2>Audit trail</h2>
        <p>{auditLine}</p>
        <p className="audit-help">
          Each decision writes a one-line log. Extend this array or persist it to Postgres after the
          hackathon.
        </p>
      </section>
    </div>
  );
}

export default Dashboard;
