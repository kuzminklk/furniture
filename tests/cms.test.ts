import {describe, expect, it} from 'vitest';
import {readCatalogServer, validateCatalog} from '@/lib/cms-storage';
import {createSessionToken, verifySessionToken} from '@/lib/cms-auth';

describe('CMS storage validation & auth', () => {
	it('reads and validates the baseline data/catalog.json', async () => {
		const data = await readCatalogServer();
		expect(data.products.length).toBeGreaterThanOrEqual(20);
		const validated = validateCatalog(data);
		expect(validated.products.length).toBe(data.products.length);
	});

	it('rejects duplicate slugs and negative prices', async () => {
		const data = await readCatalogServer();
		const dup = {...data, products: [data.products[0], {...data.products[0], id: 'other-id'}]};
		expect(() => validateCatalog(dup)).toThrow(/Duplicate product slug/);

		const neg = {
			...data,
			products: [{...data.products[0], priceByn: -10}],
		};
		expect(() => validateCatalog(neg)).toThrow(/Invalid priceByn/);
	});

	it('verifies HMAC session tokens when password protection is enabled', () => {
		const prev = process.env.CMS_ADMIN_PASSWORD;
		process.env.CMS_ADMIN_PASSWORD = 'test-secret-password';
		try {
			const now = 1_700_000_000_000;
			const token = createSessionToken(now);
			expect(verifySessionToken(token, now + 1000)).toBe(true);
			expect(verifySessionToken(`${token}tampered`, now + 1000)).toBe(false);
			expect(verifySessionToken(token, now + 1000 * 60 * 60 * 24)).toBe(false);
		} finally {
			if (prev === undefined) delete process.env.CMS_ADMIN_PASSWORD;
			else process.env.CMS_ADMIN_PASSWORD = prev;
		}
	});
});
