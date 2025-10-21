import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider, SignedIn, SignedOut, SignIn } from '@clerk/clerk-react';
import ErrorBoundary from './ErrorBoundary.jsx';
import AppRouter from './router.jsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root is missing. Sovereign Sign In cannot hydrate.');
}

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const safeModeEnabled = import.meta.env.VITE_SAFE_MODE === '1';

const GuardScreen = () => (
  <div
    style={{
      fontFamily: 'system-ui, sans-serif',
      margin: '12vh auto',
      maxWidth: 540,
      padding: '2.75rem',
      borderRadius: '1.5rem',
      backgroundColor: '#ffffff',
      border: '1px solid rgba(148, 163, 184, 0.28)',
      boxShadow: '0 28px 70px rgba(15, 23, 42, 0.1)',
    }}
  >
    <h1 style={{ margin: '0 0 1rem', fontSize: '1.85rem', color: '#0f172a' }}>
      Add your Clerk publishable key
    </h1>
    <p style={{ margin: '0 0 1rem', color: '#475569', lineHeight: 1.6 }}>
      Sovereign Sign In requires <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>.env.local</code>.
      Paste a valid key and restart <code>npm run dev</code> to enable Clerk.
    </p>
    <p style={{ margin: 0, color: '#475569', lineHeight: 1.6 }}>
      Debugging without Clerk? Temporarily set <code>VITE_SAFE_MODE=1</code>, restart the dev server,
      and continue the demo offline.
    </p>
  </div>
);

const SignedOutMessage = () => (
  <div
    style={{
      display: 'grid',
      gap: '1.25rem',
      justifyItems: 'center',
      fontFamily: 'system-ui, sans-serif',
      margin: '10vh auto',
      maxWidth: 480,
      padding: '2.5rem',
      borderRadius: '1.75rem',
      backgroundColor: '#ffffff',
      border: '1px solid rgba(148, 163, 184, 0.24)',
      boxShadow: '0 32px 70px rgba(15, 23, 42, 0.12)',
      textAlign: 'center',
    }}
  >
    <div>
      <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.65rem', color: '#0f172a' }}>
        Sign in to manage your claims
      </h1>
      <p style={{ margin: 0, color: '#475569', lineHeight: 1.6 }}>
        Clerk confirms who you are, then Sovereign Sign In handles which claims leave the room.
      </p>
    </div>
    <SignIn appearance={{ elements: { card: { boxShadow: '0 24px 60px rgba(15,23,42,0.12)' } } }} />
  </div>
);

const root = ReactDOM.createRoot(rootElement);

let appTree = null;

if (!safeModeEnabled && !clerkPublishableKey) {
  appTree = <GuardScreen />;
} else if (safeModeEnabled) {
  appTree = <AppRouter />;
} else {
  appTree = (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <SignedOut>
        <SignedOutMessage />
      </SignedOut>
      <SignedIn>
        <AppRouter />
      </SignedIn>
    </ClerkProvider>
  );
}

root.render(
  <React.StrictMode>
    <ErrorBoundary>{appTree}</ErrorBoundary>
  </React.StrictMode>,
);
