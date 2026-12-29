import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {site} from '@/lib/site';
import {pageMetadata} from '@/lib/seo';
import ContactForm from '@/components/sections/ContactForm';
import styles from '@/styles/pages.module.css';

type PageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale, namespace: 'contacts'});
	return pageMetadata({
		locale: locale as Locale,
		path: '/contacts',
		title: `${t('title')} ${t('titleItalic')}`,
		description: t('intro'),
	});
}

export default async function ContactsPage({params}: PageProps) {
	const {locale} = await params;
	setRequestLocale(locale);
	const t = await getTranslations();

	return (
		<section className={styles.pageHead}>
			<div className="container">
				<nav className="breadcrumb" aria-label="Breadcrumb">
					<Link href="/">{t('nav.home')}</Link>
					<span>/</span>
					<span>{t('nav.contacts')}</span>
				</nav>

				<p className="eyebrow" style={{marginTop: '1.5rem'}}>
					{t('contacts.eyebrow')}
				</p>
				<h1 className={styles.h1}>
					{t('contacts.title')} <em>{t('contacts.titleItalic')}</em>
				</h1>
				<p className="lead" style={{marginBottom: '2.75rem'}}>
					{t('contacts.intro')}
				</p>

				<div className={styles.split}>
					<div>
						<dl className={styles.infoGrid}>
							<div>
								<dt>{t('contacts.showroomLabel')}</dt>
								<dd>{t('common.address')}</dd>
							</div>
							<div>
								<dt>{t('contacts.hoursLabel')}</dt>
								<dd>
									<span>{t('common.hoursWeekdays')}</span>
									<span>{t('common.hoursWeekend')}</span>
								</dd>
							</div>
							<div>
								<dt>{t('contacts.phonesLabel')}</dt>
								<dd className="tabular">
									{site.phones.map((p) => (
										<a key={p.raw} href={p.href}>
											{p.display}
										</a>
									))}
								</dd>
							</div>
							<div>
								<dt>{t('contacts.emailLabel')}</dt>
								<dd>
									<a href={`mailto:${site.email}`}>{site.email}</a>
								</dd>
							</div>
							<div>
								<dt>{t('contacts.legalLabel')}</dt>
								<dd>{t('common.legalEntity')}</dd>
							</div>
							<div>
								<dt>{t('contacts.socialsLabel')}</dt>
								<dd>
									<a
										href={site.socials.instagram}
										target="_blank"
										rel="noopener noreferrer"
									>
										Instagram {site.socials.instagramHandle}
									</a>
									<a
										href={site.socials.odnoklassniki}
										target="_blank"
										rel="noopener noreferrer"
									>
										Odnoklassniki
									</a>
								</dd>
							</div>
						</dl>

						<div style={{marginTop: '1.75rem'}}>
							<a
								href={`https://yandex.by/maps/?pt=${site.coordinates.lng},${site.coordinates.lat}&z=16&l=map`}
								target="_blank"
								rel="noopener noreferrer"
								className="btn btn--outline"
							>
								{t('contacts.mapLink')} ↗
							</a>
						</div>
					</div>

					<ContactForm />
				</div>
			</div>
		</section>
	);
}
