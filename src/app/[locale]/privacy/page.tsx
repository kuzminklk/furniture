import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import styles from '@/styles/pages.module.css';

type PageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'privacy'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/privacy',
		title: t('title'),
		description: t('intro'),
	});
}

export default async function PrivacyPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	const t = await getTranslations();
	const sections = t.raw('privacy.sections') as Array<{title: string; body: string}>;

	return (
		<section className={styles.pageHead}>
			<div className="container-narrow">
				<Link href="/" className="arrow-link">
					← {t('common.backHome')}
				</Link>
				<p className="eyebrow" style={{marginTop: '2rem'}}>
					{t('privacy.updated')}
				</p>
				<h1 className={styles.h1}>{t('privacy.title')}</h1>
				<p className="lead" style={{marginBottom: '2.5rem'}}>
					{t('privacy.intro')}
				</p>

				{sections.map((sec) => (
					<div key={sec.title} className={styles.legalRow}>
						<h2>{sec.title}</h2>
						<p className="muted" style={{lineHeight: 1.72}}>
							{sec.body}
						</p>
					</div>
				))}
			</div>
		</section>
	);
}
