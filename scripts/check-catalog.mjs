#!/usr/bin/env node
/**
 * Validates data/catalog.json schema, trilingual fields, pricing sanity and local asset existence.
 */
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const root = process.cwd();
const catalogPath = join(root, 'data', 'catalog.json');
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));

const VALID_CATEGORIES = new Set([
	'sofas',
	'armchairs-chairs',
	'bedrooms',
	'living-rooms',
	'kitchens',
	'wardrobes-hallways',
	'lighting-decor',
]);

const VALID_AVAILABILITY = new Set(['in_stock', 'made_to_order', 'out_of_stock']);
const LOCALES = ['ru', 'be', 'en'];

let errors = 0;
const fail = (msg) => {
	errors += 1;
	console.error(`✖ ${msg}`);
};

if (!Array.isArray(catalog.products) || catalog.products.length === 0) {
	fail('data/catalog.json must contain a non-empty products array.');
}

const slugs = new Set();
const ids = new Set();

for (const p of catalog.products ?? []) {
	if (!p.id || ids.has(p.id)) fail(`Invalid or duplicate id: ${p.id}`);
	ids.add(p.id);
	if (!p.slug || slugs.has(p.slug)) fail(`Invalid or duplicate slug: ${p.slug}`);
	slugs.add(p.slug);
	if (!VALID_CATEGORIES.has(p.category)) fail(`${p.slug}: invalid category ${p.category}`);
	if (!VALID_AVAILABILITY.has(p.availability))
		fail(`${p.slug}: invalid availability ${p.availability}`);
	if (typeof p.priceByn !== 'number' || p.priceByn <= 0)
		fail(`${p.slug}: priceByn must be positive`);
	if (!Array.isArray(p.images) || p.images.length === 0) fail(`${p.slug}: missing images`);
	for (const img of p.images ?? []) {
		if (img.startsWith('/')) {
			const disk = join(root, 'public', img.slice(1));
			if (!existsSync(disk)) fail(`${p.slug}: missing local image ${img}`);
		}
	}
	for (const field of [
		'name',
		'shortDescription',
		'description',
		'materialSummary',
		'careNote',
	]) {
		for (const loc of LOCALES) {
			if (!p[field]?.[loc]?.trim()) fail(`${p.slug}: missing ${field}.${loc}`);
		}
	}
	if (
		!p.dimensions ||
		p.dimensions.widthCm <= 0 ||
		p.dimensions.depthCm <= 0 ||
		p.dimensions.heightCm <= 0
	) {
		fail(`${p.slug}: invalid dimensions`);
	}
}

if (errors > 0) {
	console.error(`\n${errors} catalog validation error(s).`);
	process.exit(1);
}

console.log(
	`✔ data/catalog.json valid (${catalog.products.length} trilingual products, all local photos verified).`,
);
