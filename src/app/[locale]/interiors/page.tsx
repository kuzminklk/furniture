import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {getCatalog} from '@/lib/catalog';
import {pickText} from '@/lib/format';
import {pageMetadata} from '@/lib/seo';
import ProductCard from '@/components/catalog/ProductCard';
import styles from '@/styles/pages.module.css';

type PageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'interiors'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/interiors',
		title: `${t('title')} ${t('titleItalic')}`,
		description: t('intro'),
	});
}

export default async function InteriorsPage({params}: PageProps) {
	const {locale} = await params;
	const loc = locale as Locale;
	setRequestLocale(locale);
	const [t, catalog] = await Promise.all([getTranslations(), getCatalog()]);

	const collections = catalog.products.filter(
		(p) => p.category === 'living-rooms' || p.category === 'kitchens',
	);

	return (
		<>
			<section className={styles.pageHead}>
				<div className="container">
					<nav className="breadcrumb" aria-label="Breadcrumb">
						<Link href="/">{t('nav.home')}</Link>
						<span>/</span>
						<span>{t('nav.interiors')}</span>
					</nav>
					<p className="eyebrow" style={{marginTop: '1.5rem'}}>
						{t('interiors.eyebrow')}
					</p>
					<h1 className={styles.h1}>
						{t('interiors.title')} <em>{t('interiors.titleItalic')}</em>
					</h1>
					<p className="lead">{t('interiors.intro')}</p>
				</div>
			</section>

			<section className="section section--sand">
				<div className="container">
					<div className={styles.split}>
						<div>
							<p className="eyebrow">{t('home.triptych.cards.2.index')}</p>
							<h2 className={styles.h2} style={{marginTop: '0.5rem'}}>
								{t('interiors.customTitle')}
							</h2>
							<p className="lead" style={{marginTop: '1rem'}}>
								{t('interiors.customBody')}
							</p>
							<div style={{marginTop: '1.75rem'}}>
								<Link href="/contacts" className="btn btn--primary">
									{t('interiors.customCta')}
								</Link>
							</div>
						</div>
						<div className={styles.editorialMedia} style={{aspectRatio: '4 / 3'}}>
							<img
								src="/images/editorial/kitchen-editorial.webp"
								alt={t('interiors.customTitle')}
								className={styles.editorialImg}
							/>
						</div>
					</div>
				</div>
			</section>

			<section className="section">
				<div className="container">
					<h2 className={styles.h2}>{t('interiors.collectionsTitle')}</h2>
					<p className="lead" style={{marginTop: '0.6rem'}}>
						{t('interiors.collectionsIntro')}
					</p>
					<div className={styles.editorialCards}>
						{collections.map((item) => (
							<ProductCard key={item.id} product={item} />
						))}
					</div>
					<div style={{marginTop: '2.5rem'}}>
						<Link href="/catalog" className="btn btn--outline">
							{t('common.viewCatalog')} →
						</Link>
					</div>
					<span className="sr-only">
						{collections.map((c) => pickText(c.name, loc)).join(', ')}
					</span>
				</div>
			</section>
		</>
	);
}
