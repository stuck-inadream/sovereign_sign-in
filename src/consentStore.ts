export type ClaimId = 'email' | 'organization' | 'location';

export type Claim = {
  id: ClaimId;
  label: string;
  value: string;
};

export type AuditEntry = {
  appId: string;
  claims: ClaimId[];
  timestamp: string;
};

const claimList: Claim[] = [
  { id: 'email', label: 'Email', value: 'demo@sovereign.example' },
  { id: 'organization', label: 'Organization', value: 'Sovereign Labs' },
  { id: 'location', label: 'Location', value: 'Remote / Earth' },
];

const grants = new Map<string, ClaimId[]>();
const audits: AuditEntry[] = [];

export const claims = claimList;

export function setGrant(appId: string, allowed: ClaimId[]): void {
  grants.set(appId, [...allowed]);

  const entry: AuditEntry = {
    appId,
    claims: [...allowed],
    timestamp: new Date().toISOString(),
  };

  audits.push(entry);
}

export function getGrant(appId: string): ClaimId[] | undefined {
  const grant = grants.get(appId);
  return grant ? [...grant] : undefined;
}

export function getLatestAudit(): AuditEntry | undefined {
  return audits[audits.length - 1];
}

export function resetGrants(): void {
  grants.clear();
  audits.length = 0;
}
