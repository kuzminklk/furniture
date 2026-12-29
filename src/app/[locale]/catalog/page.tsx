import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import CatalogView from '@/components/catalog/CatalogView';

type PageProps = {
	params: Promise<{locale: string}>;
	searchParams: Promise<{category?: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'catalog'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/catalog',
		title: t('title'),
		description: t('subtitle'),
	});
}

export default async function CatalogPage({params, searchParams}: PageProps) {
	const {locale} = await params;
	const sp = await searchParams;
	setRequestLocale(locale);
	return <CatalogView initialCategory={sp.category} />;
}
