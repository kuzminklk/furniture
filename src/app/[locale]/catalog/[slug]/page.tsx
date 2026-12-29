import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {getCatalog, getProductBySlug} from '@/lib/catalog';
import {pickText} from '@/lib/format';
import {pageMetadata} from '@/lib/seo';
import ProductDetailView from '@/components/catalog/ProductDetailView';

type PageProps = {
	params: Promise<{locale: string; slug: string}>;
};

export async function generateStaticParams() {
	const catalog = await getCatalog();
	return catalog.products.map((p) => ({slug: p.slug}));
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale, slug} = await params;
	const product = await getProductBySlug(slug);
	if (!product) return {};
	const loc = locale as Locale;
	return pageMetadata({
		locale: loc,
		path: `/catalog/${product.slug}`,
		title: pickText(product.name, loc),
		description: pickText(product.shortDescription, loc),
		imageAlt: pickText(product.name, loc),
	});
}

export default async function ProductDetailPage({params}: PageProps) {
	const {locale, slug} = await params;
	setRequestLocale(locale);
	const product = await getProductBySlug(slug);
	if (!product) notFound();

	return <ProductDetailView initialProduct={product} />;
}
