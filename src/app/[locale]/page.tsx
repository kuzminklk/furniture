import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import HomeSections from '@/components/sections/HomeSections';

type HomeProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: HomeProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'meta'});
	return pageMetadata({
		locale: locale as Locale,
		path: '',
		title: t('title'),
		description: t('description'),
	});
}

export default async function HomePage({params}: HomeProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	return <HomeSections />;
}
