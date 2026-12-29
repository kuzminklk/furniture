'use client';

import {useMemo} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {
	calcInstallmentMonthly,
	calculateDeliveryFee,
	formatByn,
	padIndex,
	pickText,
} from '@/lib/format';
import {useStore} from '@/components/providers/StoreProvider';
import ProductCard from '@/components/catalog/ProductCard';
import {CloseIcon, MinusIcon, PlusIcon} from '@/components/ui/Icons';
import styles from './CartView.module.css';

export default function CartView() {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const {cart, products, updateQuantity, removeFromCart} = useStore();

	const resolved = useMemo(() => {
		return cart
			.map((entry) => {
				const product =
					products.find((p) => p.id === entry.productId || p.slug === entry.slug) ?? null;
				if (!product) return null;
				const swatch =
					product.swatches.find((s) => s.id === entry.swatchId) ?? product.swatches[0];
				return {entry, product, swatch};
			})
			.filter((x): x is NonNullable<typeof x> => Boolean(x));
	}, [cart, products]);

	const itemCount = resolved.reduce((sum, r) => sum + r.entry.quantity, 0);
	const subtotal = resolved.reduce((sum, r) => sum + r.product.priceByn * r.entry.quantity, 0);
	const deliveryFee = subtotal > 0 ? calculateDeliveryFee('volkovysk', subtotal) : 0;
	const total = subtotal + deliveryFee;
	const monthly = calcInstallmentMonthly(total, 4);

	const suggestions = useMemo(() => {
		const inBag = new Set(resolved.map((r) => r.product.id));
		return products.filter((p) => !inBag.has(p.id)).slice(0, 4);
	}, [products, resolved]);

	return (
		<section className="section" style={{paddingTop: '7.5rem'}}>
			<div className="container">
				<nav className="breadcrumb" aria-label="Breadcrumb">
					<Link href="/">{t('nav.home')}</Link>
					<span>/</span>
					<span>{t('cart.title')}</span>
				</nav>

				<h1 className={styles.title}>
					{t('cart.title')}{' '}
					<span className={`${styles.count} tabular`}>({padIndex(itemCount)})</span>
				</h1>

				{resolved.length === 0 ? (
					<div className={styles.emptyBox}>
						<h2>{t('cart.emptyTitle')}</h2>
						<p className="muted">{t('cart.emptyBody')}</p>
						<Link href="/catalog" className="btn btn--primary">
							{t('common.viewCatalog')}
						</Link>
					</div>
				) : (
					<div className={styles.layout}>
						<div className={styles.items}>
							{resolved.map(({entry, product, swatch}) => {
								const name = pickText(product.name, locale);
								return (
									<div
										key={`${entry.productId}-${entry.swatchId}`}
										className={styles.row}
									>
										<Link
											href={`/catalog/${product.slug}`}
											className={styles.thumbWrap}
										>
											<img
												src={product.images[0]}
												alt={name}
												className={styles.thumb}
											/>
										</Link>

										<div className={styles.rowInfo}>
											<div className={styles.rowTop}>
												<div>
													<Link
														href={`/catalog/${product.slug}`}
														className={styles.rowName}
													>
														{name}
													</Link>
													<p className={styles.rowMeta}>
														{product.sku}
														{swatch
															? ` · ${pickText(swatch.name, locale)}`
															: ''}
													</p>
												</div>
												<button
													type="button"
													className={styles.removeBtn}
													aria-label={t('cart.remove')}
													onClick={() =>
														removeFromCart(
															entry.productId,
															entry.swatchId,
														)
													}
												>
													<CloseIcon size={14} />
												</button>
											</div>

											<div className={styles.rowBottom}>
												<div className={styles.stepper}>
													<button
														type="button"
														aria-label="Decrease quantity"
														onClick={() =>
															updateQuantity(
																entry.productId,
																entry.swatchId,
																entry.quantity - 1,
															)
														}
													>
														<MinusIcon size={12} />
													</button>
													<span className="tabular">
														{entry.quantity}
													</span>
													<button
														type="button"
														aria-label="Increase quantity"
														onClick={() =>
															updateQuantity(
																entry.productId,
																entry.swatchId,
																entry.quantity + 1,
															)
														}
													>
														<PlusIcon size={12} />
													</button>
												</div>

												<strong className={`${styles.lineTotal} tabular`}>
													{formatByn(
														product.priceByn * entry.quantity,
														locale,
													)}
												</strong>
											</div>
										</div>
									</div>
								);
							})}

							<div style={{marginTop: '1.5rem'}}>
								<Link href="/catalog" className="arrow-link">
									← {t('cart.continueShopping')}
								</Link>
							</div>
						</div>

						<aside className={styles.summary}>
							<h2 className={styles.summaryTitle}>{t('cart.summaryTitle')}</h2>
							<div className={styles.summaryLines}>
								<div>
									<span>{t('cart.itemsSubtotal', {count: itemCount})}</span>
									<span className="tabular">{formatByn(subtotal, locale)}</span>
								</div>
								<div>
									<span>{t('cart.deliveryEstimate')}</span>
									<span className="tabular">
										{deliveryFee === 0
											? t('cart.deliveryFree')
											: formatByn(deliveryFee, locale)}
									</span>
								</div>
							</div>

							<div className={styles.summaryTotal}>
								<span>{t('cart.total')}</span>
								<strong className="tabular">{formatByn(total, locale)}</strong>
							</div>

							<p className={styles.installment}>
								{t('cart.installmentNote', {monthly: formatByn(monthly, locale)})}
							</p>

							<Link href="/checkout" className="btn btn--primary btn--full">
								{t('cart.checkoutCta')}
							</Link>
						</aside>
					</div>
				)}

				{suggestions.length > 0 && (
					<div className={styles.suggestSection}>
						<h2 className={styles.suggestTitle}>{t('cart.suggestTitle')}</h2>
						<div className={styles.suggestGrid}>
							{suggestions.map((p) => (
								<ProductCard key={p.id} product={p} />
							))}
						</div>
					</div>
				)}
			</div>
		</section>
	);
}
