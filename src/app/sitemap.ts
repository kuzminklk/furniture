import type {MetadataRoute} from 'next';
import {locales} from '@/i18n/routing';
import {site} from '@/lib/site';
import {readCatalogServer} from '@/lib/cms-storage';
import {JOURNAL_ARTICLES} from '@/content/journal';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const catalog = await readCatalogServer();
	const staticPaths = [
		'',
		'/catalog',
		'/interiors',
		'/about',
		'/journal',
		'/contacts',
		'/privacy',
		'/credits',
	];

	const productPaths = catalog.products.map((p) => `/catalog/${p.slug}`);
	const journalPaths = JOURNAL_ARTICLES.map((a) => `/journal/${a.slug}`);
	const allPaths = [...staticPaths, ...productPaths, ...journalPaths];
	const now = new Date();

	const entries: MetadataRoute.Sitemap = [];
	for (const path of allPaths) {
		for (const locale of locales) {
			entries.push({
				url: `${site.url}/${locale}${path}`,
				lastModified: now,
				changeFrequency: path === '' || path === '/catalog' ? 'weekly' : 'monthly',
				priority: path === '' ? 1.0 : path === '/catalog' ? 0.9 : 0.7,
				alternates: {
					languages: Object.fromEntries(
						locales.map((l) => [l, `${site.url}/${l}${path}`]),
					),
				},
			});
		}
	}
	return entries;
}
