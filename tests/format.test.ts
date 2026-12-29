import {describe, expect, it} from 'vitest';
import {
	applyBulkPriceAdjustment,
	calcInstallmentMonthly,
	calculateDeliveryFee,
	filterAndSortProducts,
	formatByn,
	localizeCollection,
	padIndex,
	slugifyProduct,
} from '@/lib/format';
import type {ProductItem} from '@/lib/catalog-types';

const sampleProducts: ProductItem[] = [
	{
		id: 'p1',
		slug: 'sofa-a',
		sku: 'ALF-001',
		category: 'sofas',
		brand: 'Sav-Line',
		name: {ru: 'Диван Эмилия', be: 'Дыван Эмілія', en: 'Emiliya Sofa'},
		shortDescription: {ru: 'Угловой', be: 'Вуглавы', en: 'Corner'},
		description: {ru: 'Описание', be: 'Апісанне', en: 'Desc'},
		priceByn: 3628,
		availability: 'in_stock',
		featured: true,
		images: ['/images/products/emiliya-2.webp'],
		dimensions: {widthCm: 295, depthCm: 175, heightCm: 92},
		materials: ['fabric', 'spring_block'],
		materialSummary: {ru: 'Велюр', be: 'Велюр', en: 'Velour'},
		careNote: {ru: 'Уход', be: 'Догляд', en: 'Care'},
		swatches: [{id: 'sand', hex: '#C8BFB0', name: {ru: 'Песок', be: 'Пясок', en: 'Sand'}}],
		updatedAt: '2026-12-30T00:00:00.000Z',
	},
	{
		id: 'p2',
		slug: 'table-b',
		sku: 'ALF-002',
		category: 'kitchens',
		brand: 'BRW / Black Red White',
		name: {ru: 'Стол Коен', be: 'Стол Коэн', en: 'Koen Table'},
		shortDescription: {ru: 'Обеденный', be: 'Абедзенны', en: 'Dining'},
		description: {ru: 'Описание', be: 'Апісанне', en: 'Desc'},
		priceByn: 620,
		availability: 'made_to_order',
		featured: false,
		images: ['/images/products/koen-table.webp'],
		dimensions: {widthCm: 160, depthCm: 90, heightCm: 76},
		materials: ['ldsp_mdf', 'wood'],
		materialSummary: {ru: 'ЛДСП', be: 'ЛДСП', en: 'Laminate'},
		careNote: {ru: 'Уход', be: 'Догляд', en: 'Care'},
		swatches: [{id: 'wenge', hex: '#3B2D24', name: {ru: 'Венге', be: 'Венге', en: 'Wenge'}}],
		updatedAt: '2026-12-29T00:00:00.000Z',
	},
];

describe('format & pricing utilities', () => {
	it('formats BYN with locale-aware thousand separators', () => {
		expect(formatByn(3628, 'ru')).toBe('3\u00A0628\u00A0BYN');
		expect(formatByn(3628, 'be')).toBe('3\u00A0628\u00A0BYN');
		expect(formatByn(3628, 'en')).toBe('3,628\u00A0BYN');
	});

	it('calculates 4-month instalment ceiling accurately', () => {
		expect(calcInstallmentMonthly(1000, 4)).toBe(250);
		expect(calcInstallmentMonthly(1001, 4)).toBe(251);
		expect(calcInstallmentMonthly(0, 4)).toBe(0);
	});

	it('computes Volkovysk & regional delivery thresholds', () => {
		expect(calculateDeliveryFee('pickup', 500)).toBe(0);
		expect(calculateDeliveryFee('volkovysk', 900)).toBe(25);
		expect(calculateDeliveryFee('volkovysk', 1500)).toBe(0);
		expect(calculateDeliveryFee('region', 1200)).toBe(75);
		expect(calculateDeliveryFee('region', 3200)).toBe(45);
	});

	it('pads indices and transliterates Cyrillic slugs', () => {
		expect(padIndex(3)).toBe('03');
		expect(slugifyProduct('Диван-кровать Ульяна 2')).toBe('divan-krovat-ulyana-2');
		expect(slugifyProduct('Ложак Ваўкавыск')).toBe('lozhak-vaukavysk');
		expect(localizeCollection('Эмилия', 'en')).toBe('Emiliya');
		expect(localizeCollection('Эмилия', 'be')).toBe('Эмілія');
	});
});

describe('catalog filtering and bulk price updates', () => {
	it('filters by category, material, price range and search text', () => {
		expect(filterAndSortProducts(sampleProducts, {category: 'kitchens'}, 'ru')).toHaveLength(1);
		expect(
			filterAndSortProducts(sampleProducts, {materials: ['spring_block']}, 'ru'),
		).toHaveLength(1);
		expect(filterAndSortProducts(sampleProducts, {maxPrice: 1000}, 'en')).toHaveLength(1);
		expect(filterAndSortProducts(sampleProducts, {query: 'коэн'}, 'be')).toHaveLength(1);
	});

	it('sorts by price ascending and descending', () => {
		const asc = filterAndSortProducts(sampleProducts, {sort: 'price_asc'}, 'ru');
		expect(asc[0].id).toBe('p2');
		const desc = filterAndSortProducts(sampleProducts, {sort: 'price_desc'}, 'ru');
		expect(desc[0].id).toBe('p1');
	});

	it('applies percentage bulk price adjustment with rounding', () => {
		const {products, updatedCount} = applyBulkPriceAdjustment(sampleProducts, {
			category: 'kitchens',
			brand: 'all',
			percent: 10,
			roundTo: 10,
		});
		expect(updatedCount).toBe(1);
		expect(products[0].priceByn).toBe(3628);
		expect(products[1].priceByn).toBe(680);
	});
});
