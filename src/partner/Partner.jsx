import { useState } from 'react';
import { Link } from 'react-router-dom';
import { claims, getGrant } from '../consentStore';
import { signClaims, verifyToken } from '../tokens';
import '../App.css';

const partnerAppId = 'partner1';

function Partner() {
  const [status, setStatus] = useState('Request access to see approved claims.');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const requestGrant = async () => {
    setError(null);
    setResult(null);
    setStatus('Requesting consent grant...');

    const grant = getGrant(partnerAppId);

    if (!grant || grant.length === 0) {
      setStatus('No grant for this app');
      setResult({ summary: buildSummary([], claims) });
      return;
    }

    const allowedClaims = claims.filter((claim) => grant.includes(claim.id));
    const blockedClaims = claims.filter((claim) => !grant.includes(claim.id));

    const payload = Object.fromEntries(allowedClaims.map((claim) => [claim.id, claim.value]));

    try {
      const token = await signClaims('demo-user', partnerAppId, Object.keys(payload));
      const verified = await verifyToken(token);

      setStatus('Grant received');
      setResult({
        summary: buildSummary(allowedClaims, blockedClaims),
        payload,
        token,
        verified,
      });
    } catch (verificationError) {
      setStatus('Verification failed');
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : 'Unable to verify the consent token.',
      );
    }
  };

  return (
    <div className="partner-shell" aria-label="Partner consent verification">
      <header className="partner-header">
        <p className="eyebrow">Partner integration</p>
        <h1>Only approved claims arrive here.</h1>
        <p>
          This mock partner asks for multiple identity claims, but jose verification proves it only
          receives what the user approved.
        </p>
      </header>

      <div className="button-row">
        <Link to="/" className="btn" aria-label="Back to the dashboard">
          ← Back to dashboard
        </Link>
        <button
          type="button"
          className="btn btn--primary"
          onClick={requestGrant}
          aria-label="Request the latest consent grant"
        >
          Request consent grant
        </button>
      </div>

      <section className="card stack" aria-label="Partner request details">
        <h2>What the partner is requesting</h2>
        <p>
          The app asks for <strong>organization</strong> and <strong>location</strong>. Grant one to
          prove the flow, deny all to show the safeguard moment.
        </p>
        <ul className="request-list">
          <li>organization — needed for workplace directory</li>
          <li>location — rejected by default</li>
        </ul>
      </section>

      <section className="card status-card" aria-live="polite">
        <div className="status-header">
          <h2>Status</h2>
          <span className="pill">{status}</span>
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {result?.summary && <p>{result.summary}</p>}
        {!result && !error && <p className="muted">Request a grant to populate the payload.</p>}
      </section>

      {result?.token && (
        <section className="card" aria-label="Signed consent token">
          <h2>Signed token (HS256)</h2>
          <pre className="mono">{result.token}</pre>
        </section>
      )}

      {result?.verified && (
        <section className="card" aria-label="Verified consent payload">
          <h2>Verified payload</h2>
          <pre className="mono">{JSON.stringify(result.verified, null, 2)}</pre>
        </section>
      )}
    </div>
  );
}

function buildSummary(allowed, blocked = []) {
  const allowedLabels = allowed.length
    ? allowed.map((claim) => claim.label.toLowerCase()).join(', ')
    : 'none';

  const blockedLabels = blocked.length
    ? blocked.map((claim) => claim.label.toLowerCase()).join(', ')
    : 'none';

  return `Received: ${allowedLabels}. Blocked: ${blockedLabels}.`;
}

export default Partner;
