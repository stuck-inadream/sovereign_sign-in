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
          Request the latest consent grant to see which claims the user allowed. Tokens are signed
          for five minutes so you can verify them on the client.
        </p>
      </header>

      <div className="button-row">
        <Link to="/" className="btn" aria-label="Back to the dashboard">
          Back to dashboard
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

      <section className="card" aria-live="polite">
        <h2>Status</h2>
        <p>{status}</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {result?.summary && <p>{result.summary}</p>}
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
