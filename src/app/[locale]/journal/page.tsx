import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {JOURNAL_ARTICLES} from '@/content/journal';
import {pickText} from '@/lib/format';
import {pageMetadata} from '@/lib/seo';
import styles from '@/styles/pages.module.css';

type PageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'journal'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/journal',
		title: `${t('title')} ${t('titleItalic')}`,
		description: t('intro'),
	});
}

export default async function JournalPage({params}: PageProps) {
	const {locale} = await params;
	const loc = locale as Locale;
	setRequestLocale(locale);
	const t = await getTranslations();

	return (
		<section className={styles.pageHead}>
			<div className="container">
				<nav className="breadcrumb" aria-label="Breadcrumb">
					<Link href="/">{t('nav.home')}</Link>
					<span>/</span>
					<span>{t('nav.journal')}</span>
				</nav>
				<p className="eyebrow" style={{marginTop: '1.5rem'}}>
					{t('journal.eyebrow')}
				</p>
				<h1 className={styles.h1}>
					{t('journal.title')} <em>{t('journal.titleItalic')}</em>
				</h1>
				<p className="lead">{t('journal.intro')}</p>

				<div className={styles.editorialCards} style={{marginTop: '3rem'}}>
					{JOURNAL_ARTICLES.map((article) => (
						<Link
							key={article.slug}
							href={`/journal/${article.slug}`}
							className={styles.editorialCard}
						>
							<div className={styles.editorialMedia}>
								<img
									src={article.image}
									alt={pickText(article.title, loc)}
									className={styles.editorialImg}
								/>
							</div>
							<p className="eyebrow" style={{marginTop: '1rem'}}>
								{pickText(article.tag, loc)} ·{' '}
								{t('home.journal.minRead', {minutes: article.readingMinutes})}
							</p>
							<h2 className={styles.editorialTitle}>
								{pickText(article.title, loc)}
							</h2>
							<p
								className="muted"
								style={{marginTop: '0.5rem', fontSize: 'var(--fs-small)'}}
							>
								{pickText(article.excerpt, loc)}
							</p>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
