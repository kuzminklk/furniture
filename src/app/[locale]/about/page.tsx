import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {partnerBrands} from '@/lib/site';
import {pageMetadata} from '@/lib/seo';
import styles from '@/styles/pages.module.css';

type PageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'about'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/about',
		title: `${t('title')} ${t('titleItalic')}`,
		description: t('intro'),
	});
}

export default async function AboutPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	const t = await getTranslations();
	const paragraphs = t.raw('about.storyParagraphs') as string[];
	const pillars = t.raw('about.pillars') as Array<{index: string; title: string; body: string}>;

	return (
		<>
			<section className={styles.pageHead}>
				<div className="container">
					<nav className="breadcrumb" aria-label="Breadcrumb">
						<Link href="/">{t('nav.home')}</Link>
						<span>/</span>
						<span>{t('nav.about')}</span>
					</nav>
					<p className="eyebrow" style={{marginTop: '1.5rem'}}>
						{t('about.eyebrow')}
					</p>
					<h1 className={styles.h1}>
						{t('about.title')} <em>{t('about.titleItalic')}</em>
					</h1>
					<p className="lead">{t('about.intro')}</p>
				</div>
			</section>

			<section className="section section--tight">
				<div className="container">
					<div className={styles.pillarsGrid}>
						{pillars.map((pillar) => (
							<div key={pillar.index} className={styles.pillarCard}>
								<span className="eyebrow">{pillar.index}</span>
								<h3>{pillar.title}</h3>
								<p className="muted" style={{fontSize: 'var(--fs-small)'}}>
									{pillar.body}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="section section--sand">
				<div className="container">
					<div className={styles.split}>
						<div>
							<h2 className={styles.h2} style={{marginBottom: '1.25rem'}}>
								{t('about.storyTitle')}
							</h2>
							<div className={styles.storyStack}>
								{paragraphs.map((p) => (
									<p key={p}>{p}</p>
								))}
							</div>
							<div
								style={{
									marginTop: '2rem',
									display: 'flex',
									gap: '1rem',
									flexWrap: 'wrap',
								}}
							>
								<Link href="/catalog" className="btn btn--primary">
									{t('common.viewCatalog')}
								</Link>
								<Link href="/contacts" className="btn btn--outline">
									{t('nav.contacts')}
								</Link>
							</div>
						</div>
						<div className={styles.editorialMedia} style={{aspectRatio: '4 / 3.3'}}>
							<img
								src="/images/editorial/materials-craft.webp"
								alt={t('common.brandFull')}
								className={styles.editorialImg}
							/>
						</div>
					</div>
				</div>
			</section>

			<section className="section">
				<div className="container">
					<h2 className={styles.h2}>{t('about.partnersTitle')}</h2>
					<div className={styles.partnersList}>
						{partnerBrands.map((brand) => (
							<div key={brand.id} className={styles.partnerCard}>
								<strong>{brand.name}</strong>
								<span
									className="muted"
									style={{fontSize: '0.72rem', textTransform: 'uppercase'}}
								>
									{brand.note}
								</span>
							</div>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
