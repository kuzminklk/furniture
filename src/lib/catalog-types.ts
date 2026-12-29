import type {Locale} from '@/i18n/routing';

export type LocalizedText = Record<Locale, string>;

export const CATEGORY_IDS = [
	'sofas',
	'armchairs-chairs',
	'bedrooms',
	'living-rooms',
	'kitchens',
	'wardrobes-hallways',
	'lighting-decor',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type ProductAvailability = 'in_stock' | 'made_to_order' | 'out_of_stock';

export type MaterialTag =
	'fabric' | 'wood' | 'ldsp_mdf' | 'spring_block' | 'eco_leather' | 'metal_glass';

export type ColorSwatch = {
	id: string;
	hex: string;
	name: LocalizedText;
};

export type ProductDimensions = {
	widthCm: number;
	depthCm: number;
	heightCm: number;
	sleepingAreaCm?: string;
	weightKg?: number;
};

export type ProductItem = {
	id: string;
	slug: string;
	sku: string;
	category: CategoryId;
	brand: string;
	collection?: string;
	name: LocalizedText;
	shortDescription: LocalizedText;
	description: LocalizedText;
	priceByn: number;
	oldPriceByn?: number;
	priceFrom?: boolean;
	availability: ProductAvailability;
	leadTimeDays?: number;
	featured?: boolean;
	heroQuickPick?: boolean;
	gridSpan?: 1 | 2;
	images: string[];
	dimensions: ProductDimensions;
	materials: MaterialTag[];
	materialSummary: LocalizedText;
	careNote: LocalizedText;
	mechanism?: LocalizedText;
	storageBox?: boolean;
	swatches: ColorSwatch[];
	updatedAt: string;
};

export type CatalogData = {
	version: number;
	updatedAt: string;
	products: ProductItem[];
};

export type CmsStorageMode = 'github' | 'local' | 'demo';

export type CmsStatus = {
	mode: CmsStorageMode;
	passwordRequired: boolean;
	authenticated: boolean;
	repo?: string;
};

export type BulkPriceAdjustment = {
	category: CategoryId | 'all';
	brand: string | 'all';
	percent: number;
	roundTo: 1 | 5 | 10;
};

export type CartEntry = {
	productId: string;
	slug: string;
	swatchId: string;
	quantity: number;
};
