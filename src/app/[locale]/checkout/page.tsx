import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import CheckoutView from '@/components/cart/CheckoutView';

type PageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'checkout'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/checkout',
		title: t('title'),
		noIndex: true,
	});
}

export default async function CheckoutPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	return <CheckoutView />;
}
