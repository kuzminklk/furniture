'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {
	CATEGORY_IDS,
	type CategoryId,
	type MaterialTag,
	type ProductAvailability,
} from '@/lib/catalog-types';
import {filterAndSortProducts, padIndex} from '@/lib/format';
import {useStore} from '@/components/providers/StoreProvider';
import ProductCard from './ProductCard';
import {CloseIcon, SearchIcon, SlidersIcon} from '@/components/ui/Icons';
import styles from './CatalogView.module.css';

const MATERIAL_LIST: MaterialTag[] = [
	'fabric',
	'spring_block',
	'wood',
	'ldsp_mdf',
	'metal_glass',
	'eco_leather',
];

const PAGE_SIZE = 12;

export default function CatalogView({initialCategory}: {initialCategory?: string}) {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const {products, hasDemoOverrides, resetDemoOverrides} = useStore();

	const validInitialCat: CategoryId | 'all' = CATEGORY_IDS.includes(initialCategory as CategoryId)
		? (initialCategory as CategoryId)
		: 'all';

	const [category, setCategory] = useState<CategoryId | 'all'>(validInitialCat);
	const [query, setQuery] = useState('');
	const [materials, setMaterials] = useState<MaterialTag[]>([]);
	const [brand, setBrand] = useState<string>('all');
	const [availability, setAvailability] = useState<ProductAvailability | 'all'>('all');
	const [minPrice, setMinPrice] = useState('');
	const [maxPrice, setMaxPrice] = useState('');
	const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>(
		'featured',
	);
	const [page, setPage] = useState(1);
	const [drawerOpen, setDrawerOpen] = useState(false);

	const brands = useMemo(
		() => Array.from(new Set(products.map((p) => p.brand))).sort(),
		[products],
	);

	const categoryCounts = useMemo(() => {
		const map: Record<string, number> = {all: products.length};
		for (const cat of CATEGORY_IDS) map[cat] = 0;
		for (const p of products) map[p.category] = (map[p.category] || 0) + 1;
		return map;
	}, [products]);

	const filtered = useMemo(
		() =>
			filterAndSortProducts(
				products,
				{
					category,
					query,
					materials,
					brand,
					availability,
					minPrice: minPrice.trim() ? Number(minPrice) : null,
					maxPrice: maxPrice.trim() ? Number(maxPrice) : null,
					sort,
				},
				locale,
			),
		[
			products,
			category,
			query,
			materials,
			brand,
			availability,
			minPrice,
			maxPrice,
			sort,
			locale,
		],
	);

	const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
	const safePage = Math.min(page, totalPages);
	const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

	const toggleMaterial = (mat: MaterialTag) => {
		setPage(1);
		setMaterials((prev) =>
			prev.includes(mat) ? prev.filter((item) => item !== mat) : [...prev, mat],
		);
	};

	const resetAll = () => {
		setCategory('all');
		setQuery('');
		setMaterials([]);
		setBrand('all');
		setAvailability('all');
		setMinPrice('');
		setMaxPrice('');
		setSort('featured');
		setPage(1);
	};

	const activeHeading = category === 'all' ? t('catalog.title') : t(`categories.${category}`);

	const filterControls = (
		<div className={styles.filterStack}>
			<div className={styles.filterHead}>
				<strong>{t('catalog.filters')}</strong>
				<button type="button" className={styles.resetBtn} onClick={resetAll}>
					{t('catalog.resetFilters')}
				</button>
			</div>

			<div className={styles.filterGroup}>
				<p className="eyebrow">{t('catalog.filterCategory')}</p>
				<ul className={styles.catFilterList}>
					<li>
						<button
							type="button"
							className={styles.catFilterBtn}
							data-active={category === 'all' ? 'true' : 'false'}
							onClick={() => {
								setCategory('all');
								setPage(1);
							}}
						>
							<span>{t('categories.all')}</span>
							<span className="tabular muted">{padIndex(categoryCounts.all)}</span>
						</button>
					</li>
					{CATEGORY_IDS.map((cat) => (
						<li key={cat}>
							<button
								type="button"
								className={styles.catFilterBtn}
								data-active={category === cat ? 'true' : 'false'}
								onClick={() => {
									setCategory(cat);
									setPage(1);
								}}
							>
								<span>{t(`categories.${cat}`)}</span>
								<span className="tabular muted">
									{padIndex(categoryCounts[cat] ?? 0)}
								</span>
							</button>
						</li>
					))}
				</ul>
			</div>

			<div className={styles.filterGroup}>
				<p className="eyebrow">{t('catalog.filterMaterial')}</p>
				<div className={styles.checkList}>
					{MATERIAL_LIST.map((mat) => (
						<label key={mat} className={styles.checkItem}>
							<input
								type="checkbox"
								checked={materials.includes(mat)}
								onChange={() => toggleMaterial(mat)}
							/>
							<span>{t(`materials.${mat}`)}</span>
						</label>
					))}
				</div>
			</div>

			<div className={styles.filterGroup}>
				<p className="eyebrow">{t('catalog.filterPrice')}</p>
				<div className={styles.priceInputs}>
					<input
						type="number"
						min={0}
						className="field tabular"
						placeholder={t('catalog.priceMin')}
						value={minPrice}
						onChange={(e) => {
							setMinPrice(e.target.value);
							setPage(1);
						}}
					/>
					<input
						type="number"
						min={0}
						className="field tabular"
						placeholder={t('catalog.priceMax')}
						value={maxPrice}
						onChange={(e) => {
							setMaxPrice(e.target.value);
							setPage(1);
						}}
					/>
				</div>
			</div>

			<div className={styles.filterGroup}>
				<label className="eyebrow" htmlFor="filter-brand">
					{t('catalog.filterBrand')}
				</label>
				<select
					id="filter-brand"
					className="field"
					value={brand}
					onChange={(e) => {
						setBrand(e.target.value);
						setPage(1);
					}}
				>
					<option value="all">{t('catalog.allBrands')}</option>
					{brands.map((b) => (
						<option key={b} value={b}>
							{b}
						</option>
					))}
				</select>
			</div>

			<div className={styles.filterGroup}>
				<label className="eyebrow" htmlFor="filter-availability">
					{t('catalog.filterAvailability')}
				</label>
				<select
					id="filter-availability"
					className="field"
					value={availability}
					onChange={(e) => {
						setAvailability(e.target.value as ProductAvailability | 'all');
						setPage(1);
					}}
				>
					<option value="all">{t('catalog.allAvailability')}</option>
					<option value="in_stock">{t('common.inStock')}</option>
					<option value="made_to_order">{t('common.madeToOrder')}</option>
				</select>
			</div>

			<div className={styles.cmsLinkBox}>
				<Link href="/admin" className="arrow-link">
					{t('catalog.manageInCms')} →
				</Link>
			</div>
		</div>
	);

	return (
		<section className="section" style={{paddingTop: '7.5rem'}}>
			<div className="container">
				<nav className="breadcrumb" aria-label="Breadcrumb">
					<Link href="/">{t('nav.home')}</Link>
					<span>/</span>
					<span>{t('nav.catalog')}</span>
				</nav>

				<div className={styles.heroRow}>
					<div>
						<h1 className={styles.title}>
							{activeHeading}
							<sup className={`${styles.supCount} tabular`}>{filtered.length}</sup>
						</h1>
						<p className="lead" style={{marginTop: '0.6rem'}}>
							{t('catalog.subtitle')}
						</p>
					</div>
				</div>

				{hasDemoOverrides && (
					<div className={styles.demoBar}>
						<span>{t('catalog.cmsDemoActive')}</span>
						<button
							type="button"
							className="btn btn--outline btn--small"
							onClick={resetDemoOverrides}
						>
							{t('catalog.cmsResetDemo')}
						</button>
					</div>
				)}

				<div
					className={styles.tabs}
					role="tablist"
					aria-label={t('catalog.filterCategory')}
				>
					<button
						type="button"
						role="tab"
						aria-selected={category === 'all'}
						className={styles.tab}
						data-active={category === 'all' ? 'true' : 'false'}
						onClick={() => {
							setCategory('all');
							setPage(1);
						}}
					>
						{t('categories.all')}{' '}
						<span className="tabular">{padIndex(categoryCounts.all)}</span>
					</button>
					{CATEGORY_IDS.map((cat) => (
						<button
							key={cat}
							type="button"
							role="tab"
							aria-selected={category === cat}
							className={styles.tab}
							data-active={category === cat ? 'true' : 'false'}
							onClick={() => {
								setCategory(cat);
								setPage(1);
							}}
						>
							{t(`categories.${cat}`)}{' '}
							<span className="tabular">{padIndex(categoryCounts[cat] ?? 0)}</span>
						</button>
					))}
				</div>

				<div className={styles.layout}>
					<aside className={styles.sidebar}>{filterControls}</aside>

					<div className={styles.main}>
						<div className={styles.toolbar}>
							<div className={styles.searchWrap}>
								<SearchIcon size={16} className={styles.searchIcon} />
								<input
									type="search"
									className={`field ${styles.searchInput}`}
									placeholder={t('catalog.searchPlaceholder')}
									value={query}
									onChange={(e) => {
										setQuery(e.target.value);
										setPage(1);
									}}
								/>
							</div>

							<div className={styles.toolbarRight}>
								<button
									type="button"
									className={`btn btn--outline btn--small ${styles.mobileFilterBtn}`}
									onClick={() => setDrawerOpen(true)}
								>
									<SlidersIcon size={14} />
									{t('catalog.filters')}
								</button>

								<span className={`${styles.countText} tabular`}>
									{t('catalog.itemsCount', {count: filtered.length})}
								</span>

								<select
									className={`field ${styles.sortSelect}`}
									aria-label={t('catalog.sortLabel')}
									value={sort}
									onChange={(e) =>
										setSort(
											e.target.value as
												'featured' | 'price_asc' | 'price_desc' | 'newest',
										)
									}
								>
									<option value="featured">{t('catalog.sortFeatured')}</option>
									<option value="price_asc">{t('catalog.sortPriceAsc')}</option>
									<option value="price_desc">{t('catalog.sortPriceDesc')}</option>
									<option value="newest">{t('catalog.sortNewest')}</option>
								</select>
							</div>
						</div>

						{visible.length === 0 ? (
							<div className={styles.empty}>
								<h2>{t('catalog.emptyTitle')}</h2>
								<p className="muted">{t('catalog.emptyBody')}</p>
								<button
									type="button"
									className="btn btn--outline"
									onClick={resetAll}
								>
									{t('catalog.resetFilters')}
								</button>
							</div>
						) : (
							<div className={styles.grid}>
								{visible.map((product) => (
									<ProductCard
										key={product.id}
										product={product}
										wide={product.gridSpan === 2 && visible.length >= 3}
									/>
								))}
							</div>
						)}

						{totalPages > 1 && (
							<nav className={styles.pagination} aria-label="Pagination">
								<button
									type="button"
									className="btn btn--outline btn--small"
									disabled={safePage <= 1}
									onClick={() => setPage((p) => Math.max(1, p - 1))}
								>
									← {t('catalog.prevPage')}
								</button>
								<div className={styles.pageNums}>
									{Array.from({length: totalPages}, (_, i) => i + 1).map((n) => (
										<button
											key={n}
											type="button"
											className={`${styles.pageNum} tabular`}
											data-active={n === safePage ? 'true' : 'false'}
											onClick={() => setPage(n)}
										>
											{n}
										</button>
									))}
								</div>
								<button
									type="button"
									className="btn btn--outline btn--small"
									disabled={safePage >= totalPages}
									onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
								>
									{t('catalog.nextPage')} →
								</button>
							</nav>
						)}
					</div>
				</div>
			</div>

			{drawerOpen && (
				<div className={styles.drawerBackdrop} role="dialog" aria-modal="true">
					<div className={styles.drawerPanel}>
						<div className={styles.drawerHead}>
							<strong>{t('catalog.filters')}</strong>
							<button
								type="button"
								aria-label={t('cms.close')}
								onClick={() => setDrawerOpen(false)}
							>
								<CloseIcon size={18} />
							</button>
						</div>
						{filterControls}
						<div className={styles.drawerFoot}>
							<button
								type="button"
								className="btn btn--primary btn--full"
								onClick={() => setDrawerOpen(false)}
							>
								{t('catalog.showResults', {count: filtered.length})}
							</button>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
