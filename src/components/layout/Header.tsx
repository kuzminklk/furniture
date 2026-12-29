'use client';

import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import {mainNav, site} from '@/lib/site';
import AlfaMark from '@/components/brand/AlfaMark';
import {BagIcon, CmsGridIcon, SearchIcon} from '@/components/ui/Icons';
import {useStore} from '@/components/providers/StoreProvider';
import ThemeSwitcher from './ThemeSwitcher';
import styles from './Header.module.css';

const MENU_ID = 'alfa-mobile-menu';

export default function Header() {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const pathname = usePathname();
	const {cartCount, hasDemoOverrides} = useStore();
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);
	const toggleRef = useRef<HTMLButtonElement>(null);

	const isHome = pathname === '/';
	const isCheckout = pathname === '/checkout';
	const transparentOverHero = isHome && !scrolled && !open;

	const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 24);
		onScroll();
		window.addEventListener('scroll', onScroll, {passive: true});
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				setOpen(false);
				toggleRef.current?.focus();
			}
		};
		document.body.style.overflow = 'hidden';
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = '';
			window.removeEventListener('keydown', onKey);
		};
	}, [open]);

	if (isCheckout) {
		return (
			<header className={styles.header} data-transparent="false" data-scrolled="true">
				<div className={styles.inner}>
					<Link href="/" className={styles.brand}>
						<AlfaMark size={24} />
						<span className={styles.wordmark}>{t('common.brand')}</span>
					</Link>
					<Link href="/catalog" className={styles.checkoutExit}>
						{t('common.backToCatalog')} →
					</Link>
				</div>
			</header>
		);
	}

	return (
		<>
			<header
				className={styles.header}
				data-transparent={transparentOverHero ? 'true' : 'false'}
				data-scrolled={scrolled ? 'true' : 'false'}
			>
				<div className={styles.inner}>
					<Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
						<AlfaMark size={25} />
						<span className={styles.wordmark}>{t('common.brand')}</span>
					</Link>

					<nav className={styles.nav} aria-label={t('a11y.mainNav')}>
						{mainNav.map((item) => (
							<Link
								key={item.key}
								href={item.href}
								className={styles.navLink}
								data-active={isActive(item.href) ? 'true' : 'false'}
								aria-current={isActive(item.href) ? 'page' : undefined}
							>
								{t(`nav.${item.key}`)}
							</Link>
						))}
					</nav>

					<div className={styles.actions}>
						<nav className={styles.locales} aria-label={t('a11y.languageSwitcher')}>
							{routing.locales.map((item) => (
								<Link
									key={item}
									href={pathname || '/'}
									locale={item}
									className={styles.locale}
									data-active={item === locale ? 'true' : 'false'}
									aria-current={item === locale ? 'true' : undefined}
									title={localeNames[item].native}
								>
									{localeNames[item].short}
								</Link>
							))}
						</nav>

						<ThemeSwitcher inverted={transparentOverHero} />

						<Link
							href="/catalog"
							className={styles.iconBtn}
							aria-label={t('a11y.search')}
						>
							<SearchIcon size={17} />
						</Link>

						<Link
							href="/admin"
							className={styles.cmsLink}
							data-active={isActive('/admin') ? 'true' : 'false'}
							title={t('nav.admin')}
						>
							<CmsGridIcon size={15} />
							<span className={styles.cmsLabel}>CMS</span>
							{hasDemoOverrides && <span className={styles.dot} aria-hidden="true" />}
						</Link>

						<Link href="/cart" className={styles.cartLink} aria-label={t('a11y.cart')}>
							<BagIcon size={17} />
							<span className={`${styles.cartText} tabular`}>
								{t('nav.cart')} ({cartCount})
							</span>
						</Link>

						<button
							ref={toggleRef}
							type="button"
							className={styles.toggle}
							aria-expanded={open}
							aria-controls={MENU_ID}
							aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
							onClick={() => setOpen((v) => !v)}
						>
							<span />
							<span />
						</button>
					</div>
				</div>
			</header>

			<div
				id={MENU_ID}
				className={styles.panel}
				data-open={open ? 'true' : 'false'}
				aria-hidden={!open}
			>
				<div className={styles.panelInner}>
					<nav className={styles.mobileNav} aria-label={t('a11y.mainNav')}>
						{mainNav.map((item, idx) => (
							<Link
								key={item.key}
								href={item.href}
								className={styles.mobileLink}
								tabIndex={open ? 0 : -1}
								onClick={() => setOpen(false)}
							>
								<span className={styles.mobileNum}>
									{String(idx + 1).padStart(2, '0')}
								</span>
								<span>{t(`nav.${item.key}`)}</span>
							</Link>
						))}
						<Link
							href="/admin"
							className={styles.mobileLink}
							tabIndex={open ? 0 : -1}
							onClick={() => setOpen(false)}
						>
							<span className={styles.mobileNum}>06</span>
							<span>{t('nav.admin')}</span>
						</Link>
					</nav>

					<div className={styles.panelMeta}>
						<div className={styles.panelRow}>
							<span className="eyebrow">{t('a11y.languageSwitcher')}</span>
							<div className={styles.panelLocales}>
								{routing.locales.map((item) => (
									<Link
										key={item}
										href={pathname || '/'}
										locale={item}
										className={styles.locale}
										data-active={item === locale ? 'true' : 'false'}
										tabIndex={open ? 0 : -1}
										onClick={() => setOpen(false)}
									>
										{localeNames[item].native}
									</Link>
								))}
							</div>
						</div>
						<div className={styles.panelRow}>
							<span className="eyebrow">{t('a11y.themeSwitcher')}</span>
							<ThemeSwitcher />
						</div>
						<div className={styles.panelContacts}>
							<p>{t('common.address')}</p>
							<a href={site.phones[0].href} tabIndex={open ? 0 : -1}>
								{site.phones[0].display}
							</a>
							<p className="muted">
								{t('common.hoursWeekdays')} · {t('common.hoursWeekend')}
							</p>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
