import type {MetadataRoute} from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Салон-магазин «Альфа» — Мебель в Волковыске',
		short_name: 'Альфа Мебель',
		description:
			'Корпусная, мягкая и кухонная мебель в Волковыске. Фирменная секция BRW, 14 фабрик-партнёров и рассрочка без переплат.',
		start_url: '/ru',
		display: 'standalone',
		background_color: '#F5F2EC',
		theme_color: '#292B25',
		icons: [
			{src: '/icon.png', sizes: '512x512', type: 'image/png'},
			{src: '/apple-icon.png', sizes: '180x180', type: 'image/png'},
		],
	};
}
