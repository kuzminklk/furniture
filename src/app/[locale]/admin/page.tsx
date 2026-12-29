import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import SupplyCmsManager from '@/components/cms/SupplyCmsManager';

type PageProps = {
	params: Promise<{locale: string}>;
	searchParams: Promise<{edit?: string}>;
};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'cms'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/admin',
		title: t('title'),
		description: t('subtitle'),
		noIndex: true,
	});
}

export default async function AdminCmsPage({params, searchParams}: PageProps) {
	const {locale} = await params;
	const sp = await searchParams;
	setRequestLocale(locale);

	return (
		<section className="section" style={{paddingTop: '7.5rem'}}>
			<div className="container">
				<SupplyCmsManager initialEditSlug={sp.edit} />
			</div>
		</section>
	);
}
