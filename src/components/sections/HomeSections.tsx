'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {CATEGORY_IDS, type CategoryId} from '@/lib/catalog-types';
import {formatByn, padIndex, pickText} from '@/lib/format';
import {partnerBrands} from '@/lib/site';
import {JOURNAL_ARTICLES} from '@/content/journal';
import {useStore} from '@/components/providers/StoreProvider';
import ProductCard from '@/components/catalog/ProductCard';
import {ArrowRightIcon, ArrowUpRightIcon, PlusIcon} from '@/components/ui/Icons';
import styles from './HomeSections.module.css';

const MATERIAL_IMAGES = [
	'/images/materials/walnut.webp',
	'/images/materials/boucle.webp',
	'/images/materials/travertine.webp',
	'/images/materials/linen.webp',
];

const HERO_QUICK_CATEGORIES: CategoryId[] = [
	'sofas',
	'armchairs-chairs',
	'bedrooms',
	'living-rooms',
	'kitchens',
];

const TRIPTYCH_IMAGES = [
	'/images/editorial/hero-showroom.webp',
	'/images/editorial/bedroom-editorial.webp',
	'/images/editorial/kitchen-editorial.webp',
];

export default function HomeSections() {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const {products} = useStore();

	const [activeMaterial, setActiveMaterial] = useState(0);
	const [activeHotspot, setActiveHotspot] = useState<string>('kollekciya-brw-koen');
	const [openTriptych, setOpenTriptych] = useState(0);

	const heroQuickProducts = useMemo(() => {
		const picks = products.filter((p) => p.heroQuickPick);
		return (picks.length >= 3 ? picks : products).slice(0, 4);
	}, [products]);

	const arrivals = useMemo(() => {
		const featured = products.filter((p) => p.featured);
		return (featured.length >= 5 ? featured : products).slice(0, 5);
	}, [products]);

	const categoryCounts = useMemo(() => {
		const counts: Record<CategoryId, number> = {
			sofas: 0,
			'armchairs-chairs': 0,
			bedrooms: 0,
			'living-rooms': 0,
			kitchens: 0,
			'wardrobes-hallways': 0,
			'lighting-decor': 0,
		};
		for (const p of products) {
			counts[p.category] = (counts[p.category] || 0) + 1;
		}
		return counts;
	}, [products]);

	const lookbookPins = useMemo(() => {
		const bySlug = (slug: string, fallbackIndex: number) =>
			products.find((p) => p.slug === slug) ?? products[fallbackIndex];
		return [
			{
				id: 'kollekciya-brw-koen',
				x: 31,
				y: 54,
				product: bySlug('kollekciya-brw-koen', 0),
			},
			{
				id: 'stol-obedennyj-koen',
				x: 74,
				y: 62,
				product: bySlug('stol-obedennyj-koen', 1),
			},
			{
				id: 'divan-krovat-yaroslava',
				x: 48,
				y: 80,
				product: bySlug('divan-krovat-yaroslava', 2),
			},
		].filter((pin) => Boolean(pin.product));
	}, [products]);

	const materialSwatches = t.raw('home.materials.swatches') as Array<{
		name: string;
		note: string;
	}>;
	const triptychCards = t.raw('home.triptych.cards') as Array<{
		index: string;
		title: string;
		subtitle: string;
		href: string;
	}>;
	const installments = t.raw('home.partners.installments') as Array<{
		title: string;
		term: string;
		note: string;
	}>;

	const currentPin = lookbookPins.find((p) => p.id === activeHotspot) ?? lookbookPins[0];

	return (
		<>
			{/* 00 / Full-Bleed Architectural Hero */}
			<section className={styles.hero}>
				<img
					src="/images/editorial/hero-showroom.webp"
					alt={t('common.brandFull')}
					className={styles.heroImg}
				/>
				<div className={styles.heroScrim} aria-hidden="true" />

				<div className={`container ${styles.heroInner}`}>
					<div className={styles.heroCopy}>
						<p className={styles.heroEyebrow}>{t('home.hero.eyebrow')}</p>
						<h1 className={styles.heroTitle}>
							{t('home.hero.title')} <em>{t('home.hero.titleItalic')}</em>
						</h1>
						<p className={styles.heroSub}>{t('home.hero.subtitle')}</p>
						<div className={styles.heroCtas}>
							<Link href="/catalog" className="btn btn--linen">
								{t('home.hero.cta')}
							</Link>
							<Link href="/contacts" className={styles.heroGhostCta}>
								{t('home.hero.secondaryCta')} <ArrowRightIcon size={15} />
							</Link>
						</div>
					</div>

					<div className={styles.heroBottom}>
						<nav
							className={styles.heroQuickCats}
							aria-label={t('home.categoryIndex.pickLabel')}
						>
							{HERO_QUICK_CATEGORIES.map((cat) => (
								<Link
									key={cat}
									href={`/catalog?category=${cat}`}
									className={styles.heroCatLink}
								>
									{t(`categories.${cat}`)}
								</Link>
							))}
						</nav>

						<div className={styles.heroCards}>
							{heroQuickProducts.map((item) => (
								<Link
									key={item.id}
									href={`/catalog/${item.slug}`}
									className={styles.heroPreviewCard}
								>
									<img
										src={item.images[0]}
										alt={pickText(item.name, locale)}
										className={styles.heroPreviewImg}
									/>
									<div className={styles.heroPreviewMeta}>
										<span className={styles.heroPreviewName}>
											{pickText(item.name, locale)}
										</span>
										<span className={`${styles.heroPreviewPrice} tabular`}>
											{formatByn(item.priceByn, locale)}
										</span>
									</div>
									<span className={styles.bronzeCircle} aria-hidden="true">
										<ArrowUpRightIcon size={13} />
									</span>
								</Link>
							))}
						</div>
					</div>
				</div>
			</section>

			{/* 01 / Asymmetric New Arrivals & Showroom Picks */}
			<section className="section">
				<div className="container">
					<div className={styles.sectionHead}>
						<div>
							<p className="eyebrow">{t('home.arrivals.eyebrow')}</p>
							<h2 className={styles.h2}>{t('home.arrivals.title')}</h2>
						</div>
						<div className={styles.microNote}>
							<p className="eyebrow">{t('home.arrivals.microEyebrow')}</p>
							<p className="muted">{t('home.arrivals.microCopy')}</p>
						</div>
					</div>

					<div className={styles.arrivalsGrid}>
						{arrivals.map((product, idx) => (
							<ProductCard
								key={product.id}
								product={product}
								wide={idx === 0 || idx === 3}
							/>
						))}

						<Link href="/catalog" className={styles.catalogBlockCta}>
							<span className="eyebrow">{padIndex(products.length)}</span>
							<span className={styles.catalogBlockLabel}>
								{t('home.arrivals.allLink')}
							</span>
							<ArrowRightIcon size={20} />
						</Link>
					</div>
				</div>
			</section>

			{/* 02 / Tactile Materials Craftsmanship Split */}
			<section className="section section--sand">
				<div className="container">
					<div className={styles.materialsGrid}>
						<div className={styles.materialsCopy}>
							<p className="eyebrow">{t('home.materials.eyebrow')}</p>
							<h2 className={styles.h2}>
								{t('home.materials.title')}{' '}
								<em>{t('home.materials.titleItalic')}</em>
							</h2>
							<p className={styles.materialsBody}>{t('home.materials.body')}</p>

							<div
								className={styles.swatchRow}
								role="tablist"
								aria-label={t('home.materials.eyebrow')}
							>
								{materialSwatches.map((swatch, idx) => (
									<button
										key={swatch.name}
										type="button"
										role="tab"
										aria-selected={activeMaterial === idx}
										className={styles.swatchBtn}
										data-active={activeMaterial === idx ? 'true' : 'false'}
										onClick={() => setActiveMaterial(idx)}
									>
										<img
											src={MATERIAL_IMAGES[idx]}
											alt={swatch.name}
											className={styles.swatchImg}
											loading="lazy"
										/>
										<span className={styles.swatchName}>{swatch.name}</span>
									</button>
								))}
							</div>

							<div className={styles.swatchNoteRow}>
								<p className={styles.swatchNote}>
									{materialSwatches[activeMaterial]?.note}
								</p>
								<div className={styles.swatchPager}>
									<span className="tabular muted">
										{padIndex(activeMaterial + 1)} /{' '}
										{padIndex(materialSwatches.length)}
									</span>
									<div className={styles.pagerArrows}>
										<button
											type="button"
											aria-label="Previous material"
											onClick={() =>
												setActiveMaterial(
													(v) =>
														(v - 1 + materialSwatches.length) %
														materialSwatches.length,
												)
											}
										>
											←
										</button>
										<button
											type="button"
											aria-label="Next material"
											onClick={() =>
												setActiveMaterial(
													(v) => (v + 1) % materialSwatches.length,
												)
											}
										>
											→
										</button>
									</div>
								</div>
							</div>

							<Link href="/interiors" className="arrow-link">
								{t('home.materials.cta')} <ArrowRightIcon size={15} />
							</Link>
						</div>

						<div className={styles.materialsVisual}>
							<img
								src="/images/editorial/materials-craft.webp"
								alt={t('home.materials.caption')}
								className={styles.materialsPhoto}
								loading="lazy"
							/>
							<p className={styles.materialsCaption}>{t('home.materials.caption')}</p>
						</div>
					</div>
				</div>
			</section>

			{/* 03 / Numbered Category Index */}
			<section className="section">
				<div className="container">
					<p className={styles.statement}>{t('home.categoryIndex.statement')}</p>

					<div className={styles.catIndexGrid}>
						<Link href="/catalog/kollekciya-brw-koen" className={styles.featuredCard}>
							<div className={styles.featuredCardMedia}>
								<img
									src="/images/products/koen.webp"
									alt={t('home.categoryIndex.featuredTitle')}
									className={styles.featuredCardImg}
									loading="lazy"
								/>
							</div>
							<div className={styles.featuredCardFoot}>
								<div>
									<span className={styles.featuredEyebrow}>
										{t('home.categoryIndex.featuredEyebrow')}
									</span>
									<h3 className={styles.featuredTitle}>
										{t('home.categoryIndex.featuredTitle')}
									</h3>
									<p className={styles.featuredSub}>
										{t('home.categoryIndex.featuredSub')}
									</p>
								</div>
								<span className={styles.bronzeCircleLg} aria-hidden="true">
									<ArrowUpRightIcon size={16} />
								</span>
							</div>
						</Link>

						<div className={styles.catRowsWrap}>
							<p className="eyebrow">{t('home.categoryIndex.pickLabel')}</p>
							<ul className={styles.catRows}>
								{CATEGORY_IDS.map((cat, idx) => (
									<li key={cat}>
										<Link
											href={`/catalog?category=${cat}`}
											className={styles.catRowLink}
										>
											<span className={`${styles.catRowNum} tabular`}>
												{padIndex(idx + 1)}
											</span>
											<span className={styles.catRowTitle}>
												{t(`categories.${cat}`)}
											</span>
											<span className={`${styles.catRowCount} tabular`}>
												{padIndex(categoryCounts[cat] ?? 0)}
											</span>
										</Link>
									</li>
								))}
							</ul>
							<Link
								href="/catalog"
								className="arrow-link"
								style={{marginTop: '1.5rem'}}
							>
								{t('home.categoryIndex.allCatalog')} <ArrowRightIcon size={15} />
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* 04 / Interactive Living Room Hotspot Lookbook + Olive Bar */}
			<section className={styles.lookbookSection}>
				<div className={styles.lookbookCanvas}>
					<img
						src="/images/editorial/living-lookbook.webp"
						alt={t('home.lookbook.title')}
						className={styles.lookbookImg}
						loading="lazy"
					/>
					<div className={styles.lookbookScrim} aria-hidden="true" />

					<div className={`container ${styles.lookbookOverlay}`}>
						<p className={styles.lookbookEyebrow}>{t('home.lookbook.eyebrow')}</p>
						<h2 className={styles.lookbookTitle}>
							{t('home.lookbook.title')} <em>{t('home.lookbook.titleItalic')}</em>
						</h2>
						<Link href="/interiors" className="btn btn--linen btn--small">
							{t('home.lookbook.cta')}
						</Link>
					</div>

					{lookbookPins.map((pin) => {
						const isActive = currentPin?.id === pin.id;
						const label = pickText(pin.product.name, locale);
						return (
							<button
								key={pin.id}
								type="button"
								className={styles.hotspot}
								data-active={isActive ? 'true' : 'false'}
								style={{left: `${pin.x}%`, top: `${pin.y}%`}}
								aria-label={label}
								aria-pressed={isActive}
								onClick={() => setActiveHotspot(pin.id)}
							>
								<PlusIcon size={14} />
							</button>
						);
					})}

					{currentPin && (
						<Link
							href={`/catalog/${currentPin.product.slug}`}
							className={styles.hotspotCard}
						>
							<img
								src={currentPin.product.images[0]}
								alt={pickText(currentPin.product.name, locale)}
								className={styles.hotspotThumb}
							/>
							<div>
								<div className={styles.hotspotName}>
									{pickText(currentPin.product.name, locale)}
								</div>
								<div className={`${styles.hotspotPrice} tabular`}>
									{formatByn(currentPin.product.priceByn, locale)}
								</div>
							</div>
							<ArrowRightIcon size={16} />
						</Link>
					)}
				</div>

				<div className={styles.oliveBar}>
					<div className={`container ${styles.oliveBarInner}`}>
						<div>
							<p className={styles.oliveEyebrow}>{t('home.lookbook.barEyebrow')}</p>
							<h3 className={styles.oliveTitle}>{t('home.lookbook.barTitle')}</h3>
						</div>
						<div className={styles.oliveLinks}>
							{lookbookPins.map((pin) => (
								<Link
									key={pin.id}
									href={`/catalog/${pin.product.slug}`}
									className={styles.olivePieceLink}
									onMouseEnter={() => setActiveHotspot(pin.id)}
								>
									<span>{pickText(pin.product.name, locale)}</span>
									<ArrowRightIcon size={15} />
								</Link>
							))}
						</div>
					</div>
				</div>
			</section>

			{/* 05 / Room Mood Triptych */}
			<section className="section">
				<div className="container">
					<p className="eyebrow">{t('home.triptych.eyebrow')}</p>
					<h2 className={styles.h2} style={{marginTop: '0.6rem', marginBottom: '2.5rem'}}>
						{t('home.triptych.title')} <em>{t('home.triptych.titleItalic')}</em>
					</h2>

					<div className={styles.triptychGrid}>
						{triptychCards.map((card, idx) => (
							<div
								key={card.index}
								className={styles.triptychCard}
								data-open={openTriptych === idx ? 'true' : 'false'}
								onMouseEnter={() => setOpenTriptych(idx)}
							>
								<img
									src={TRIPTYCH_IMAGES[idx]}
									alt={card.title}
									className={styles.triptychImg}
									loading="lazy"
								/>
								<div className={styles.triptychScrim} aria-hidden="true" />
								<div className={styles.triptychTop}>
									<span className="tabular">{card.index}</span>
									<button
										type="button"
										className={styles.triptychPlus}
										aria-label={card.title}
										onClick={() => setOpenTriptych(idx)}
									>
										<PlusIcon size={14} />
									</button>
								</div>
								<div className={styles.triptychFoot}>
									<h3>{card.title}</h3>
									<p>{card.subtitle}</p>
									<Link href={card.href} className={styles.triptychCta}>
										{t('common.moreDetails')} →
									</Link>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* 06 / 14 Partner Factories & 0% Instalments */}
			<section className="section section--sand">
				<div className="container">
					<div className={styles.partnersTop}>
						<div>
							<p className="eyebrow">{t('home.partners.eyebrow')}</p>
							<h2 className={styles.h2} style={{marginTop: '0.6rem'}}>
								{t('home.partners.title')} <em>{t('home.partners.titleItalic')}</em>
							</h2>
						</div>
						<div className={styles.partnersIntroCol}>
							<p className="muted">{t('home.partners.body')}</p>
							<Link href="/about" className="arrow-link" style={{marginTop: '1rem'}}>
								{t('home.partners.aboutLink')} <ArrowRightIcon size={15} />
							</Link>
						</div>
					</div>

					<div className={styles.installmentGrid}>
						{installments.map((card) => (
							<div key={card.title} className={styles.installmentCard}>
								<span className="eyebrow">{card.title}</span>
								<strong className={styles.installmentTerm}>{card.term}</strong>
								<p className="muted">{card.note}</p>
							</div>
						))}
					</div>

					<ul className={styles.brandGrid}>
						{partnerBrands.map((brand) => (
							<li key={brand.id} className={styles.brandCell}>
								<span className={styles.brandName}>{brand.name}</span>
							</li>
						))}
					</ul>
				</div>
			</section>

			{/* 07 / Journal Strip */}
			<section className="section">
				<div className="container">
					<div className={styles.journalHead}>
						<div>
							<p className="eyebrow">{t('home.journal.eyebrow')}</p>
							<h2 className={styles.h2} style={{marginTop: '0.5rem'}}>
								{t('home.journal.title')}
							</h2>
						</div>
						<Link href="/journal" className="arrow-link">
							{t('home.journal.allLink')} <ArrowRightIcon size={15} />
						</Link>
					</div>

					<div className={styles.journalGrid}>
						{JOURNAL_ARTICLES.map((article) => (
							<Link
								key={article.slug}
								href={`/journal/${article.slug}`}
								className={styles.journalCard}
							>
								<div className={styles.journalMedia}>
									<img
										src={article.image}
										alt={pickText(article.title, locale)}
										className={styles.journalImg}
										loading="lazy"
									/>
								</div>
								<p className="eyebrow" style={{marginTop: '1rem'}}>
									{pickText(article.tag, locale)} ·{' '}
									{t('home.journal.minRead', {minutes: article.readingMinutes})}
								</p>
								<h3 className={styles.journalTitle}>
									{pickText(article.title, locale)}
								</h3>
								<p className={styles.journalExcerpt}>
									{pickText(article.excerpt, locale)}
								</p>
							</Link>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
