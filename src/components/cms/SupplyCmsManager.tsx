'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {
	CATEGORY_IDS,
	type BulkPriceAdjustment,
	type CatalogData,
	type CategoryId,
	type CmsStatus,
	type ProductAvailability,
	type ProductItem,
} from '@/lib/catalog-types';
import {applyBulkPriceAdjustment, formatByn, pickText, slugifyProduct} from '@/lib/format';
import {partnerBrands} from '@/lib/site';
import {useStore} from '@/components/providers/StoreProvider';
import {CloseIcon, PlusIcon} from '@/components/ui/Icons';
import styles from './SupplyCmsManager.module.css';

function createBlankProduct(existingCount: number): ProductItem {
	const nextNum = String(existingCount + 1).padStart(3, '0');
	const now = new Date().toISOString();
	return {
		id: `alfa-${Date.now()}`,
		slug: `new-model-${nextNum}`,
		sku: `ALF-${nextNum}`,
		category: 'sofas',
		brand: 'Sav-Line',
		collection: '',
		name: {ru: '', be: '', en: ''},
		shortDescription: {ru: '', be: '', en: ''},
		description: {ru: '', be: '', en: ''},
		priceByn: 1200,
		availability: 'in_stock',
		leadTimeDays: 7,
		featured: false,
		images: ['/images/products/yaroslava.webp'],
		dimensions: {widthCm: 200, depthCm: 95, heightCm: 88},
		materials: ['fabric', 'wood'],
		materialSummary: {
			ru: 'Износостойкая мебельная ткань, каркас из дерева',
			be: 'Зносаўстойлівая мэблевая тканіна, каркас з дрэва',
			en: 'Durable upholstery fabric, timber frame',
		},
		careNote: {
			ru: 'Регулярная сухая чистка мягкой насадкой пылесоса.',
			be: 'Рэгулярная сухая чыстка мяккай насадкай пыласоса.',
			en: 'Regular gentle vacuuming with a soft brush attachment.',
		},
		storageBox: false,
		swatches: [
			{
				id: 'warm-sand',
				hex: '#D6CEC0',
				name: {ru: 'Песочный', be: 'Пясочны', en: 'Warm sand'},
			},
		],
		updatedAt: now,
	};
}

async function compressImageFile(file: File): Promise<File> {
	if (typeof window === 'undefined' || file.size < 450 * 1024) return file;
	return new Promise((resolve) => {
		const img = new Image();
		const url = URL.createObjectURL(file);
		img.onload = () => {
			URL.revokeObjectURL(url);
			const maxDim = 1280;
			let {width, height} = img;
			if (width > maxDim || height > maxDim) {
				const scale = Math.min(maxDim / width, maxDim / height);
				width = Math.round(width * scale);
				height = Math.round(height * scale);
			}
			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext('2d');
			if (!ctx) return resolve(file);
			ctx.drawImage(img, 0, 0, width, height);
			canvas.toBlob(
				(blob) => {
					if (!blob) return resolve(file);
					const base = file.name.replace(/\.[^.]+$/, '');
					resolve(new File([blob], `${base}.webp`, {type: 'image/webp'}));
				},
				'image/webp',
				0.84,
			);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			resolve(file);
		};
		img.src = url;
	});
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
	const str = value === undefined ? '' : String(value);
	if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
	return str;
}

