import type {Locale} from '@/i18n/routing';
import type {
	BulkPriceAdjustment,
	CategoryId,
	LocalizedText,
	MaterialTag,
	ProductAvailability,
	ProductItem,
} from './catalog-types';

export function formatByn(amount: number, locale: Locale): string {
	const rounded = Math.round(amount);
	const sep = locale === 'en' ? ',' : '\u00A0';
	const formatted = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
	return `${formatted}\u00A0BYN`;
}

export function padIndex(index: number): string {
	return String(index).padStart(2, '0');
}

export function calcInstallmentMonthly(priceByn: number, months = 4): number {
	if (priceByn <= 0 || months <= 0) return 0;
	return Math.ceil(priceByn / months);
}

export function pickText(text: LocalizedText, locale: Locale): string {
	const candidate = text[locale]?.trim();
	if (candidate) return candidate;
	return text.ru?.trim() || text.en?.trim() || text.be?.trim() || '';
}

export type CatalogFilterInput = {
	category?: CategoryId | 'all';
	query?: string;
	materials?: MaterialTag[];
	availability?: ProductAvailability | 'all';
	brand?: string | 'all';
	minPrice?: number | null;
	maxPrice?: number | null;
	swatchId?: string | 'all';
	sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest';
};

export function filterAndSortProducts(
	products: ProductItem[],
	filter: CatalogFilterInput,
	locale: Locale,
): ProductItem[] {
	const q = (filter.query ?? '').trim().toLowerCase();

	const filtered = products.filter((item) => {
		if (filter.category && filter.category !== 'all' && item.category !== filter.category) {
			return false;
		}
		if (filter.brand && filter.brand !== 'all' && item.brand !== filter.brand) {
			return false;
		}
		if (
			filter.availability &&
			filter.availability !== 'all' &&
			item.availability !== filter.availability
		) {
			return false;
		}
		if (filter.materials && filter.materials.length > 0) {
			const hasAny = filter.materials.some((mat) => item.materials.includes(mat));
			if (!hasAny) return false;
		}
		if (filter.swatchId && filter.swatchId !== 'all') {
			const hasSwatch = item.swatches.some((sw) => sw.id === filter.swatchId);
			if (!hasSwatch) return false;
		}
		if (typeof filter.minPrice === 'number' && !Number.isNaN(filter.minPrice)) {
			if (item.priceByn < filter.minPrice) return false;
		}
		if (typeof filter.maxPrice === 'number' && !Number.isNaN(filter.maxPrice)) {
			if (item.priceByn > filter.maxPrice) return false;
		}
		if (q) {
			const haystack = [
				item.sku,
				item.brand,
				item.collection ?? '',
				item.name.ru,
				item.name.be,
				item.name.en,
				pickText(item.shortDescription, locale),
				pickText(item.materialSummary, locale),
			]
				.join(' ')
				.toLowerCase();
			if (!haystack.includes(q)) return false;
		}
		return true;
	});

	const sorted = [...filtered];
	switch (filter.sort) {
		case 'price_asc':
			sorted.sort((a, b) => a.priceByn - b.priceByn);
			break;
		case 'price_desc':
			sorted.sort((a, b) => b.priceByn - a.priceByn);
			break;
		case 'newest':
			sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
			break;
		case 'featured':
		default:
			sorted.sort((a, b) => {
				const fa = a.featured ? 1 : 0;
				const fb = b.featured ? 1 : 0;
				if (fa !== fb) return fb - fa;
				return a.sku.localeCompare(b.sku);
			});
			break;
	}

	return sorted;
}

export function applyBulkPriceAdjustment(
	products: ProductItem[],
	adjustment: BulkPriceAdjustment,
): {products: ProductItem[]; updatedCount: number} {
	const factor = 1 + adjustment.percent / 100;
	const roundTo = adjustment.roundTo || 1;
	const now = new Date().toISOString();
	let updatedCount = 0;

	const next = products.map((item) => {
		const categoryMatch =
			adjustment.category === 'all' || item.category === adjustment.category;
		const brandMatch = adjustment.brand === 'all' || item.brand === adjustment.brand;
		if (!categoryMatch || !brandMatch) return item;

		const rawPrice = Math.max(1, item.priceByn * factor);
		const nextPrice = Math.max(roundTo, Math.round(rawPrice / roundTo) * roundTo);
		const nextOldPrice =
			typeof item.oldPriceByn === 'number'
				? Math.max(nextPrice, Math.round((item.oldPriceByn * factor) / roundTo) * roundTo)
				: undefined;

		updatedCount += 1;
		return {
			...item,
			priceByn: nextPrice,
			...(nextOldPrice ? {oldPriceByn: nextOldPrice} : {}),
			updatedAt: now,
		};
	});

	return {products: next, updatedCount};
}

export function slugifyProduct(input: string): string {
	const map: Record<string, string> = {
		а: 'a',
		б: 'b',
		в: 'v',
		г: 'g',
		д: 'd',
		е: 'e',
		ё: 'e',
		ж: 'zh',
		з: 'z',
		и: 'i',
		і: 'i',
		й: 'y',
		к: 'k',
		л: 'l',
		м: 'm',
		н: 'n',
		о: 'o',
		п: 'p',
		р: 'r',
		с: 's',
		т: 't',
		у: 'u',
		ў: 'u',
		ф: 'f',
		х: 'h',
		ц: 'ts',
		ч: 'ch',
		ш: 'sh',
		щ: 'sch',
		ъ: '',
		ы: 'y',
		ь: '',
		э: 'e',
		ю: 'yu',
		я: 'ya',
	};
	return input
		.toLowerCase()
		.split('')
		.map((ch) => map[ch] ?? ch)
		.join('')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 64);
}

export function calculateDeliveryFee(
	method: 'pickup' | 'volkovysk' | 'region',
	subtotalByn: number,
): number {
	if (method === 'pickup') return 0;
	if (method === 'volkovysk') return subtotalByn >= 1500 ? 0 : 25;
	return subtotalByn >= 3000 ? 45 : 75;
}

const COLLECTION_NAMES: Record<string, LocalizedText> = {
	Эмилия: {ru: 'Эмилия', be: 'Эмілія', en: 'Emiliya'},
	Классика: {ru: 'Классика', be: 'Класіка', en: 'Classic'},
	'Лофт-2': {ru: 'Лофт-2', be: 'Лофт-2', en: 'Loft-2'},
	Вирджиния: {ru: 'Вирджиния', be: 'Вірджынія', en: 'Virginia'},
	Мила: {ru: 'Мила', be: 'Міла', en: 'Mila'},
};

export function localizeCollection(collection: string, locale: Locale): string {
	const mapped = COLLECTION_NAMES[collection];
	if (mapped) return mapped[locale];
	return collection;
}
