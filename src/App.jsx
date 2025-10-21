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

      <header className="app-header">
        <p className="eyebrow">Sovereign Sign In</p>
        <h1>Apps knock. You decide what leaves the room.</h1>
        <p>
          Approve only the claims a partner should see. Approved data is wrapped in a signed token
          so it stays verifiable.
        </p>
        {safeModeEnabled && (
          <div className="safe-mode" role="status">
            Running in SAFE MODE -- Clerk is bypassed so the demo works offline.
          </div>
        )}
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

      <section className="card" aria-label="Available identity claims">
        <div className="row">
          <h2>Claims ready to share</h2>
          <Link className="link-button" to="/partner" aria-label="Open partner view">
            Partner view
          </Link>
        </div>

        <div className="claims-grid" role="list">
          {claims.map((claim) => (
            <article key={claim.id} className="claim-card" role="listitem">
              <h3>{claim.label}</h3>
              <p>{claim.value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card" aria-label="Respond to consent request">
        <h2>Partner request</h2>
        <p>
          The partner app is asking for the organization or email claim. Approve one or block them
          all to enforce consent at the data layer.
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
            className="btn btn--primary"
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
      </section>

      <section className="card" aria-label="Latest consent audit entry">
        <h2>Audit trail</h2>
        <p>{auditLine}</p>
      </section>
    </div>
  );
}

export default Dashboard;