export default function SupplyCmsManager({initialEditSlug}: {initialEditSlug?: string}) {
	const t = useTranslations();
	const locale = useLocale() as Locale;
	const router = useRouter();
	const {catalog, hasDemoOverrides, setLiveCatalog, resetDemoOverrides} = useStore();

	const [status, setStatus] = useState<CmsStatus>({
		mode: 'demo',
		passwordRequired: false,
		authenticated: true,
	});
	const [draftOverride, setDraftOverride] = useState<ProductItem[] | null>(null);
	const [saving, setSaving] = useState(false);
	const [toast, setToast] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const draftProducts = draftOverride ?? catalog.products;
	const dirty = draftOverride !== null;

	// Auth form
	const [passwordInput, setPasswordInput] = useState('');
	const [authError, setAuthError] = useState<string | null>(null);

	// Table filters
	const [search, setSearch] = useState('');
	const [filterCat, setFilterCat] = useState<CategoryId | 'all'>('all');

	// Product editor modal (pre-opened when navigated with ?edit=<slug>)
	const [editingProduct, setEditingProduct] = useState<ProductItem | null>(() => {
		if (!initialEditSlug) return null;
		const target = catalog.products.find((p) => p.slug === initialEditSlug);
		return target ? structuredClone(target) : null;
	});
	const [isNewProduct, setIsNewProduct] = useState(false);
	const [photoUrlInput, setPhotoUrlInput] = useState('');
	const [uploading, setUploading] = useState(false);

	// Bulk price modal
	const [bulkOpen, setBulkOpen] = useState(false);
	const [bulk, setBulk] = useState<BulkPriceAdjustment>({
		category: 'all',
		brand: 'all',
		percent: 5,
		roundTo: 5,
	});

	const importInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		fetch('/api/cms/auth', {cache: 'no-store'})
			.then((res) => res.json())
			.then((data: CmsStatus) => setStatus(data))
			.catch(() => {
				// Keep fallback demo status if unreachable.
			});
	}, []);

	const showToast = (msg: string) => {
		setToast(msg);
		window.setTimeout(() => setToast(null), 4200);
	};

	const stats = useMemo(() => {
		const total = draftProducts.length;
		const inStock = draftProducts.filter((p) => p.availability === 'in_stock').length;
		const madeToOrder = draftProducts.filter((p) => p.availability === 'made_to_order').length;
		const onSale = draftProducts.filter(
			(p) => typeof p.oldPriceByn === 'number' && p.oldPriceByn > p.priceByn,
		).length;
		const avg =
			total > 0
				? Math.round(draftProducts.reduce((sum, p) => sum + p.priceByn, 0) / total)
				: 0;
		return {total, inStock, madeToOrder, onSale, avg};
	}, [draftProducts]);

	const brands = useMemo(() => {
		const set = new Set<string>(partnerBrands.map((b) => b.name));
		for (const p of draftProducts) set.add(p.brand);
		return Array.from(set).sort();
	}, [draftProducts]);

	const filteredRows = useMemo(() => {
		const q = search.trim().toLowerCase();
		return draftProducts.filter((item) => {
			if (filterCat !== 'all' && item.category !== filterCat) return false;
			if (!q) return true;
			return [
				item.sku,
				item.brand,
				item.name.ru,
				item.name.be,
				item.name.en,
				item.collection ?? '',
			]
				.join(' ')
				.toLowerCase()
				.includes(q);
		});
	}, [draftProducts, search, filterCat]);

	const updateRow = (id: string, patch: Partial<ProductItem>) => {
		setDraftOverride(
			draftProducts.map((item) =>
				item.id === id ? {...item, ...patch, updatedAt: new Date().toISOString()} : item,
			),
		);
	};

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setAuthError(null);
		const res = await fetch('/api/cms/auth', {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({password: passwordInput}),
		});
		if (!res.ok) {
			setAuthError(t('cms.invalidPassword'));
			return;
		}
		setPasswordInput('');
		setStatus((prev) => ({...prev, authenticated: true}));
	};

	const handleLogout = async () => {
		await fetch('/api/cms/auth', {method: 'DELETE'});
		setStatus((prev) => ({...prev, authenticated: false}));
	};

	const persistProducts = async (nextProducts: ProductItem[], summary?: string) => {
		setSaving(true);
		setError(null);
		const nextCatalog: CatalogData = {
			version: catalog.version,
			updatedAt: new Date().toISOString(),
			products: nextProducts,
		};

		try {
			const res = await fetch('/api/cms/catalog', {
				method: 'PUT',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({catalog: nextCatalog, commitSummary: summary}),
			});
			const data = (await res.json()) as {
				mode?: 'github' | 'local' | 'demo';
				persistedServer?: boolean;
				catalog?: CatalogData;
				error?: string;
			};
			if (!res.ok) {
				throw new Error(data.error || 'Failed to save catalog');
			}

			const savedCatalog = data.catalog ?? nextCatalog;
			const isDemo = !data.persistedServer;
			setLiveCatalog(savedCatalog, isDemo);
			setDraftOverride(null);
			showToast(isDemo ? t('cms.savedDemoToast') : t('cms.savedToast'));
			if (!isDemo) router.refresh();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Save error');
		} finally {
			setSaving(false);
		}
	};

	const handleOpenNew = () => {
		setEditingProduct(createBlankProduct(draftProducts.length));
		setIsNewProduct(true);
		setPhotoUrlInput('');
	};

	const handleOpenEdit = (product: ProductItem) => {
		setEditingProduct(structuredClone(product));
		setIsNewProduct(false);
		setPhotoUrlInput('');
	};

	const handleDuplicate = (product: ProductItem) => {
		const copy = structuredClone(product);
		copy.id = `alfa-${Date.now()}`;
		copy.sku = `${product.sku}-COPY`;
		copy.slug = `${product.slug}-${String(Date.now()).slice(-4)}`;
		copy.name.ru = `${product.name.ru} (копия)`;
		copy.name.be = `${product.name.be} (копія)`;
		copy.name.en = `${product.name.en} (copy)`;
		copy.updatedAt = new Date().toISOString();
		const next = [copy, ...draftProducts];
		setDraftOverride(next);
	};

	const handleDelete = (product: ProductItem) => {
		const label = pickText(product.name, locale);
		if (!window.confirm(t('cms.confirmDelete', {name: label}))) return;
		setDraftOverride(draftProducts.filter((item) => item.id !== product.id));
	};

	const handleApplyEditor = (e: React.FormEvent) => {
		e.preventDefault();
		if (!editingProduct) return;

		const ruName = editingProduct.name.ru.trim();
		if (!ruName) {
			setError('Russian product name is required.');
			return;
		}
		const normalized: ProductItem = {
			...editingProduct,
			slug: editingProduct.slug.trim() || slugifyProduct(ruName) || `item-${Date.now()}`,
			sku:
				editingProduct.sku.trim() ||
				`ALF-${String(draftProducts.length + 1).padStart(3, '0')}`,
			name: {
				ru: ruName,
				be: editingProduct.name.be.trim() || ruName,
				en: editingProduct.name.en.trim() || ruName,
			},
			shortDescription: {
				ru: editingProduct.shortDescription.ru.trim() || ruName,
				be:
					editingProduct.shortDescription.be.trim() ||
					editingProduct.shortDescription.ru.trim() ||
					ruName,
				en:
					editingProduct.shortDescription.en.trim() ||
					editingProduct.shortDescription.ru.trim() ||
					ruName,
			},
			description: {
				ru:
					editingProduct.description.ru.trim() ||
					editingProduct.shortDescription.ru.trim() ||
					ruName,
				be:
					editingProduct.description.be.trim() ||
					editingProduct.description.ru.trim() ||
					ruName,
				en:
					editingProduct.description.en.trim() ||
					editingProduct.description.ru.trim() ||
					ruName,
			},
			materialSummary: {
				ru: editingProduct.materialSummary.ru.trim() || 'Мебельные материалы',
				be:
					editingProduct.materialSummary.be.trim() ||
					editingProduct.materialSummary.ru.trim() ||
					'Мэблевыя матэрыялы',
				en:
					editingProduct.materialSummary.en.trim() ||
					editingProduct.materialSummary.ru.trim() ||
					'Furniture materials',
			},
			careNote: {
				ru: editingProduct.careNote.ru.trim() || 'Бережная сухая чистка.',
				be:
					editingProduct.careNote.be.trim() ||
					editingProduct.careNote.ru.trim() ||
					'Беражлівая сухая чыстка.',
				en:
					editingProduct.careNote.en.trim() ||
					editingProduct.careNote.ru.trim() ||
					'Gentle dry cleaning.',
			},
			images:
				editingProduct.images.length > 0
					? editingProduct.images
					: ['/images/products/yaroslava.webp'],
			updatedAt: new Date().toISOString(),
		};

		const next = isNewProduct
			? [normalized, ...draftProducts]
			: draftProducts.map((item) => (item.id === normalized.id ? normalized : item));

		setDraftOverride(next);
		setEditingProduct(null);
		void persistProducts(
			next,
			`chore(cms): ${isNewProduct ? 'add' : 'update'} ${normalized.sku}`,
		);
	};

	const handleUploadFiles = async (files: FileList | null) => {
		if (!files || !editingProduct) return;
		setUploading(true);
		setError(null);
		try {
			const uploadedUrls: string[] = [];
			for (const rawFile of Array.from(files)) {
				const prepared = await compressImageFile(rawFile);
				const fd = new FormData();
				fd.append('file', prepared);
				const res = await fetch('/api/cms/upload', {method: 'POST', body: fd});
				const data = (await res.json()) as {url?: string; error?: string};
				if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed');
				uploadedUrls.push(data.url);
			}
			setEditingProduct((prev) =>
				prev ? {...prev, images: [...prev.images, ...uploadedUrls]} : prev,
			);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Photo upload failed');
		} finally {
			setUploading(false);
		}
	};

	const handleAddPhotoUrl = () => {
		const url = photoUrlInput.trim();
		if (!url || !editingProduct) return;
		setEditingProduct({...editingProduct, images: [...editingProduct.images, url]});
		setPhotoUrlInput('');
	};

	const handleApplyBulk = () => {
		const {products: adjusted, updatedCount} = applyBulkPriceAdjustment(draftProducts, bulk);
		setDraftOverride(adjusted);
		setBulkOpen(false);
		void persistProducts(
			adjusted,
			`chore(cms): bulk price update ${bulk.percent >= 0 ? '+' : ''}${bulk.percent}% (${updatedCount} items)`,
		);
	};

	const handleExportJson = () => {
		const payload: CatalogData = {
			version: catalog.version,
			updatedAt: new Date().toISOString(),
			products: draftProducts,
		};
		const blob = new Blob([JSON.stringify(payload, null, '\t')], {type: 'application/json'});
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `alfa-catalog-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
	};

	const handleExportCsv = () => {
		const header = [
			'SKU',
			'Slug',
			'Name (RU)',
			'Category',
			'Brand',
			'Price BYN',
			'Old Price BYN',
			'Availability',
			'Width cm',
			'Depth cm',
			'Height cm',
			'Cover Photo',
		];
		const lines = [
			header.join(','),
			...draftProducts.map((p) =>
				[
					p.sku,
					p.slug,
					p.name.ru,
					p.category,
					p.brand,
					p.priceByn,
					p.oldPriceByn ?? '',
					p.availability,
					p.dimensions.widthCm,
					p.dimensions.depthCm,
					p.dimensions.heightCm,
					p.images[0] ?? '',
				]
					.map(escapeCsvCell)
					.join(','),
			),
		];
		const blob = new Blob(['\uFEFF' + lines.join('\n')], {type: 'text/csv;charset=utf-8'});
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `alfa-supply-${new Date().toISOString().slice(0, 10)}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};

	const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			const text = await file.text();
			const parsed = JSON.parse(text) as Partial<CatalogData>;
			if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
				throw new Error('JSON file must contain a non-empty products array.');
			}
			setDraftOverride(parsed.products);
			await persistProducts(parsed.products, 'chore(cms): import catalog JSON');
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Invalid JSON file');
		} finally {
			e.target.value = '';
		}
	};

	if (status.passwordRequired && !status.authenticated) {
		return (
			<div className={styles.loginBox}>
				<p className="eyebrow">{t('cms.eyebrow')}</p>
				<h1 className={styles.loginTitle}>{t('cms.loginTitle')}</h1>
				<p className="muted">{t('cms.loginBody')}</p>
				<form onSubmit={handleLogin} className={styles.loginForm}>
					<div>
						<label className="field-label" htmlFor="cms-password">
							{t('cms.passwordLabel')}
						</label>
						<input
							id="cms-password"
							type="password"
							className="field"
							value={passwordInput}
							onChange={(e) => setPasswordInput(e.target.value)}
							required
						/>
					</div>
					{authError && <p className={styles.errorText}>{authError}</p>}
					<button type="submit" className="btn btn--primary btn--full">
						{t('cms.loginBtn')}
					</button>
				</form>
			</div>
		);
	}

	const modeBannerText =
		status.mode === 'github'
			? t('cms.modeGithub')
			: status.mode === 'local'
				? t('cms.modeLocal')
				: t('cms.modeDemo');

	const bulkMatchCount = draftProducts.filter(
		(p) =>
			(bulk.category === 'all' || p.category === bulk.category) &&
			(bulk.brand === 'all' || p.brand === bulk.brand),
	).length;

	return (
		<div className={styles.wrap}>
			<div className={styles.headerRow}>
				<div>
					<p className="eyebrow">{t('cms.eyebrow')}</p>
					<h1 className={styles.title}>{t('cms.title')}</h1>
					<p className="muted">{t('cms.subtitle')}</p>
				</div>
				<div className={styles.headerBtns}>
					{status.passwordRequired && (
						<button
							type="button"
							className="btn btn--outline btn--small"
							onClick={handleLogout}
						>
							{t('cms.logoutBtn')}
						</button>
					)}
					<button
						type="button"
						className="btn btn--primary"
						disabled={saving || !dirty}
						onClick={() => void persistProducts(draftProducts)}
					>
						{saving ? t('cms.saving') : t('cms.saveAll')}
					</button>
				</div>
			</div>

			<div className={styles.modeBanner} data-mode={status.mode}>
				<div className={styles.modeTop}>
					<strong>{modeBannerText}</strong>
					{hasDemoOverrides && (
						<button
							type="button"
							className="btn btn--outline btn--small"
							onClick={() => {
								resetDemoOverrides();
								setDraftOverride(null);
							}}
						>
							{t('cms.resetDemo')}
						</button>
					)}
				</div>
				{status.mode === 'demo' && <p className={styles.modeHint}>{t('cms.demoHint')}</p>}
			</div>

			{toast && (
				<div className={styles.toast} role="status" aria-live="polite">
					{toast}
				</div>
			)}
			{error && (
				<div className={styles.errorBanner} role="alert">
					{error}
				</div>
			)}

			<div className={styles.statsGrid}>
				<div className={styles.statCard}>
					<span className="eyebrow">{t('cms.statsTotal')}</span>
					<strong className="tabular">{stats.total}</strong>
				</div>
				<div className={styles.statCard}>
					<span className="eyebrow">{t('cms.statsInStock')}</span>
					<strong className="tabular">{stats.inStock}</strong>
				</div>
				<div className={styles.statCard}>
					<span className="eyebrow">{t('cms.statsMadeToOrder')}</span>
					<strong className="tabular">{stats.madeToOrder}</strong>
				</div>
				<div className={styles.statCard}>
					<span className="eyebrow">{t('cms.statsOnSale')}</span>
					<strong className="tabular">{stats.onSale}</strong>
				</div>
				<div className={styles.statCard}>
					<span className="eyebrow">{t('cms.statsAvgPrice')}</span>
					<strong className="tabular">{formatByn(stats.avg, locale)}</strong>
				</div>
			</div>

			<div className={styles.toolbar}>
				<div className={styles.toolbarSearch}>
					<input
						type="search"
						className="field"
						placeholder={t('cms.searchPlaceholder')}
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
					<select
						className="field"
						value={filterCat}
						onChange={(e) => setFilterCat(e.target.value as CategoryId | 'all')}
						aria-label={t('cms.colCategory')}
					>
						<option value="all">{t('categories.all')}</option>
						{CATEGORY_IDS.map((cat) => (
							<option key={cat} value={cat}>
								{t(`categories.${cat}`)}
							</option>
						))}
					</select>
				</div>

				<div className={styles.toolbarActions}>
					<button
						type="button"
						className="btn btn--primary btn--small"
						onClick={handleOpenNew}
					>
						<PlusIcon size={13} />
						{t('cms.addProduct')}
					</button>
					<button
						type="button"
						className="btn btn--outline btn--small"
						onClick={() => setBulkOpen(true)}
					>
						{t('cms.bulkPrice')}
					</button>
					<button
						type="button"
						className="btn btn--outline btn--small"
						onClick={handleExportCsv}
					>
						{t('cms.exportCsv')}
					</button>
					<button
						type="button"
						className="btn btn--outline btn--small"
						onClick={handleExportJson}
					>
						{t('cms.exportJson')}
					</button>
					<button
						type="button"
						className="btn btn--outline btn--small"
						onClick={() => importInputRef.current?.click()}
					>
						{t('cms.importJson')}
					</button>
					<input
						ref={importInputRef}
						type="file"
						accept="application/json"
						className="sr-only"
						onChange={handleImportJson}
					/>
				</div>
			</div>

			<div className={styles.tableWrap}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>{t('cms.colProduct')}</th>
							<th>{t('cms.colCategory')}</th>
							<th>{t('cms.colPrice')}</th>
							<th>{t('cms.colOldPrice')}</th>
							<th>{t('cms.colStatus')}</th>
							<th>{t('cms.colFeatured')}</th>
							<th>{t('cms.colActions')}</th>
						</tr>
					</thead>
					<tbody>
						{filteredRows.map((item) => (
							<tr key={item.id}>
								<td>
									<div className={styles.productCell}>
										<img
											src={
												item.images[0] || '/images/products/yaroslava.webp'
											}
											alt={pickText(item.name, locale)}
											className={styles.thumb}
										/>
										<div>
											<div className={styles.productName}>
												{pickText(item.name, locale)}
											</div>
											<div className={styles.productMeta}>
												{item.sku} · {item.brand}
											</div>
										</div>
									</div>
								</td>
								<td className={styles.catCell}>
									{t(`categories.${item.category}`)}
								</td>
								<td>
									<input
										type="number"
										min={1}
										step={1}
										className={`${styles.inlineNum} tabular`}
										value={item.priceByn}
										aria-label={`${pickText(item.name, locale)} ${t('cms.colPrice')}`}
										onChange={(e) => {
											const val = Number(e.target.value);
											if (Number.isFinite(val) && val >= 0)
												updateRow(item.id, {priceByn: val});
										}}
									/>
								</td>
								<td>
									<input
										type="number"
										min={0}
										step={1}
										className={`${styles.inlineNum} tabular`}
										placeholder="—"
										value={item.oldPriceByn ?? ''}
										aria-label={`${pickText(item.name, locale)} ${t('cms.colOldPrice')}`}
										onChange={(e) => {
											const raw = e.target.value.trim();
											const val = raw ? Number(raw) : undefined;
											updateRow(item.id, {
												oldPriceByn: val && val > 0 ? val : undefined,
											});
										}}
									/>
								</td>
								<td>
									<select
										className={styles.inlineSelect}
										value={item.availability}
										aria-label={`${pickText(item.name, locale)} ${t('cms.colStatus')}`}
										onChange={(e) =>
											updateRow(item.id, {
												availability: e.target.value as ProductAvailability,
											})
										}
									>
										<option value="in_stock">{t('common.inStock')}</option>
										<option value="made_to_order">
											{t('common.madeToOrder')}
										</option>
										<option value="out_of_stock">
											{t('common.outOfStock')}
										</option>
									</select>
								</td>
								<td className={styles.centerCell}>
									<input
										type="checkbox"
										checked={Boolean(item.featured)}
										aria-label={`${pickText(item.name, locale)} ${t('cms.colFeatured')}`}
										onChange={(e) =>
											updateRow(item.id, {featured: e.target.checked})
										}
									/>
								</td>
								<td>
									<div className={styles.rowActions}>
										<button
											type="button"
											className={styles.actionLink}
											onClick={() => handleOpenEdit(item)}
										>
											{t('cms.edit')}
										</button>
										<button
											type="button"
											className={styles.actionLink}
											onClick={() => handleDuplicate(item)}
										>
											{t('cms.duplicate')}
										</button>
										<button
											type="button"
											className={`${styles.actionLink} ${styles.actionDanger}`}
											onClick={() => handleDelete(item)}
										>
											{t('cms.delete')}
										</button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Product Editor Drawer */}
			{editingProduct && (
				<div className={styles.modalBackdrop} role="dialog" aria-modal="true">
					<div className={styles.modalPanel}>
						<div className={styles.modalHeader}>
							<h2>{isNewProduct ? t('cms.editorNew') : t('cms.editorEdit')}</h2>
							<button
								type="button"
								className={styles.iconClose}
								aria-label={t('cms.close')}
								onClick={() => setEditingProduct(null)}
							>
								<CloseIcon size={18} />
							</button>
						</div>

						<form onSubmit={handleApplyEditor} className={styles.editorForm}>
							{/* Photos manager */}
							<section className={styles.editorSection}>
								<h3 className="eyebrow">{t('cms.photosHeading')}</h3>
								<div className={styles.photoGrid}>
									{editingProduct.images.map((src, idx) => (
										<div key={`${src}-${idx}`} className={styles.photoCard}>
											<img src={src} alt="" className={styles.photoPreview} />
											<div className={styles.photoActions}>
												{idx > 0 && (
													<button
														type="button"
														onClick={() => {
															const next = [
																src,
																...editingProduct.images.filter(
																	(_, i) => i !== idx,
																),
															];
															setEditingProduct({
																...editingProduct,
																images: next,
															});
														}}
													>
														{t('cms.setCover')}
													</button>
												)}
												<button
													type="button"
													onClick={() =>
														setEditingProduct({
															...editingProduct,
															images: editingProduct.images.filter(
																(_, i) => i !== idx,
															),
														})
													}
												>
													{t('cms.removePhoto')}
												</button>
											</div>
										</div>
									))}
								</div>

								<div className={styles.uploadRow}>
									<label className="btn btn--outline btn--small">
										{uploading ? t('cms.uploading') : t('cms.uploadPhoto')}
										<input
											type="file"
											accept="image/jpeg,image/png,image/webp,image/avif"
											multiple
											className="sr-only"
											disabled={uploading}
											onChange={(e) => void handleUploadFiles(e.target.files)}
										/>
									</label>
									<div className={styles.urlAdd}>
										<input
											type="text"
											className="field"
											placeholder={t('cms.addPhotoUrl')}
											value={photoUrlInput}
											onChange={(e) => setPhotoUrlInput(e.target.value)}
										/>
										<button
											type="button"
											className="btn btn--outline btn--small"
											onClick={handleAddPhotoUrl}
										>
											{t('cms.addUrlBtn')}
										</button>
									</div>
								</div>
							</section>

							{/* Core metadata & trilingual names */}
							<section className={styles.editorGrid}>
								<div className={styles.span2}>
									<label className="field-label">{t('cms.fieldNameRu')}</label>
									<input
										type="text"
										className="field"
										required
										value={editingProduct.name.ru}
										onChange={(e) => {
											const val = e.target.value;
											setEditingProduct({
												...editingProduct,
												name: {...editingProduct.name, ru: val},
												slug: isNewProduct
													? slugifyProduct(val)
													: editingProduct.slug,
											});
										}}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldNameBe')}</label>
									<input
										type="text"
										className="field"
										value={editingProduct.name.be}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												name: {...editingProduct.name, be: e.target.value},
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldNameEn')}</label>
									<input
										type="text"
										className="field"
										value={editingProduct.name.en}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												name: {...editingProduct.name, en: e.target.value},
											})
										}
									/>
								</div>

								<div>
									<label className="field-label">{t('cms.fieldSku')}</label>
									<input
										type="text"
										className="field"
										required
										value={editingProduct.sku}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												sku: e.target.value,
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldSlug')}</label>
									<input
										type="text"
										className="field"
										required
										value={editingProduct.slug}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												slug: e.target.value,
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldCategory')}</label>
									<select
										className="field"
										value={editingProduct.category}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												category: e.target.value as CategoryId,
											})
										}
									>
										{CATEGORY_IDS.map((cat) => (
											<option key={cat} value={cat}>
												{t(`categories.${cat}`)}
											</option>
										))}
									</select>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldBrand')}</label>
									<input
										type="text"
										className="field"
										list="alfa-brand-list"
										value={editingProduct.brand}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												brand: e.target.value,
											})
										}
									/>
									<datalist id="alfa-brand-list">
										{brands.map((b) => (
											<option key={b} value={b} />
										))}
									</datalist>
								</div>

								<div>
									<label className="field-label">{t('cms.fieldPrice')}</label>
									<input
										type="number"
										min={1}
										className="field tabular"
										required
										value={editingProduct.priceByn}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												priceByn: Number(e.target.value) || 0,
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldOldPrice')}</label>
									<input
										type="number"
										min={0}
										className="field tabular"
										value={editingProduct.oldPriceByn ?? ''}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												oldPriceByn: e.target.value
													? Number(e.target.value)
													: undefined,
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">
										{t('cms.fieldAvailability')}
									</label>
									<select
										className="field"
										value={editingProduct.availability}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												availability: e.target.value as ProductAvailability,
											})
										}
									>
										<option value="in_stock">{t('common.inStock')}</option>
										<option value="made_to_order">
											{t('common.madeToOrder')}
										</option>
										<option value="out_of_stock">
											{t('common.outOfStock')}
										</option>
									</select>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldLeadTime')}</label>
									<input
										type="number"
										min={1}
										className="field tabular"
										value={editingProduct.leadTimeDays ?? 7}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												leadTimeDays: Number(e.target.value) || 7,
											})
										}
									/>
								</div>

								{/* Dimensions */}
								<div>
									<label className="field-label">{t('cms.fieldWidth')}</label>
									<input
										type="number"
										min={1}
										className="field tabular"
										value={editingProduct.dimensions.widthCm}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												dimensions: {
													...editingProduct.dimensions,
													widthCm: Number(e.target.value) || 1,
												},
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldDepth')}</label>
									<input
										type="number"
										min={1}
										className="field tabular"
										value={editingProduct.dimensions.depthCm}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												dimensions: {
													...editingProduct.dimensions,
													depthCm: Number(e.target.value) || 1,
												},
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldHeight')}</label>
									<input
										type="number"
										min={1}
										className="field tabular"
										value={editingProduct.dimensions.heightCm}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												dimensions: {
													...editingProduct.dimensions,
													heightCm: Number(e.target.value) || 1,
												},
											})
										}
									/>
								</div>
								<div>
									<label className="field-label">{t('cms.fieldSleeping')}</label>
									<input
										type="text"
										className="field"
										value={editingProduct.dimensions.sleepingAreaCm ?? ''}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												dimensions: {
													...editingProduct.dimensions,
													sleepingAreaCm: e.target.value || undefined,
												},
											})
										}
									/>
								</div>

								<div className={styles.span2}>
									<label className={styles.checkboxRow}>
										<input
											type="checkbox"
											checked={Boolean(editingProduct.priceFrom)}
											onChange={(e) =>
												setEditingProduct({
													...editingProduct,
													priceFrom: e.target.checked,
												})
											}
										/>
										<span>{t('cms.fieldPriceFrom')}</span>
									</label>
								</div>

								<div className={styles.span2}>
									<label className="field-label">{t('cms.fieldShortRu')}</label>
									<input
										type="text"
										className="field"
										value={editingProduct.shortDescription.ru}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												shortDescription: {
													...editingProduct.shortDescription,
													ru: e.target.value,
												},
											})
										}
									/>
								</div>

								<div className={styles.span2}>
									<label className="field-label">{t('cms.fieldDescRu')}</label>
									<textarea
										className="field"
										value={editingProduct.description.ru}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												description: {
													...editingProduct.description,
													ru: e.target.value,
												},
											})
										}
									/>
								</div>

								<div className={styles.span2}>
									<label className="field-label">
										{t('cms.fieldMaterialRu')}
									</label>
									<input
										type="text"
										className="field"
										value={editingProduct.materialSummary.ru}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												materialSummary: {
													...editingProduct.materialSummary,
													ru: e.target.value,
												},
											})
										}
									/>
								</div>

								<div className={styles.span2}>
									<label className="field-label">{t('cms.fieldCareRu')}</label>
									<input
										type="text"
										className="field"
										value={editingProduct.careNote.ru}
										onChange={(e) =>
											setEditingProduct({
												...editingProduct,
												careNote: {
													...editingProduct.careNote,
													ru: e.target.value,
												},
											})
										}
									/>
								</div>
							</section>

							<div className={styles.modalFoot}>
								<button
									type="button"
									className="btn btn--outline"
									onClick={() => setEditingProduct(null)}
								>
									{t('cms.cancel')}
								</button>
								<button
									type="submit"
									className="btn btn--primary"
									disabled={saving}
								>
									{t('cms.saveProduct')}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* Bulk Price Modal */}
			{bulkOpen && (
				<div className={styles.modalBackdrop} role="dialog" aria-modal="true">
					<div className={styles.bulkPanel}>
						<div className={styles.modalHeader}>
							<h2>{t('cms.bulkTitle')}</h2>
							<button
								type="button"
								className={styles.iconClose}
								aria-label={t('cms.close')}
								onClick={() => setBulkOpen(false)}
							>
								<CloseIcon size={18} />
							</button>
						</div>
						<p className="muted" style={{marginBottom: '1.25rem'}}>
							{t('cms.bulkSubtitle')}
						</p>

						<div className={styles.editorGrid}>
							<div>
								<label className="field-label">{t('cms.fieldCategory')}</label>
								<select
									className="field"
									value={bulk.category}
									onChange={(e) =>
										setBulk({
											...bulk,
											category: e.target.value as CategoryId | 'all',
										})
									}
								>
									<option value="all">{t('categories.all')}</option>
									{CATEGORY_IDS.map((cat) => (
										<option key={cat} value={cat}>
											{t(`categories.${cat}`)}
										</option>
									))}
								</select>
							</div>
							<div>
								<label className="field-label">{t('cms.fieldBrand')}</label>
								<select
									className="field"
									value={bulk.brand}
									onChange={(e) => setBulk({...bulk, brand: e.target.value})}
								>
									<option value="all">{t('catalog.allBrands')}</option>
									{brands.map((b) => (
										<option key={b} value={b}>
											{b}
										</option>
									))}
								</select>
							</div>
							<div>
								<label className="field-label">{t('cms.bulkPercent')}</label>
								<input
									type="number"
									step={0.5}
									className="field tabular"
									value={bulk.percent}
									onChange={(e) =>
										setBulk({...bulk, percent: Number(e.target.value) || 0})
									}
								/>
							</div>
							<div>
								<label className="field-label">{t('cms.bulkRound')}</label>
								<select
									className="field"
									value={bulk.roundTo}
									onChange={(e) =>
										setBulk({
											...bulk,
											roundTo: Number(e.target.value) as 1 | 5 | 10,
										})
									}
								>
									<option value={1}>1 BYN</option>
									<option value={5}>5 BYN</option>
									<option value={10}>10 BYN</option>
								</select>
							</div>
						</div>

						<div className={styles.modalFoot} style={{marginTop: '1.5rem'}}>
							<span className="muted tabular">
								{t('catalog.itemsCount', {count: bulkMatchCount})}
							</span>
							<div style={{display: 'flex', gap: '0.75rem'}}>
								<button
									type="button"
									className="btn btn--outline"
									onClick={() => setBulkOpen(false)}
								>
									{t('cms.cancel')}
								</button>
								<button
									type="button"
									className="btn btn--primary"
									disabled={bulkMatchCount === 0}
									onClick={handleApplyBulk}
								>
									{t('cms.bulkApply')}
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
