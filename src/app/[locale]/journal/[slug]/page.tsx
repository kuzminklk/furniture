import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {getJournalBySlug, JOURNAL_ARTICLES} from '@/content/journal';
import {pickText} from '@/lib/format';
import {pageMetadata} from '@/lib/seo';
import styles from '@/styles/pages.module.css';

type PageProps = {params: Promise<{locale: string; slug: string}>};

export function generateStaticParams() {
	return JOURNAL_ARTICLES.map((a) => ({slug: a.slug}));
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale, slug} = await params;
	const article = getJournalBySlug(slug);
	if (!article) return {};
	const loc = locale as Locale;
	return pageMetadata({
		locale: loc,
		path: `/journal/${article.slug}`,
		title: pickText(article.title, loc),
		description: pickText(article.excerpt, loc),
	});
}

export default async function JournalArticlePage({params}: PageProps) {
	const {locale, slug} = await params;
	const loc = locale as Locale;
	setRequestLocale(locale);
	const article = getJournalBySlug(slug);
	if (!article) notFound();
	const t = await getTranslations();

	return (
		<section className={styles.pageHead}>
			<div className="container-narrow">
				<nav className="breadcrumb" aria-label="Breadcrumb">
					<Link href="/">{t('nav.home')}</Link>
					<span>/</span>
					<Link href="/journal">{t('nav.journal')}</Link>
					<span>/</span>
					<span>{pickText(article.tag, loc)}</span>
				</nav>

				<p className="eyebrow" style={{marginTop: '1.5rem'}}>
					{pickText(article.tag, loc)} ·{' '}
					{t('home.journal.minRead', {minutes: article.readingMinutes})}
				</p>
				<h1 className={styles.h1}>{pickText(article.title, loc)}</h1>
				<p className="lead">{pickText(article.excerpt, loc)}</p>

				<div
					className={styles.editorialMedia}
					style={{aspectRatio: '16 / 9', marginTop: '2rem'}}
				>
					<img
						src={article.image}
						alt={pickText(article.title, loc)}
						className={styles.editorialImg}
					/>
				</div>

				<div className={styles.articleBody}>
					{article.sections.map((section) => (
						<div key={section.heading.ru} className={styles.articleSection}>
							<h2>{pickText(section.heading, loc)}</h2>
							{section.paragraphs[loc].map((para) => (
								<p key={para}>{para}</p>
							))}
						</div>
					))}
				</div>

				<div
					style={{
						marginTop: '3rem',
						paddingTop: '1.5rem',
						borderTop: '1px solid var(--line)',
					}}
				>
					<Link href="/journal" className="arrow-link">
						← {t('journal.backToJournal')}
					</Link>
				</div>
			</div>
		</section>
	);
}
