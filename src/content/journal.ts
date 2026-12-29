import type {Locale} from '@/i18n/routing';
import type {LocalizedText} from '@/lib/catalog-types';

export type JournalArticle = {
	slug: string;
	date: string;
	readingMinutes: number;
	tag: LocalizedText;
	title: LocalizedText;
	excerpt: LocalizedText;
	image: string;
	sections: Array<{
		heading: LocalizedText;
		paragraphs: Record<Locale, string[]>;
	}>;
};

export const JOURNAL_ARTICLES: JournalArticle[] = [
	{
		slug: 'installment-halva-and-karta-pokupok',
		date: '2026-04-14',
		readingMinutes: 3,
		tag: {
			ru: 'ОПЛАТА И РАССРОЧКА',
			be: 'АПЛАТА І РАСТЭРМІНОЎКА',
			en: 'PAYMENT & INSTALMENTS',
		},
		title: {
			ru: 'Рассрочка в салоне «Альфа»: Халва и Карта покупок без переплат',
			be: 'Растэрміноўка ў салоне «Альфа»: Халва і Карта пакупак без пераплат',
			en: 'Interest-free instalments at Alfa: Halva and Karta Pokupok',
		},
		excerpt: {
			ru: 'Покупайте мебель для гостиной, спальни или кухни в рассрочку до 4 месяцев прямо в нашем салоне в Волковыске.',
			be: 'Набывайце мэблю для гасцінай, спальні або кухні ў растэрміноўку да 4 месяцаў непасрэдна ў нашым салоне ў Ваўкавыску.',
			en: 'Spread the cost of living-room, bedroom or kitchen furniture over up to 4 months directly at our Volkovysk showroom.',
		},
		image: '/images/editorial/hero-showroom.webp',
		sections: [
			{
				heading: {
					ru: 'Карта Халва (МТБанк)',
					be: 'Карта Халва (МТБанк)',
					en: 'Halva Card (MTBank)',
				},
				paragraphs: {
					ru: [
						'В салоне-магазине «Альфа» принимаются карты рассрочки Халва для покупки корпусной, мягкой и кухонной мебели, матрасов и предметов интерьера.',
						'По карте Халва MIX действует рассрочка на 2 месяца, по карте Халва MAX — рассрочка на 4 месяца равными платежами без скрытых комиссий.',
					],
					be: [
						'У салоне-краме «Альфа» прымаюцца карты растэрміноўкі Халва для набыцця корпуснай, мяккай і кухоннай мэблі, матрацаў і прадметаў інтэр’еру.',
						'Па карце Халва MIX дзейнічае растэрміноўка на 2 месяцы, па карце Халва MAX — растэрміноўка на 4 месяцы роўнымі плацяжамі без схаваных камісій.',
					],
					en: [
						'Alfa Furniture Showroom accepts Halva instalment cards across cabinet, upholstered and kitchen furniture, mattresses and home lighting.',
						'Halva MIX provides a 2-month interest-free period, while Halva MAX extends the schedule to 4 equal monthly payments.',
					],
				},
			},
			{
				heading: {
					ru: 'Карта покупок (Белгазпромбанк)',
					be: 'Карта пакупак (Белгазпрамбанк)',
					en: 'Karta Pokupok (Belgazprombank)',
				},
				paragraphs: {
					ru: [
						'Мы сотрудничаем с программой «Карта покупок» Белгазпромбанка с 2016 года. По карте предоставляется рассрочка на 4 месяца без переплат.',
						'Уточнить расчёт ежемесячного платежа на выбранный диван, модульную коллекцию BRW или кухню под заказ можно в салоне по адресу ул. Советская, 6 или по телефонам +375 (1512) 5-10-47 и +375 (1512) 9-70-16.',
					],
					be: [
						'Мы супрацоўнічаем з праграмай «Карта пакупак» Белгазпрамбанка з 2016 года. Па карце прадастаўляецца растэрміноўка на 4 месяцы без пераплат.',
						'Удакладніць разлік штомесячнага плацяжу на абраны дыван, модульную калекцыю BRW або кухню пад замову можна ў салоне на вул. Савецкай, 6 або па тэлефонах +375 (1512) 5-10-47 і +375 (1512) 9-70-16.',
					],
					en: [
						'We have partnered with Belgazprombank’s Karta Pokupok programme since 2016, offering 4 months of interest-free instalments.',
						'Our consultants at Sovetskaya St. 6 in Volkovysk can calculate exact monthly instalments for any sofa, BRW modular suite or bespoke kitchen project.',
					],
				},
			},
		],
	},
	{
		slug: 'care-for-albico-gloss-panels',
		date: '2026-03-18',
		readingMinutes: 4,
		tag: {
			ru: 'УХОД ЗА МЕБЕЛЬЮ',
			be: 'ДОГЛЯД ЗА МЭБЛЯЙ',
			en: 'MATERIAL CARE',
		},
		title: {
			ru: 'Основные правила ухода за глянцевыми панелями AlbiCo',
			be: 'Асноўныя правілы догляду за глянцавымі панэлямі AlbiCo',
			en: 'Care guide for high-gloss AlbiCo furniture panels',
		},
		excerpt: {
			ru: 'Как сохранить зеркальный блеск UV-лака на фасадах и декоративных панелях AlbiCo на долгие годы.',
			be: 'Як захаваць люстраны бляск UV-лаку на фасадах і дэкаратыўных панэлях AlbiCo на доўгія гады.',
			en: 'How to preserve the mirror depth of UV-lacquered AlbiCo facades and decorative wall panels for years.',
		},
		image: '/images/editorial/materials-craft.webp',
		sections: [
			{
				heading: {
					ru: 'Первые четыре недели после установки',
					be: 'Першыя чатыры тыдні пасля ўстаноўкі',
					en: 'The first four weeks after installation',
				},
				paragraphs: {
					ru: [
						'Защитную плёнку с панелей AlbiCo снимают только после завершения монтажа мебельных деталей. В течение первых четырёх недель после снятия плёнки не рекомендуется проводить активную чистку — за это время UV-лак окончательно набирает поверхностную твёрдость.',
						'Высокоглянцевым панелям противопоказаны избыточная влага, жёсткие щётки, абразивные порошки и агрессивные растворители (ацетон, бензин, эфир).',
					],
					be: [
						'Ахоўную плёнку з панэляў AlbiCo здымаюць толькі пасля завяршэння мантажу мэблевых дэталяў. На працягу першых чатырох тыдняў пасля зняцця плёнкі не рэкамендуецца праводзіць актыўную чыстку — за гэты час UV-лак канчаткова набірае паверхневую цвёрдасць.',
						'Высокаглянцавым панэлям супрацьпаказаны празмерная вільгаць, жорсткія шчоткі, абразіўныя парашкі і агрэсіўныя растваральнікі (ацэтон, бензін, эфір).',
					],
					en: [
						'Remove the protective film from AlbiCo panels only after final assembly. Avoid active cleaning during the first four weeks while the UV-lacquered surface completes its final curing.',
						'Protect high-gloss surfaces from standing moisture, stiff brushes, abrasive powders and strong solvents such as acetone or spirits.',
					],
				},
			},
			{
				heading: {
					ru: 'Рекомендуемые средства ухода',
					be: 'Рэкамендаваныя сродкі догляду',
					en: 'Recommended cleaning products',
				},
				paragraphs: {
					ru: [
						'Для повседневного ухода используйте мягкую салфетку из микрофибры, тёплый мыльный раствор или деликатные спреи для глянцевой мебели и стёкол без спирта и абразивов.',
						'Полироли с воском создают невидимый защитный слой и подчёркивают глубину глянца, а составы с антистатиком снижают оседание пыли после сухой уборки.',
					],
					be: [
						'Для штодзённага догляду выкарыстоўвайце мяккую сурвэтку з мікрафібры, цёплы мыльны раствор або далікатныя спрэі для глянцавай мэблі і шкла без спірту і абразіваў.',
						'Паліролі з воскам ствараюць нябачны ахоўны слой і падкрэсліваюць глыбіню глянцу, а сродкі з антыстатыкам змяншаюць асяданне пылу пасля сухой прыборкі.',
					],
					en: [
						'For routine upkeep, use a soft microfibre cloth with warm mild soapy water or alcohol-free gloss and glass sprays.',
						'Wax-based polishes add an invisible protective layer, while anti-static sprays minimise dust build-up after dry wiping.',
					],
				},
			},
		],
	},
	{
		slug: 'care-for-mdf-film-facades',
		date: '2026-02-24',
		readingMinutes: 4,
		tag: {
			ru: 'КУХНИ И МАТЕРИАЛЫ',
			be: 'КУХНІ І МАТЭРЫЯЛЫ',
			en: 'KITCHENS & MATERIALS',
		},
		title: {
			ru: 'Особенности ухода за фасадами из плёночного МДФ',
			be: 'Асаблівасці догляду за фасадамі з плёнкавага МДФ',
			en: 'Caring for PVC-wrapped MDF kitchen facades',
		},
		excerpt: {
			ru: 'Температурный режим у духовки, правильное снятие транспортной плёнки и безопасная бытовая химия.',
			be: 'Тэмпературны рэжым каля духоўкі, правільнае зняцце транспартнай плёнкі і бяспечная бытавая хімія.',
			en: 'Heat clearances near ovens, timely film removal and safe everyday cleaning habits.',
		},
		image: '/images/editorial/kitchen-editorial.webp',
		sections: [
			{
				heading: {
					ru: 'Защита от перегрева и пара',
					be: 'Абарона ад перагрэву і пары',
					en: 'Protecting against heat and steam',
				},
				paragraphs: {
					ru: [
						'Фасады из плёночного МДФ устойчивы к бытовой влаге, но их нельзя подвергать нагреву выше +70 °C — это касается открытой дверцы горячей духовки, близко стоящих обогревателей и непрерывной струи горячего пара.',
						'Используйте вытяжку при готовке и не оставляйте дверцу духового шкафа приоткрытой рядом с соседними шкафчиками; также избегайте охлаждения фасадов ниже −15 °C.',
					],
					be: [
						'Фасады з плёнкавага МДФ устойлівыя да бытавой вільгаці, але іх нельга падвяргаць нагрэву вышэй за +70 °C — гэта тычыцца адчыненых дзверцаў гарачай духоўкі, блізка пастаўленых абагравальнікаў і бесперапыннага струменя гарачай пары.',
						'Выкарыстоўвайце выцяжку пры гатаванні і не пакідайце дзверцы духавой шафы прыадчыненымі побач з суседнімі шафкамі; таксама пазбягайце ахалоджвання фасадаў ніжэй за −15 °C.',
					],
					en: [
						'PVC-wrapped MDF facades resist everyday kitchen humidity, but must not be exposed to temperatures above +70 °C from open ovens, heaters or concentrated steam.',
						'Run the cooker hood while cooking, close the oven door promptly and avoid exposing wrapped facades to temperatures below −15 °C.',
					],
				},
			},
			{
				heading: {
					ru: 'Ежедневная чистка без царапин',
					be: 'Штодзённая чыстка без драпін',
					en: 'Scratch-free daily cleaning',
				},
				paragraphs: {
					ru: [
						'Удаляйте пыль сухой мягкой тканью (фланель, микрофибра), а загрязнения — слабым мыльным раствором сразу после появления. Не применяйте порошки с абразивами, кислоты, спирт и ацетон.',
						'Транспортную защитную плёнку с глянцевых фасадов снимают сразу после сборки мебели: если оставить её надолго, под плёнкой возникает парниковый эффект, ослабляющий клеевой слой.',
					],
					be: [
						'Выдаляйце пыл сухой мяккай тканінай (фланель, мікрафібра), а забруджванні — слабым мыльным растворам адразу пасля з’яўлення. Не ўжывайце парашкі з абразівамі, кіслоты, спірт і ацэтон.',
						'Транспартную ахоўную плёнку з глянцавых фасадаў здымаюць адразу пасля зборкі мэблі: калі пакінуць яе надоўга, пад плёнкай узнікае парніковы эфект, які аслабляе клеевы слой.',
					],
					en: [
						'Dust with soft flannel or microfibre and wipe spills promptly with a mild soapy solution. Never use abrasive powders, acids, spirits or acetone.',
						'Always remove protective transport film right after installation so trapped moisture cannot weaken the adhesive bond.',
					],
				},
			},
		],
	},
	{
		slug: 'care-for-plastic-kitchen-facades',
		date: '2026-01-29',
		readingMinutes: 3,
		tag: {
			ru: 'КУХНИ И МАТЕРИАЛЫ',
			be: 'КУХНІ І МАТЭРЫЯЛЫ',
			en: 'KITCHENS & MATERIALS',
		},
		title: {
			ru: 'Уход за кухонными фасадами из HPL-пластика',
			be: 'Догляд за кухоннымі фасадамі з HPL-пластыку',
			en: 'Maintaining HPL plastic kitchen facades',
		},
		excerpt: {
			ru: 'Почему пластиковые фасады считаются одними из самых долговечных для семейной кухни и чем их лучше чистить.',
			be: 'Чаму пластыкавыя фасады лічацца аднымі з самых даўгавечных для сямейнай кухні і чым іх лепш чысціць.',
			en: 'Why HPL facades are among the most durable choices for active kitchens and which tools keep them spotless.',
		},
		image: '/images/products/mila-kompo.webp',
		sections: [
			{
				heading: {
					ru: 'Износостойкость и простота уборки',
					be: 'Зносаўстойлівасць і прастата прыборкі',
					en: 'Wear resistance and effortless upkeep',
				},
				paragraphs: {
					ru: [
						'Фасады из современного мебельного пластика не впитывают запахи и бытовые красители, устойчивы к случайным царапинам и долго сохраняют первоначальный оттенок.',
						'Их можно спокойно мыть обычными неагрессивными жидкими средствами — главное, чтобы в составе не было хлора и абразивных частиц.',
					],
					be: [
						'Фасады з сучаснага мэблевага пластыку не ўбіраюць пахі і бытавыя фарбавальнікі, устойлівыя да выпадковых драпін і доўга захоўваюць першапачатковы адценне.',
						'Іх можна спакойна мыць звычайнымі неагрэсіўнымі вадкімі сродкамі — галоўнае, каб у складзе не было хлору і абразіўных часціц.',
					],
					en: [
						'Modern furniture-grade HPL facades resist stains, moisture absorption and minor scratches, preserving their colour over years of daily cooking.',
						'Clean them with standard non-abrasive, chlorine-free liquid detergents.',
					],
				},
			},
			{
				heading: {
					ru: 'Чего избегать',
					be: 'Чаго пазбягаць',
					en: 'What to avoid',
				},
				paragraphs: {
					ru: [
						'Не используйте металлические мочалки, жёсткие щётки и скребки с твёрдым полимерным ворсом. Для финального ухода и лёгкого матового или глянцевого блеска подойдут специальные полироли для пластика.',
					],
					be: [
						'Не выкарыстоўвайце металічныя мачалкі, жорсткія шчоткі і скрабкі з цвёрдым палімерным ворсам. Для фінальнага догляду і лёгкага матавага або глянцавага бляску падыдуць спецыяльныя паліролі для пластыку.',
					],
					en: [
						'Avoid metal scourers, stiff brushes and scrapers. Dedicated plastic-safe polishes keep matte and gloss surfaces clean without micro-scratches.',
					],
				},
			},
		],
	},
];

export function getJournalBySlug(slug: string): JournalArticle | undefined {
	return JOURNAL_ARTICLES.find((a) => a.slug === slug);
}
