import { SignJWT, jwtVerify } from 'jose';

export type SovereignTokenPayload = {
  sub: string;
  appId: string;
  claims: string[];
  iat: number;
  exp: number;
};

const FIVE_MINUTES_SECONDS = 5 * 60;
const encoder = new TextEncoder();

function getSecret(): Uint8Array {
  const secret = import.meta.env.VITE_JWT_SECRET;

  if (!secret) {
    throw new Error('Set VITE_JWT_SECRET to sign Sovereign Sign In tokens.');
  }

  return encoder.encode(secret);
}

export async function signClaims(sub: string, appId: string, claimTypes: string[]): Promise<string> {
  const secret = getSecret();
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload: SovereignTokenPayload = {
    sub,
    appId,
    claims: claimTypes,
    iat: issuedAt,
    exp: issuedAt + FIVE_MINUTES_SECONDS,
  };

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + FIVE_MINUTES_SECONDS)
    .sign(secret);
}

export async function verifyToken(token: string): Promise<SovereignTokenPayload> {
  const secret = getSecret();
  const { payload } = await jwtVerify<SovereignTokenPayload>(token, secret);
  return payload;
}
