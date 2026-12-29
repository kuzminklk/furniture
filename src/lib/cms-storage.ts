import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import type {CatalogData, CmsStorageMode, ProductItem} from './catalog-types';
import {CATEGORY_IDS} from './catalog-types';
import {detectCmsStorageMode} from './cms-auth';

const CATALOG_REL_PATH = 'data/catalog.json';

function catalogDiskPath(): string {
	return join(process.cwd(), CATALOG_REL_PATH);
}

export function validateCatalog(data: unknown): CatalogData {
	if (!data || typeof data !== 'object') {
		throw new Error('Catalog payload must be an object.');
	}
	const raw = data as Partial<CatalogData>;
	if (!Array.isArray(raw.products)) {
		throw new Error('Catalog payload must include a products array.');
	}

	const seenIds = new Set<string>();
	const seenSlugs = new Set<string>();

	const products: ProductItem[] = raw.products.map((item, idx) => {
		if (!item || typeof item !== 'object') {
			throw new Error(`Product at index ${idx} is invalid.`);
		}
		if (!item.id || !item.slug || !item.sku) {
			throw new Error(`Product at index ${idx} requires id, slug and sku.`);
		}
		if (seenIds.has(item.id)) {
			throw new Error(`Duplicate product id: ${item.id}`);
		}
		if (seenSlugs.has(item.slug)) {
			throw new Error(`Duplicate product slug: ${item.slug}`);
		}
		seenIds.add(item.id);
		seenSlugs.add(item.slug);

		if (!CATEGORY_IDS.includes(item.category)) {
			throw new Error(`Invalid category "${item.category}" on product ${item.slug}`);
		}
		if (
			typeof item.priceByn !== 'number' ||
			!Number.isFinite(item.priceByn) ||
			item.priceByn < 0
		) {
			throw new Error(`Invalid priceByn on product ${item.slug}`);
		}
		if (!item.name?.ru?.trim()) {
			throw new Error(`Russian product name is required on ${item.slug}`);
		}
		return item;
	});

	return {
		version: typeof raw.version === 'number' ? raw.version : 1,
		updatedAt: new Date().toISOString(),
		products,
	};
}

export async function readCatalogServer(): Promise<CatalogData> {
	const raw = await readFile(catalogDiskPath(), 'utf8');
	return JSON.parse(raw) as CatalogData;
}

async function saveToGitHub(
	path: string,
	contentBase64: string,
	commitMessage: string,
): Promise<void> {
	const token = process.env.GITHUB_TOKEN;
	const repo = process.env.GITHUB_REPO;
	const branch = process.env.GITHUB_BRANCH || 'main';
	if (!token || !repo) {
		throw new Error('GitHub storage requires GITHUB_TOKEN and GITHUB_REPO.');
	}

	const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`;
	const headers = {
		Authorization: `Bearer ${token}`,
		Accept: 'application/vnd.github+json',
		'Content-Type': 'application/json',
		'X-GitHub-Api-Version': '2022-11-28',
	};

	let existingSha: string | undefined;
	const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
		headers,
		cache: 'no-store',
	});
	if (getRes.ok) {
		const meta = (await getRes.json()) as {sha?: string};
		existingSha = meta.sha;
	}

	const putRes = await fetch(apiUrl, {
		method: 'PUT',
		headers,
		body: JSON.stringify({
			message: commitMessage,
			content: contentBase64,
			branch,
			...(existingSha ? {sha: existingSha} : {}),
		}),
	});

	if (!putRes.ok) {
		const errText = await putRes.text();
		throw new Error(
			`GitHub Contents API write failed (${putRes.status}): ${errText.slice(0, 220)}`,
		);
	}
}

export async function saveCatalogServer(
	input: unknown,
	commitSummary = 'chore(cms): update furniture supply catalog',
): Promise<{mode: CmsStorageMode; persistedServer: boolean; catalog: CatalogData}> {
	const catalog = validateCatalog(input);
	const mode = detectCmsStorageMode();
	const serialized = `${JSON.stringify(catalog, null, '\t')}\n`;

	if (mode === 'github') {
		await saveToGitHub(
			CATALOG_REL_PATH,
			Buffer.from(serialized, 'utf8').toString('base64'),
			commitSummary,
		);
		return {mode, persistedServer: true, catalog};
	}

	if (mode === 'local') {
		await writeFile(catalogDiskPath(), serialized, 'utf8');
		return {mode, persistedServer: true, catalog};
	}

	return {mode: 'demo', persistedServer: false, catalog};
}

export async function saveUploadedImage(
	buffer: Buffer,
	filename: string,
	mimeType: string,
): Promise<{mode: CmsStorageMode; url: string; persistedServer: boolean}> {
	const safeName = filename
		.toLowerCase()
		.replace(/[^a-z0-9._-]+/g, '-')
		.replace(/^-+|-+$/g, '');
	const stamped = `${Date.now()}-${safeName || 'upload.webp'}`;
	const mode = detectCmsStorageMode();

	if (mode === 'github') {
		const relPath = `public/uploads/${stamped}`;
		await saveToGitHub(
			relPath,
			buffer.toString('base64'),
			`chore(cms): upload photo ${stamped}`,
		);
		const repo = process.env.GITHUB_REPO;
		const branch = process.env.GITHUB_BRANCH || 'main';
		return {
			mode,
			url: `https://raw.githubusercontent.com/${repo}/${branch}/${relPath}`,
			persistedServer: true,
		};
	}

	if (mode === 'local') {
		const uploadsDir = join(process.cwd(), 'public', 'uploads');
		await mkdir(uploadsDir, {recursive: true});
		await writeFile(join(uploadsDir, stamped), buffer);
		return {
			mode,
			url: `/uploads/${stamped}`,
			persistedServer: true,
		};
	}

	const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
	return {
		mode: 'demo',
		url: dataUrl,
		persistedServer: false,
	};
}
