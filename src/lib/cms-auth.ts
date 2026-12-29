import {createHmac, timingSafeEqual} from 'node:crypto';
import type {CmsStorageMode} from './catalog-types';

export const CMS_SESSION_COOKIE = 'alfa_cms_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function detectCmsStorageMode(): CmsStorageMode {
	if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
		return 'github';
	}
	if (process.env.NODE_ENV !== 'production' || process.env.CMS_LOCAL_WRITE === 'true') {
		return 'local';
	}
	return 'demo';
}

export function isCmsPasswordRequired(): boolean {
	return Boolean(
		process.env.CMS_ADMIN_PASSWORD && process.env.CMS_ADMIN_PASSWORD.trim().length > 0,
	);
}

function getSigningSecret(): string {
	return (
		process.env.CMS_SESSION_SECRET ||
		process.env.CMS_ADMIN_PASSWORD ||
		'alfa-local-dev-session-key'
	);
}

export function verifyCmsPassword(candidate: string): boolean {
	const expected = process.env.CMS_ADMIN_PASSWORD?.trim();
	if (!expected) return true;
	const a = Buffer.from(candidate);
	const b = Buffer.from(expected);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}

export function createSessionToken(nowMs = Date.now()): string {
	const exp = nowMs + SESSION_TTL_MS;
	const payload = `alfa-cms.${exp}`;
	const sig = createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
	return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined, nowMs = Date.now()): boolean {
	if (!isCmsPasswordRequired()) return true;
	if (!token) return false;
	const parts = token.split('.');
	if (parts.length !== 3 || parts[0] !== 'alfa-cms') return false;
	const exp = Number(parts[1]);
	if (!Number.isFinite(exp) || exp < nowMs) return false;
	const payload = `${parts[0]}.${parts[1]}`;
	const expectedSig = createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
	const a = Buffer.from(parts[2]);
	const b = Buffer.from(expectedSig);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}
