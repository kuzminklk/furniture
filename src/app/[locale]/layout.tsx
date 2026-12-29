import type {Metadata, Viewport} from 'next';
import {Cormorant_Garamond, Manrope} from 'next/font/google';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing, type Locale} from '@/i18n/routing';
import {site, siteBrandName} from '@/lib/site';
import {getCatalog} from '@/lib/catalog';
import {StoreProvider} from '@/components/providers/StoreProvider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import '../globals.css';

const cormorant = Cormorant_Garamond({
	subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
	weight: ['400', '500', '600'],
	style: ['normal', 'italic'],
	display: 'swap',
	variable: '--font-cormorant',
});

const manrope = Manrope({
	subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
	weight: ['300', '400', '500', '600'],
	display: 'swap',
	variable: '--font-manrope',
});

type LocaleLayoutProps = {
	children: React.ReactNode;
	params: Promise<{locale: string}>;
};

export function generateStaticParams() {
	return routing.locales.map((locale) => ({locale}));
}

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: [
		{media: '(prefers-color-scheme: light)', color: '#F5F2EC'},
		{media: '(prefers-color-scheme: dark)', color: '#171814'},
	],
	colorScheme: 'light dark',
};

const THEME_INIT_SCRIPT = `(function(){try{var k='alfa-theme',s=localStorage.getItem(k),t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){}})();`;

export async function generateMetadata({
	params,
}: Omit<LocaleLayoutProps, 'children'>): Promise<Metadata> {
	const {locale: requested} = await params;
	if (!hasLocale(routing.locales, requested)) return {};
	const locale = requested as Locale;
	const t = await getTranslations({locale, namespace: 'meta'});

	return {
		metadataBase: new URL(site.url),
		title: {
			default: t('title'),
			template: `%s — ${t('siteName')}`,
		},
		description: t('description'),
		keywords: t('keywords'),
		applicationName: t('siteName'),
		authors: [{name: 'Digital Belarus', url: site.studio.url}],
		creator: 'Digital Belarus',
		publisher: siteBrandName[locale],
		formatDetection: {telephone: false, address: false, email: false},
		icons: {
			icon: [
				{url: '/favicon.svg', type: 'image/svg+xml'},
				{url: '/icon.png', sizes: '512x512', type: 'image/png'},
			],
			apple: [{url: '/apple-icon.png', sizes: '180x180', type: 'image/png'}],
		},
	};
}

export default async function LocaleLayout({children, params}: LocaleLayoutProps) {
	const {locale} = await params;
	if (!hasLocale(routing.locales, locale)) {
		notFound();
	}

	setRequestLocale(locale);
	const [t, meta, initialCatalog] = await Promise.all([
		getTranslations('a11y'),
		getTranslations('meta'),
		getCatalog(),
	]);

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'FurnitureStore',
		'@id': `${site.url}/${locale}#showroom`,
		name: siteBrandName[locale as Locale],
		url: `${site.url}/${locale}`,
		image: `${site.url}/og/${locale}.png`,
		logo: `${site.url}/icon.png`,
		description: meta('description'),
		email: site.email,
		telephone: site.phones[0].display,
		priceRange: '71–3830 BYN',
		address: {
			'@type': 'PostalAddress',
			streetAddress: 'ул. Советская, 6',
			addressLocality:
				locale === 'en' ? 'Volkovysk' : locale === 'be' ? 'Ваўкавыск' : 'Волковыск',
			addressRegion: locale === 'en' ? 'Grodno Region' : 'Гродненская область',
			postalCode: '231900',
			addressCountry: 'BY',
		},
		geo: {
			'@type': 'GeoCoordinates',
			latitude: site.coordinates.lat,
			longitude: site.coordinates.lng,
		},
		openingHoursSpecification: [
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
				opens: '10:00',
				closes: '19:00',
			},
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Saturday', 'Sunday'],
				opens: '10:00',
				closes: '16:00',
			},
		],
		sameAs: [site.socials.instagram, site.socials.odnoklassniki],
	};

	return (
		<html
			lang={locale}
			className={`${cormorant.variable} ${manrope.variable}`}
			suppressHydrationWarning
		>
			<head>
				<script dangerouslySetInnerHTML={{__html: THEME_INIT_SCRIPT}} />
			</head>
			<body>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
					}}
				/>
				<NextIntlClientProvider>
					<StoreProvider initialCatalog={initialCatalog}>
						<span id="top" className="anchor-top" aria-hidden="true" />
						<a className="skip-link" href="#main">
							{t('skipToContent')}
						</a>
						<Header />
						<main id="main">{children}</main>
						<Footer />
					</StoreProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
