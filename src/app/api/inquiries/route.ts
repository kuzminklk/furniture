import {NextRequest, NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';

type InquiryPayload = {
	name?: string;
	phone?: string;
	email?: string;
	topic?: string;
	message?: string;
	website?: string; // honeypot
};

export async function POST(request: NextRequest) {
	try {
		const body = (await request.json()) as InquiryPayload;
		if (body.website && body.website.trim().length > 0) {
			return NextResponse.json({ok: true, reference: 'INQ-00000'});
		}
		const name = body.name?.trim() ?? '';
		const phone = body.phone?.trim() ?? '';
		if (name.length < 2 || phone.length < 6) {
			return NextResponse.json({error: 'Name and phone number are required.'}, {status: 400});
		}

		const reference = `INQ-${String(Date.now()).slice(-5)}`;
		const token = process.env.TELEGRAM_BOT_TOKEN;
		const chatId = process.env.TELEGRAM_CHAT_ID;
		let notified = false;
		if (token && chatId) {
			const text = [
				`Запрос ${reference} — Салон-магазин «Альфа»`,
				`Тема: ${body.topic || 'Консультация'}`,
				`Имя: ${name}`,
				`Телефон: ${phone}`,
				body.email ? `E-mail: ${body.email}` : null,
				body.message ? `Сообщение: ${body.message}` : null,
			]
				.filter(Boolean)
				.join('\n');
			const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({chat_id: chatId, text}),
			}).catch(() => null);
			notified = Boolean(res?.ok);
		}

		return NextResponse.json({ok: true, reference, notifiedTelegram: notified});
	} catch {
		return NextResponse.json({error: 'Invalid inquiry payload.'}, {status: 400});
	}
}
