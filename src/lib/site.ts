import type {Locale} from '@/i18n/routing';

function resolveSiteUrl(): string {
	const raw =
		process.env.NEXT_PUBLIC_SITE_URL ??
		(process.env.VERCEL_PROJECT_PRODUCTION_URL
			? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
			: 'https://furniture-alfa.vercel.app');
	return raw.replace(/\/$/, '');
}

export const site = {
	url: resolveSiteUrl(),
	legacyUrl: 'https://mebel-alfa.by',
	email: 'merkurvolk@bk.ru',
	phones: [
		{display: '+375 (1512) 5-10-47', raw: '80151251047', href: 'tel:+375151251047'},
		{display: '+375 (1512) 9-70-16', raw: '80151297016', href: 'tel:+375151297016'},
	],
	unp: '500042786',
	coordinates: {lat: 53.1561, lng: 24.4514},
	socials: {
		instagram: 'https://www.instagram.com/magazinalfa/',
		instagramHandle: '@magazinalfa',
		odnoklassniki: 'https://ok.ru/profile/584481437962',
	},
	studio: {
		name: 'Digital Belarus',
		url: 'https://digital-belarus.vercel.app/en',
		founderUrl: 'https://kuzminklk.vercel.app/about',
		repoUrl: 'https://github.com/kuzminklk/furniture',
	},
} as const;

export const mainNav = [
	{key: 'catalog', href: '/catalog'},
	{key: 'interiors', href: '/interiors'},
	{key: 'about', href: '/about'},
	{key: 'journal', href: '/journal'},
	{key: 'contacts', href: '/contacts'},
] as const;

export const partnerBrands = [
	{id: 'brw', name: 'BRW / Black Red White', note: 'official', url: 'https://brw-shop.by/'},
	{id: 'sav-line', name: 'Sav-Line', note: 'soft', url: 'https://sav-line.by/'},
	{id: 'eos', name: 'ЭОС / EOS', note: 'mattresses', url: 'https://eos.by/'},
	{id: 'interline', name: 'Interline', note: 'kitchens', url: 'https://interline.by/'},
	{id: 'maxilight', name: 'Maxilight / Svet-Opt', note: 'lighting', url: 'https://svet-opt.by/'},
	{id: 'dekart', name: 'Dekart', note: 'decor', url: 'https://www.dekart.by/'},
	{id: 'albico', name: 'AlbiCo', note: 'facades', url: 'http://albico-group.by/'},
	{id: 'kompas', name: 'Kompas', note: 'modular', url: 'http://kompas-mebel.by/'},
	{id: 'm-style', name: 'M-Style', note: 'cabinet', url: 'https://m-style.by/'},
	{id: 'artemmebel', name: 'Artemmebel', note: 'cabinet', url: 'https://artemmebel.com/'},
	{id: 'vmk', name: 'VMK / Gerbor', note: 'modular', url: 'https://mebel-gerbor.by/'},
	{id: 'aks', name: 'AKS', note: 'seating', url: 'https://aks.by/'},
	{id: 'mebelklass', name: 'Mebelklass', note: 'tables', url: 'http://mebelklass.com/'},
	{id: 'bft', name: 'BFT', note: 'furniture', url: 'https://bft.by/'},
] as const;

export const siteBrandName: Record<Locale, string> = {
	ru: 'Салон-магазин «Альфа»',
	be: 'Салон-крама «Альфа»',
	en: 'Alfa Furniture Showroom',
};
