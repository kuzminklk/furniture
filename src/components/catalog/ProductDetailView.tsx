'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import type {ProductItem} from '@/lib/catalog-types';
import {calcInstallmentMonthly, formatByn, localizeCollection, pickText} from '@/lib/format';
import {useStore} from '@/components/providers/StoreProvider';
import ProductCard from './ProductCard';
import {ArrowRightIcon, CheckIcon, MinusIcon, PlusIcon} from '@/components/ui/Icons';
import styles from './ProductDetailView.module.css';

export default function ProductDetailView({initialProduct}: {initialProduct: ProductItem}) {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const {products, addToCart} = useStore();

	// Pick live version from StoreProvider so CMS demo edits reflect immediately on PDP too!
	const product = useMemo(
		() => products.find((p) => p.slug === initialProduct.slug) ?? initialProduct,
		[products, initialProduct],
	);

	const [activeImage, setActiveImage] = useState(0);
	const [selectedSwatch, setSelectedSwatch] = useState(product.swatches[0]?.id ?? 'default');
	const [addedFeedback, setAddedFeedback] = useState(false);

	// TYSHA UX signature: Dimensions accordion OPEN BY DEFAULT!
	const [openAccordion, setOpenAccordion] = useState<
		'dimensions' | 'materials' | 'delivery' | null
	>('dimensions');

	const name = pickText(product.name, locale);
	const shortDesc = pickText(product.shortDescription, locale);
	const fullDesc = pickText(product.description, locale);
	const materialText = pickText(product.materialSummary, locale);
	const careText = pickText(product.careNote, locale);
	const currentSwatch =
		product.swatches.find((s) => s.id === selectedSwatch) ?? product.swatches[0];

	const priceFormatted = product.priceFrom
		? t('common.priceFrom', {price: formatByn(product.priceByn, locale)})
		: formatByn(product.priceByn, locale);
	const monthly = calcInstallmentMonthly(product.priceByn, 4);
	const hasDiscount =
		typeof product.oldPriceByn === 'number' && product.oldPriceByn > product.priceByn;

	const related = useMemo(() => {
		const others = products.filter((p) => p.slug !== product.slug);
		const sameCat = others.filter((p) => p.category === product.category);
		const rest = others.filter((p) => p.category !== product.category);
		return [...sameCat, ...rest].slice(0, 4);
	}, [products, product.slug, product.category]);

	const deliveryBullets = t.raw('product.deliveryBullets') as string[];

	const handleAdd = () => {
		addToCart(product, selectedSwatch, 1);
		setAddedFeedback(true);
		window.setTimeout(() => setAddedFeedback(false), 2200);
	};

	const statusBadgeClass =
		product.availability === 'in_stock'
			? 'badge badge--ok'
			: product.availability === 'made_to_order'
				? 'badge badge--warn'
				: 'badge badge--danger';

	const statusLabel =
		product.availability === 'in_stock'
			? t('common.inStock')
			: product.availability === 'made_to_order'
				? t('common.madeToOrder')
				: t('common.outOfStock');

	return (
		<>
			<section className="section" style={{paddingTop: '7.5rem', paddingBottom: '3.5rem'}}>
				<div className="container">
					<nav className="breadcrumb" aria-label="Breadcrumb">
						<Link href="/">{t('nav.home')}</Link>
						<span>/</span>
						<Link href="/catalog">{t('nav.catalog')}</Link>
						<span>/</span>
						<Link href={`/catalog?category=${product.category}`}>
							{t(`categories.${product.category}`)}
						</Link>
						<span>/</span>
						<span>{name}</span>
					</nav>

					<div className={styles.heroGrid}>
						{/* Gallery left */}
						<div className={styles.gallery}>
							<div className={styles.mainMedia}>
								<img
									src={product.images[activeImage] ?? product.images[0]}
									alt={name}
									className={styles.mainImg}
								/>
							</div>

							<div className={styles.thumbRow}>
								{product.images.map((src, idx) => (
									<button
										key={`${src}-${idx}`}
										type="button"
										className={styles.thumbBtn}
										data-active={activeImage === idx ? 'true' : 'false'}
										onClick={() => setActiveImage(idx)}
									>
										<img
											src={src}
											alt={`${name} — ${idx + 1}`}
											className={styles.thumbImg}
										/>
									</button>
								))}
								<p className={styles.mediaCaption}>{materialText}</p>
							</div>
						</div>

						{/* Details right */}
						<div className={styles.info}>
							<div className={styles.infoTop}>
								<span className="eyebrow">
									{product.collection
										? t('product.collectionEyebrow', {
												collection: localizeCollection(
													product.collection,
													locale,
												),
											})
										: t('product.brandEyebrow', {brand: product.brand})}
								</span>
								<span className={`${styles.sku} tabular`}>{product.sku}</span>
							</div>

							<h1 className={styles.title}>{name}</h1>

							<div className={styles.priceRow}>
								<span className={`${styles.price} tabular`}>{priceFormatted}</span>
								{hasDiscount && (
									<span className={`${styles.oldPrice} tabular`}>
										{formatByn(product.oldPriceByn!, locale)}
									</span>
								)}
								<span className={statusBadgeClass}>{statusLabel}</span>
							</div>

							<p className={styles.installmentNote}>
								{t('common.installmentHint', {monthly: formatByn(monthly, locale)})}
							</p>

							<p className={styles.shortDesc}>{shortDesc}</p>

							{product.swatches.length > 0 && (
								<div className={styles.swatchSection}>
									<p className={styles.swatchLabel}>
										{t('product.finishLabel')} —{' '}
										<strong>
											{currentSwatch
												? pickText(currentSwatch.name, locale)
												: ''}
										</strong>
									</p>
									<div className={styles.swatchDots}>
										{product.swatches.map((sw) => (
											<button
												key={sw.id}
												type="button"
												className={styles.swatchDot}
												data-active={
													selectedSwatch === sw.id ? 'true' : 'false'
												}
												style={{backgroundColor: sw.hex}}
												aria-label={pickText(sw.name, locale)}
												title={pickText(sw.name, locale)}
												onClick={() => setSelectedSwatch(sw.id)}
											/>
										))}
									</div>
								</div>
							)}

							<div className={styles.ctaStack}>
								<button
									type="button"
									className="btn btn--primary btn--full"
									disabled={product.availability === 'out_of_stock'}
									onClick={handleAdd}
								>
									{addedFeedback ? (
										<>
											<CheckIcon size={15} /> {t('common.addedToCart')}
										</>
									) : (
										t('common.addToCart')
									)}
								</button>

								<div className={styles.metaFoot}>
									{product.leadTimeDays && (
										<p className="muted">
											{t('common.leadTime', {days: product.leadTimeDays})}
										</p>
									)}
									<div className={styles.secondaryLinks}>
										<Link href="/contacts" className="arrow-link">
											{t('common.orderSamples')} <ArrowRightIcon size={14} />
										</Link>
										<Link
											href={`/admin?edit=${product.slug}`}
											className={styles.editCmsLink}
										>
											{t('product.editInCms')}
										</Link>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Below the fold: Editorial About + Open-by-default Dimensions Accordion */}
			<section className="section section--tight">
				<div className="container">
					<div className={styles.detailsGrid}>
						<div className={styles.aboutCol}>
							<p className="eyebrow">{t('product.aboutEyebrow')}</p>
							<h2 className={styles.detailsHeading}>{t('product.aboutTitle')}</h2>
							<p className={styles.fullDesc}>{fullDesc}</p>
						</div>

						<div className={styles.accordionCol}>
							{/* 1. Dimensions — OPEN BY DEFAULT */}
							<div className={styles.accItem}>
								<button
									type="button"
									className={styles.accTrigger}
									aria-expanded={openAccordion === 'dimensions'}
									onClick={() =>
										setOpenAccordion((v) =>
											v === 'dimensions' ? null : 'dimensions',
										)
									}
								>
									<span>{t('product.dimensionsTitle')}</span>
									{openAccordion === 'dimensions' ? (
										<MinusIcon size={14} />
									) : (
										<PlusIcon size={14} />
									)}
								</button>
								{openAccordion === 'dimensions' && (
									<div className={styles.accPanel}>
										<div className={styles.dimNumbers}>
											<div>
												<strong className="tabular">
													{product.dimensions.widthCm}
												</strong>
												<span>{t('product.width')}</span>
											</div>
											<div>
												<strong className="tabular">
													{product.dimensions.depthCm}
												</strong>
												<span>{t('product.depth')}</span>
											</div>
											<div>
												<strong className="tabular">
													{product.dimensions.heightCm}
												</strong>
												<span>{t('product.height')}</span>
											</div>
										</div>
										<div className={styles.dimNotes}>
											{product.dimensions.sleepingAreaCm && (
												<p>
													{t('product.sleepingArea', {
														area: product.dimensions.sleepingAreaCm,
													})}
												</p>
											)}
											{product.dimensions.weightKg && (
												<p>
													{t('product.weight', {
														weight: product.dimensions.weightKg,
													})}
												</p>
											)}
											<p className="muted">{t('product.doorwayTip')}</p>
										</div>
									</div>
								)}
							</div>

							{/* 2. Materials & Care */}
							<div className={styles.accItem}>
								<button
									type="button"
									className={styles.accTrigger}
									aria-expanded={openAccordion === 'materials'}
									onClick={() =>
										setOpenAccordion((v) =>
											v === 'materials' ? null : 'materials',
										)
									}
								>
									<span>{t('product.materialsTitle')}</span>
									{openAccordion === 'materials' ? (
										<MinusIcon size={14} />
									) : (
										<PlusIcon size={14} />
									)}
								</button>
								{openAccordion === 'materials' && (
									<div className={styles.accPanel}>
										<p>{materialText}</p>
										{product.mechanism && (
											<p className={styles.specLine}>
												<strong>{t('product.mechanismLabel')}:</strong>{' '}
												{pickText(product.mechanism, locale)}
											</p>
										)}
										{typeof product.storageBox === 'boolean' && (
											<p className={styles.specLine}>
												<strong>{t('product.storageLabel')}:</strong>{' '}
												{product.storageBox
													? t('product.storageYes')
													: t('product.storageNo')}
											</p>
										)}
										<p className="muted" style={{marginTop: '0.6rem'}}>
											{careText}
										</p>
									</div>
								)}
							</div>

							{/* 3. Delivery, Instalments & Warranty */}
							<div className={styles.accItem}>
								<button
									type="button"
									className={styles.accTrigger}
									aria-expanded={openAccordion === 'delivery'}
									onClick={() =>
										setOpenAccordion((v) =>
											v === 'delivery' ? null : 'delivery',
										)
									}
								>
									<span>{t('product.deliveryTitle')}</span>
									{openAccordion === 'delivery' ? (
										<MinusIcon size={14} />
									) : (
										<PlusIcon size={14} />
									)}
								</button>
								{openAccordion === 'delivery' && (
									<div className={styles.accPanel}>
										<ul className={styles.bulletList}>
											{deliveryBullets.map((line) => (
												<li key={line}>{line}</li>
											))}
										</ul>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Cross-sell: Complete the interior */}
			<section className="section section--tight">
				<div className="container">
					<p className="eyebrow">{t('product.relatedEyebrow')}</p>
					<h2 className={styles.relatedTitle}>{t('product.relatedTitle')}</h2>
					<div className={styles.relatedGrid}>
						{related.map((item) => (
							<ProductCard key={item.id} product={item} />
						))}
					</div>
				</div>
			</section>
		</>
	);
}
