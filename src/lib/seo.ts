import type {Metadata} from 'next';
import {locales, type Locale} from '@/i18n/routing';
import {site, siteBrandName} from './site';

export function absoluteUrl(locale: Locale, path = ''): string {
	return `${site.url}/${locale}${path}`;
}

export function languageAlternates(path = ''): Record<string, string> {
	return Object.fromEntries(locales.map((locale) => [locale, absoluteUrl(locale, path)]));
}

type PageMetadataInput = {
	locale: Locale;
	path?: string;
	title?: string;
	description?: string;
	imageAlt?: string;
	noIndex?: boolean;
};

export function pageMetadata({
	locale,
	path = '',
	title,
	description,
	imageAlt,
	noIndex = false,
}: PageMetadataInput): Metadata {
	const canonical = absoluteUrl(locale, path);
	const ogImage = `${site.url}/og/${locale}.png`;

	return {
		title,
		description,
		robots: noIndex ? {index: false, follow: false} : undefined,
		alternates: {
			canonical,
			languages: languageAlternates(path),
		},
		openGraph: {
			type: 'website',
			url: canonical,
			siteName: siteBrandName[locale],
			locale,
			title,
			description,
			images: [
				{url: ogImage, width: 1200, height: 630, alt: imageAlt ?? siteBrandName[locale]},
			],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [ogImage],
		},
	};
}
