import {readCatalogServer} from './cms-storage';
import type {CatalogData, CategoryId, ProductItem} from './catalog-types';

export async function getCatalog(): Promise<CatalogData> {
	return readCatalogServer();
}

export async function getProductBySlug(slug: string): Promise<ProductItem | undefined> {
	const catalog = await readCatalogServer();
	return catalog.products.find((item) => item.slug === slug);
}

export async function getProductsByCategory(category: CategoryId): Promise<ProductItem[]> {
	const catalog = await readCatalogServer();
	return catalog.products.filter((item) => item.category === category);
}
