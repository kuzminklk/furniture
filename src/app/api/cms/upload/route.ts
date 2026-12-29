import {NextRequest, NextResponse} from 'next/server';
import {CMS_SESSION_COOKIE, verifySessionToken} from '@/lib/cms-auth';
import {saveUploadedImage} from '@/lib/cms-storage';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export async function POST(request: NextRequest) {
	const token = request.cookies.get(CMS_SESSION_COOKIE)?.value;
	if (!verifySessionToken(token)) {
		return NextResponse.json({error: 'Authentication required.'}, {status: 401});
	}

	try {
		const formData = await request.formData();
		const file = formData.get('file');
		if (!(file instanceof File)) {
			return NextResponse.json({error: 'No image file provided.'}, {status: 400});
		}
		if (!ALLOWED_TYPES.has(file.type)) {
			return NextResponse.json(
				{error: 'Unsupported image format. Use WebP, JPEG, PNG or AVIF.'},
				{status: 400},
			);
		}
		if (file.size > MAX_BYTES) {
			return NextResponse.json({error: 'Image exceeds the 4 MB limit.'}, {status: 400});
		}

		const buffer = Buffer.from(await file.arrayBuffer());
		const saved = await saveUploadedImage(buffer, file.name, file.type);
		return NextResponse.json(saved);
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Upload failed.';
		return NextResponse.json({error: message}, {status: 500});
	}
}
