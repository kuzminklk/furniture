'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import type {ProductItem} from '@/lib/catalog-types';
import {formatByn, pickText} from '@/lib/format';
import styles from './ProductCard.module.css';

export default function ProductCard({
	product,
	wide = false,
}: {
	product: ProductItem;
	wide?: boolean;
}) {
	const locale = useLocale() as Locale;
	const t = useTranslations('common');
	const name = pickText(product.name, locale);
	const priceText = product.priceFrom
		? t('priceFrom', {price: formatByn(product.priceByn, locale)})
		: formatByn(product.priceByn, locale);
	const hasDiscount =
		typeof product.oldPriceByn === 'number' && product.oldPriceByn > product.priceByn;

	return (
		<article className={`${styles.card} ${wide ? styles.wide : ''}`}>
			<Link href={`/catalog/${product.slug}`} className={styles.link}>
				<div className={styles.media}>
					<img
						src={product.images[0] || '/images/products/yaroslava.webp'}
						alt={name}
						className={styles.img}
						loading="lazy"
					/>
					<div className={styles.badges}>
						{product.availability === 'in_stock' && (
							<span className={styles.pill}>{t('inStock')}</span>
						)}
						{product.availability === 'out_of_stock' && (
							<span className={`${styles.pill} ${styles.pillMuted}`}>
								{t('outOfStock')}
							</span>
						)}
						{hasDiscount && (
							<span className={`${styles.pill} ${styles.pillSale}`}>
								−
								{Math.round(
									((product.oldPriceByn! - product.priceByn) /
										product.oldPriceByn!) *
										100,
								)}
								%
							</span>
						)}
					</div>
				</div>

				<div className={styles.meta}>
					<h3 className={styles.name}>{name}</h3>
					<div className={`${styles.priceWrap} tabular`}>
						{hasDiscount && (
							<span className={styles.oldPrice}>
								{formatByn(product.oldPriceByn!, locale)}
							</span>
						)}
						<span className={styles.price}>{priceText}</span>
					</div>
				</div>
			</Link>
		</article>
	);
}
