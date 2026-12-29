import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {CATEGORY_IDS} from '@/lib/catalog-types';
import {site} from '@/lib/site';
import AlfaMark from '@/components/brand/AlfaMark';
import styles from './Footer.module.css';

export default async function Footer() {
	const t = await getTranslations();

	return (
		<footer className={styles.footer}>
			<div className="container">
				<div className={styles.topRule} />

				<div className={styles.headline}>
					<span className={styles.headlineSans}>{t('footer.headlineSans')}</span>{' '}
					<em className={styles.headlineItalic}>{t('footer.headlineItalic')}</em>
				</div>

				<div className={styles.grid}>
					<div className={styles.col}>
						<p className="eyebrow">{t('footer.contactsHeading')}</p>
						<dl className={styles.contactList}>
							<div>
								<dt>{t('footer.cityLabel')}</dt>
								<dd>{t('common.city')}</dd>
							</div>
							<div>
								<dt>{t('footer.phoneLabel')}</dt>
								<dd className={styles.phones}>
									{site.phones.map((p) => (
										<a key={p.raw} href={p.href} className="tabular">
											{p.display}
										</a>
									))}
								</dd>
							</div>
							<div>
								<dt>{t('footer.showroomLabel')}</dt>
								<dd>{t('common.address')}</dd>
							</div>
							<div>
								<dt>{t('footer.hoursLabel')}</dt>
								<dd>
									<div>{t('common.hoursWeekdays')}</div>
									<div>{t('common.hoursWeekend')}</div>
								</dd>
							</div>
							<div>
								<dt>E-mail</dt>
								<dd>
									<a href={`mailto:${site.email}`}>{site.email}</a>
								</dd>
							</div>
						</dl>
					</div>

					<div className={styles.col}>
						<p className="eyebrow">{t('footer.catalogHeading')}</p>
						<ul className={styles.catList}>
							<li>
								<Link href="/catalog">{t('categories.all')}</Link>
							</li>
							{CATEGORY_IDS.map((cat) => (
								<li key={cat}>
									<Link href={`/catalog?category=${cat}`}>
										{t(`categories.${cat}`)}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div className={styles.mediaCol}>
						<img
							src="/images/editorial/footer-showroom.webp"
							alt={t('common.brandFull')}
							className={styles.photo}
							loading="lazy"
						/>
					</div>
				</div>

				<div className={styles.bottomBar}>
					<nav className={styles.subLinks} aria-label="Footer navigation">
						<Link href="/about">{t('nav.about')}</Link>
						<Link href="/interiors">{t('nav.interiors')}</Link>
						<Link href="/journal">{t('nav.journal')}</Link>
						<Link href="/admin">{t('nav.admin')}</Link>
						<Link href="/privacy">{t('nav.privacy')}</Link>
						<Link href="/credits">{t('nav.credits')}</Link>
						<a href="#top">{t('footer.backToTop')} ↑</a>
					</nav>

					<Link href="/" className={styles.footerBrand}>
						<AlfaMark size={30} />
						<span className={styles.footerWordmark}>{t('common.brand')}</span>
					</Link>
				</div>

				<div className={styles.microRow}>
					<span>
						© {t('common.brandFull')} · {t('common.legalEntity')}
					</span>
					<div className={styles.microRight}>
						<span>{t('footer.tagline')}</span>
						<a href={site.studio.url} target="_blank" rel="noopener noreferrer">
							{t('common.studioCredit')}
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
