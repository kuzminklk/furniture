import {NextRequest, NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';

type OrderPayload = {
	customer?: {
		name?: string;
		phone?: string;
		email?: string;
		city?: string;
		address?: string;
		comment?: string;
	};
	deliveryMethod?: 'pickup' | 'volkovysk' | 'region';
	paymentMethod?: 'showroom' | 'halva' | 'karta_pokupok' | 'invoice';
	items?: Array<{
		sku: string;
		name: string;
		swatch: string;
		quantity: number;
		priceByn: number;
	}>;
	subtotalByn?: number;
	deliveryFeeByn?: number;
	totalByn?: number;
	website?: string; // honeypot
};

async function notifyTelegram(text: string): Promise<boolean> {
	const token = process.env.TELEGRAM_BOT_TOKEN;
	const chatId = process.env.TELEGRAM_CHAT_ID;
	if (!token || !chatId) return false;
	const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({chat_id: chatId, text}),
	});
	return res.ok;
}

export async function POST(request: NextRequest) {
	try {
		const body = (await request.json()) as OrderPayload;
		if (body.website && body.website.trim().length > 0) {
			return NextResponse.json({ok: true, orderId: 'ALF-00000', channel: 'accepted'});
		}

		const name = body.customer?.name?.trim() ?? '';
		const phone = body.customer?.phone?.trim() ?? '';
		if (name.length < 2 || phone.length < 6) {
			return NextResponse.json({error: 'Name and phone number are required.'}, {status: 400});
		}

		const items = Array.isArray(body.items) ? body.items : [];
		if (items.length === 0) {
			return NextResponse.json(
				{error: 'Order must contain at least one item.'},
				{status: 400},
			);
		}

		const suffix = String(Date.now()).slice(-5);
		const orderId = `ALF-${suffix}`;
		const lines = [
			`Новая заявка ${orderId} — Салон-магазин «Альфа»`,
			`Клиент: ${name} (${phone})`,
			body.customer?.email ? `E-mail: ${body.customer.email}` : null,
			`Доставка: ${body.deliveryMethod ?? 'pickup'} | Оплата: ${body.paymentMethod ?? 'showroom'}`,
			body.customer?.address
				? `Адрес: ${body.customer.city ?? ''} ${body.customer.address}`
				: null,
			'---',
			...items.map(
				(i) =>
					`• ${i.name} [${i.sku}] (${i.swatch}) × ${i.quantity} — ${i.priceByn * i.quantity} BYN`,
			),
			'---',
			`Итого: ${body.totalByn ?? 0} BYN`,
			body.customer?.comment ? `Комментарий: ${body.customer.comment}` : null,
		].filter(Boolean);

		const notified = await notifyTelegram(lines.join('\n')).catch(() => false);

		return NextResponse.json({
			ok: true,
			orderId,
			notifiedTelegram: notified,
			receivedAt: new Date().toISOString(),
		});
	} catch {
		return NextResponse.json({error: 'Failed to process order request.'}, {status: 400});
	}
}
