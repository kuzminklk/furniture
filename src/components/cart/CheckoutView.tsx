'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {calculateDeliveryFee, formatByn, pickText} from '@/lib/format';
import {useStore} from '@/components/providers/StoreProvider';
import {CheckIcon} from '@/components/ui/Icons';
import styles from './CheckoutView.module.css';

type DeliveryMethod = 'pickup' | 'volkovysk' | 'region';
type PaymentMethod = 'showroom' | 'halva' | 'karta_pokupok' | 'invoice';

type ConfirmationState = {
	orderId: string;
	subtotalByn: number;
	deliveryFeeByn: number;
	totalByn: number;
};

export default function CheckoutView() {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const {cart, products, clearCart} = useStore();

	const [name, setName] = useState('');
	const [phone, setPhone] = useState('');
	const [email, setEmail] = useState('');
	const [city, setCity] = useState(t('common.city'));
	const [address, setAddress] = useState('');
	const [comment, setComment] = useState('');
	const [website, setWebsite] = useState(''); // honeypot
	const [delivery, setDelivery] = useState<DeliveryMethod>('pickup');
	const [payment, setPayment] = useState<PaymentMethod>('showroom');
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [confirmed, setConfirmed] = useState<ConfirmationState | null>(null);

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

	const subtotal = resolved.reduce((sum, r) => sum + r.product.priceByn * r.entry.quantity, 0);
	const deliveryFee = subtotal > 0 ? calculateDeliveryFee(delivery, subtotal) : 0;
	const total = subtotal + deliveryFee;
	const whatNext = t.raw('checkout.whatNext') as string[];

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		if (name.trim().length < 2 || phone.trim().length < 6) {
			setError(t('checkout.errorRequired'));
			return;
		}
		if (resolved.length === 0) return;

		setSubmitting(true);
		try {
			const res = await fetch('/api/orders', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({
					customer: {name, phone, email, city, address, comment},
					deliveryMethod: delivery,
					paymentMethod: payment,
					items: resolved.map((r) => ({
						sku: r.product.sku,
						name: pickText(r.product.name, locale),
						swatch: r.swatch ? pickText(r.swatch.name, locale) : 'Standard',
						quantity: r.entry.quantity,
						priceByn: r.product.priceByn,
					})),
					subtotalByn: subtotal,
					deliveryFeeByn: deliveryFee,
					totalByn: total,
					website,
				}),
			});
			const data = (await res.json()) as {orderId?: string; error?: string};
			if (!res.ok || !data.orderId) throw new Error(data.error || 'Order failed');
			setConfirmed({
				orderId: data.orderId,
				subtotalByn: subtotal,
				deliveryFeeByn: deliveryFee,
				totalByn: total,
			});
			clearCart();
		} catch {
			setError(t('checkout.errorServer'));
		} finally {
			setSubmitting(false);
		}
	};

	if (confirmed) {
		return (
			<section className="section" style={{paddingTop: '7.5rem'}}>
				<div className="container">
					<div className={styles.confirmGrid}>
						<div className={styles.confirmCopy}>
							<span className={styles.checkBadge} aria-hidden="true">
								<CheckIcon size={20} />
							</span>
							<p className="eyebrow">
								{t('checkout.confirmEyebrow', {orderId: confirmed.orderId})}
							</p>
							<h1 className={styles.title}>{t('checkout.confirmTitle')}</h1>
							<p className="lead">{t('checkout.confirmBody')}</p>

							<div className={styles.confirmTotals}>
								<div>
									<span>{t('cart.summaryTitle')}</span>
									<span className="tabular">
										{formatByn(confirmed.subtotalByn, locale)}
									</span>
								</div>
								<div>
									<span>{t('cart.deliveryEstimate')}</span>
									<span className="tabular">
										{confirmed.deliveryFeeByn === 0
											? t('cart.deliveryFree')
											: formatByn(confirmed.deliveryFeeByn, locale)}
									</span>
								</div>
								<div className={styles.confirmGrand}>
									<strong>{t('cart.total')}</strong>
									<strong className="tabular">
										{formatByn(confirmed.totalByn, locale)}
									</strong>
								</div>
							</div>

							<div className={styles.whatNext}>
								<p className="eyebrow">{t('checkout.whatNextTitle')}</p>
								<ul>
									{whatNext.map((step) => (
										<li key={step}>{step}</li>
									))}
								</ul>
							</div>

							<div className={styles.confirmBtns}>
								<Link href="/catalog" className="btn btn--primary">
									{t('common.backToCatalog')}
								</Link>
								<Link href="/" className="btn btn--outline">
									{t('common.backHome')}
								</Link>
							</div>
						</div>

						<div className={styles.confirmMedia}>
							<img
								src="/images/editorial/hero-showroom.webp"
								alt={t('common.brandFull')}
								className={styles.confirmImg}
							/>
						</div>
					</div>
				</div>
			</section>
		);
	}

	if (resolved.length === 0) {
		return (
			<section className="section" style={{paddingTop: '7.5rem'}}>
				<div className="container-narrow">
					<h1 className={styles.title}>{t('cart.emptyTitle')}</h1>
					<p className="lead" style={{marginTop: '1rem'}}>
						{t('cart.emptyBody')}
					</p>
					<div style={{marginTop: '2rem'}}>
						<Link href="/catalog" className="btn btn--primary">
							{t('common.viewCatalog')}
						</Link>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section className="section" style={{paddingTop: '7.5rem'}}>
			<div className="container">
				<nav className="breadcrumb" aria-label="Breadcrumb">
					<Link href="/cart">{t('nav.cart')}</Link>
					<span>/</span>
					<span>{t('checkout.title')}</span>
				</nav>

				<h1 className={styles.title}>{t('checkout.title')}</h1>
				<p className="lead" style={{marginBottom: '2.5rem'}}>
					{t('checkout.subtitle')}
				</p>

				<div className={styles.layout}>
					<form onSubmit={handleSubmit} className={styles.form}>
						{/* Honeypot */}
						<input
							type="text"
							name="website"
							tabIndex={-1}
							autoComplete="off"
							value={website}
							onChange={(e) => setWebsite(e.target.value)}
							style={{position: 'absolute', left: '-9999px'}}
						/>

						{/* Step 01 */}
						<fieldset className={styles.step}>
							<legend className={styles.stepTitle}>{t('checkout.step1')}</legend>
							<div className={styles.fieldGrid}>
								<div>
									<label className="field-label" htmlFor="co-name">
										{t('checkout.name')} *
									</label>
									<input
										id="co-name"
										type="text"
										className="field"
										required
										value={name}
										onChange={(e) => setName(e.target.value)}
									/>
								</div>
								<div>
									<label className="field-label" htmlFor="co-phone">
										{t('checkout.phone')} *
									</label>
									<input
										id="co-phone"
										type="tel"
										className="field"
										required
										placeholder="+375 (__) ___-__-__"
										value={phone}
										onChange={(e) => setPhone(e.target.value)}
									/>
								</div>
								<div className={styles.span2}>
									<label className="field-label" htmlFor="co-email">
										{t('checkout.email')}
									</label>
									<input
										id="co-email"
										type="email"
										className="field"
										value={email}
										onChange={(e) => setEmail(e.target.value)}
									/>
								</div>
							</div>
						</fieldset>

						{/* Step 02 */}
						<fieldset className={styles.step}>
							<legend className={styles.stepTitle}>{t('checkout.step2')}</legend>
							<div className={styles.radioStack}>
								{(
									[
										{
											id: 'pickup',
											title: t('checkout.deliveryPickup'),
											desc: t('checkout.deliveryPickupDesc'),
											fee: 0,
										},
										{
											id: 'volkovysk',
											title: t('checkout.deliveryVolkovysk'),
											desc: t('checkout.deliveryVolkovyskDesc'),
											fee: calculateDeliveryFee('volkovysk', subtotal),
										},
										{
											id: 'region',
											title: t('checkout.deliveryRegion'),
											desc: t('checkout.deliveryRegionDesc'),
											fee: calculateDeliveryFee('region', subtotal),
										},
									] as const
								).map((opt) => (
									<label
										key={opt.id}
										className={styles.radioCard}
										data-active={delivery === opt.id ? 'true' : 'false'}
									>
										<input
											type="radio"
											name="delivery"
											checked={delivery === opt.id}
											onChange={() => setDelivery(opt.id)}
										/>
										<div className={styles.radioBody}>
											<strong>{opt.title}</strong>
											<span>{opt.desc}</span>
										</div>
										<span className="tabular">
											{opt.fee === 0
												? t('cart.deliveryFree')
												: formatByn(opt.fee, locale)}
										</span>
									</label>
								))}
							</div>

							{delivery !== 'pickup' && (
								<div className={styles.fieldGrid} style={{marginTop: '1rem'}}>
									<div>
										<label className="field-label" htmlFor="co-city">
											{t('checkout.city')}
										</label>
										<input
											id="co-city"
											type="text"
											className="field"
											value={city}
											onChange={(e) => setCity(e.target.value)}
										/>
									</div>
									<div>
										<label className="field-label" htmlFor="co-addr">
											{t('checkout.address')}
										</label>
										<input
											id="co-addr"
											type="text"
											className="field"
											value={address}
											onChange={(e) => setAddress(e.target.value)}
										/>
									</div>
								</div>
							)}

							<div style={{marginTop: '1rem'}}>
								<label className="field-label" htmlFor="co-comment">
									{t('checkout.comment')}
								</label>
								<textarea
									id="co-comment"
									className="field"
									value={comment}
									onChange={(e) => setComment(e.target.value)}
								/>
							</div>
						</fieldset>

						{/* Step 03 */}
						<fieldset className={styles.step}>
							<legend className={styles.stepTitle}>{t('checkout.step3')}</legend>
							<div className={styles.radioStack}>
								{(
									[
										{id: 'showroom', label: t('checkout.payShowroom')},
										{id: 'halva', label: t('checkout.payHalva')},
										{id: 'karta_pokupok', label: t('checkout.payKartaPokupok')},
										{id: 'invoice', label: t('checkout.payInvoice')},
									] as const
								).map((opt) => (
									<label
										key={opt.id}
										className={styles.radioCard}
										data-active={payment === opt.id ? 'true' : 'false'}
									>
										<input
											type="radio"
											name="payment"
											checked={payment === opt.id}
											onChange={() => setPayment(opt.id)}
										/>
										<div className={styles.radioBody}>
											<strong>{opt.label}</strong>
										</div>
									</label>
								))}
							</div>
						</fieldset>

						{error && (
							<p className={styles.error} role="alert">
								{error}
							</p>
						)}

						<button type="submit" className="btn btn--primary" disabled={submitting}>
							{submitting ? t('checkout.submitting') : t('checkout.submit')}
						</button>
					</form>

					{/* Sticky Summary matching Cart running total */}
					<aside className={styles.summary}>
						<h2 className={styles.summaryTitle}>{t('checkout.summaryTitle')}</h2>
						<ul className={styles.miniList}>
							{resolved.map(({entry, product, swatch}) => (
								<li
									key={`${entry.productId}-${entry.swatchId}`}
									className={styles.miniItem}
								>
									<img
										src={product.images[0]}
										alt={pickText(product.name, locale)}
										className={styles.miniThumb}
									/>
									<div className={styles.miniInfo}>
										<div>{pickText(product.name, locale)}</div>
										<small className="muted">
											{swatch ? pickText(swatch.name, locale) : ''} ×{' '}
											{entry.quantity}
										</small>
									</div>
									<span className="tabular">
										{formatByn(product.priceByn * entry.quantity, locale)}
									</span>
								</li>
							))}
						</ul>

						<div className={styles.summaryLines}>
							<div>
								<span>{t('cart.summaryTitle')}</span>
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
					</aside>
				</div>
			</div>
		</section>
	);
}
