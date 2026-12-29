'use client';

import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	useSyncExternalStore,
	type ReactNode,
} from 'react';
import type {CartEntry, CatalogData, ProductItem} from '@/lib/catalog-types';

const CART_STORAGE_KEY = 'alfa-cart-v1';
const DEMO_CATALOG_KEY = 'alfa-cms-demo-catalog-v1';
const STORE_EVENT = 'alfa-store-sync';

const EMPTY_CART: CartEntry[] = [];

let cachedCartRaw: string | null = null;
let cachedCartValue: CartEntry[] = EMPTY_CART;

let cachedDemoRaw: string | null = null;
let cachedDemoValue: CatalogData | null = null;

function subscribeStorage(callback: () => void): () => void {
	if (typeof window === 'undefined') return () => {};
	const onStorage = (event: StorageEvent) => {
		if (
			event.key === CART_STORAGE_KEY ||
			event.key === DEMO_CATALOG_KEY ||
			event.key === null
		) {
			callback();
		}
	};
	window.addEventListener(STORE_EVENT, callback);
	window.addEventListener('storage', onStorage);
	return () => {
		window.removeEventListener(STORE_EVENT, callback);
		window.removeEventListener('storage', onStorage);
	};
}

function getCartSnapshot(): CartEntry[] {
	if (typeof window === 'undefined') return EMPTY_CART;
	try {
		const raw = window.localStorage.getItem(CART_STORAGE_KEY);
		if (raw === cachedCartRaw) return cachedCartValue;
		cachedCartRaw = raw;
		if (!raw) {
			cachedCartValue = EMPTY_CART;
			return EMPTY_CART;
		}
		const parsed = JSON.parse(raw) as CartEntry[];
		cachedCartValue = Array.isArray(parsed) ? parsed : EMPTY_CART;
		return cachedCartValue;
	} catch {
		return EMPTY_CART;
	}
}

function getDemoSnapshot(): CatalogData | null {
	if (typeof window === 'undefined') return null;
	try {
		const raw = window.localStorage.getItem(DEMO_CATALOG_KEY);
		if (raw === cachedDemoRaw) return cachedDemoValue;
		cachedDemoRaw = raw;
		if (!raw) {
			cachedDemoValue = null;
			return null;
		}
		const parsed = JSON.parse(raw) as CatalogData;
		cachedDemoValue = parsed && Array.isArray(parsed.products) ? parsed : null;
		return cachedDemoValue;
	} catch {
		return null;
	}
}

function writeCart(next: CartEntry[]) {
	try {
		const serialized = JSON.stringify(next);
		window.localStorage.setItem(CART_STORAGE_KEY, serialized);
		cachedCartRaw = serialized;
		cachedCartValue = next;
	} catch {
		// Ignore quota errors in restricted browsing modes.
	}
	window.dispatchEvent(new Event(STORE_EVENT));
}

function writeDemoCatalog(next: CatalogData | null) {
	try {
		if (next) {
			const serialized = JSON.stringify(next);
			window.localStorage.setItem(DEMO_CATALOG_KEY, serialized);
			cachedDemoRaw = serialized;
			cachedDemoValue = next;
		} else {
			window.localStorage.removeItem(DEMO_CATALOG_KEY);
			cachedDemoRaw = null;
			cachedDemoValue = null;
		}
	} catch {
		// Ignore storage errors.
	}
	window.dispatchEvent(new Event(STORE_EVENT));
}

type StoreContextValue = {
	catalog: CatalogData;
	products: ProductItem[];
	hasDemoOverrides: boolean;
	setLiveCatalog: (next: CatalogData, isDemoOverride: boolean) => void;
	resetDemoOverrides: () => void;
	cart: CartEntry[];
	cartCount: number;
	addToCart: (product: ProductItem, swatchId?: string, quantity?: number) => void;
	updateQuantity: (productId: string, swatchId: string, quantity: number) => void;
	removeFromCart: (productId: string, swatchId: string) => void;
	clearCart: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
	initialCatalog,
	children,
}: {
	initialCatalog: CatalogData;
	children: ReactNode;
}) {
	const [serverSaved, setServerSaved] = useState<{
		baseUpdatedAt: string;
		data: CatalogData;
	} | null>(null);

	const cart = useSyncExternalStore(subscribeStorage, getCartSnapshot, () => EMPTY_CART);
	const demoCatalog = useSyncExternalStore(subscribeStorage, getDemoSnapshot, () => null);

	const setLiveCatalog = useCallback(
		(next: CatalogData, isDemoOverride: boolean) => {
			if (isDemoOverride) {
				writeDemoCatalog(next);
			} else {
				setServerSaved({baseUpdatedAt: initialCatalog.updatedAt, data: next});
				writeDemoCatalog(null);
			}
		},
		[initialCatalog.updatedAt],
	);

	const resetDemoOverrides = useCallback(() => {
		writeDemoCatalog(null);
	}, []);

	const addToCart = useCallback((product: ProductItem, swatchId?: string, quantity = 1) => {
		const chosenSwatch = swatchId || product.swatches[0]?.id || 'default';
		const current = getCartSnapshot();
		const existingIndex = current.findIndex(
			(entry) => entry.productId === product.id && entry.swatchId === chosenSwatch,
		);
		if (existingIndex >= 0) {
			const copy = [...current];
			copy[existingIndex] = {
				...copy[existingIndex],
				quantity: copy[existingIndex].quantity + quantity,
			};
			writeCart(copy);
			return;
		}
		writeCart([
			...current,
			{productId: product.id, slug: product.slug, swatchId: chosenSwatch, quantity},
		]);
	}, []);

	const updateQuantity = useCallback((productId: string, swatchId: string, quantity: number) => {
		const current = getCartSnapshot();
		if (quantity <= 0) {
			writeCart(
				current.filter(
					(item) => !(item.productId === productId && item.swatchId === swatchId),
				),
			);
			return;
		}
		writeCart(
			current.map((item) =>
				item.productId === productId && item.swatchId === swatchId
					? {...item, quantity}
					: item,
			),
		);
	}, []);

	const removeFromCart = useCallback((productId: string, swatchId: string) => {
		const current = getCartSnapshot();
		writeCart(
			current.filter((item) => !(item.productId === productId && item.swatchId === swatchId)),
		);
	}, []);

	const clearCart = useCallback(() => {
		writeCart([]);
	}, []);

	const activeServerCatalog =
		serverSaved && serverSaved.baseUpdatedAt === initialCatalog.updatedAt
			? serverSaved.data
			: initialCatalog;
	const catalog = demoCatalog ?? activeServerCatalog;
	const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

	const value = useMemo<StoreContextValue>(
		() => ({
			catalog,
			products: catalog.products,
			hasDemoOverrides: Boolean(demoCatalog),
			setLiveCatalog,
			resetDemoOverrides,
			cart,
			cartCount,
			addToCart,
			updateQuantity,
			removeFromCart,
			clearCart,
		}),
		[
			catalog,
			demoCatalog,
			setLiveCatalog,
			resetDemoOverrides,
			cart,
			cartCount,
			addToCart,
			updateQuantity,
			removeFromCart,
			clearCart,
		],
	);

	return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
	const ctx = useContext(StoreContext);
	if (!ctx) throw new Error('useStore must be used inside StoreProvider');
	return ctx;
}
