import {NextRequest, NextResponse} from 'next/server';
import {revalidatePath} from 'next/cache';
import {
	CMS_SESSION_COOKIE,
	detectCmsStorageMode,
	isCmsPasswordRequired,
	verifySessionToken,
} from '@/lib/cms-auth';
import {readCatalogServer, saveCatalogServer} from '@/lib/cms-storage';
import {locales} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
	try {
		const catalog = await readCatalogServer();
		const token = request.cookies.get(CMS_SESSION_COOKIE)?.value;
		return NextResponse.json({
			catalog,
			status: {
				mode: detectCmsStorageMode(),
				passwordRequired: isCmsPasswordRequired(),
				authenticated: verifySessionToken(token),
				repo: process.env.GITHUB_REPO || undefined,
			},
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to load catalog.';
		return NextResponse.json({error: message}, {status: 500});
	}
}

export async function PUT(request: NextRequest) {
	const token = request.cookies.get(CMS_SESSION_COOKIE)?.value;
	if (!verifySessionToken(token)) {
		return NextResponse.json({error: 'Authentication required.'}, {status: 401});
	}

	try {
		const body = (await request.json()) as {catalog?: unknown; commitSummary?: string};
		const payload = body.catalog ?? body;
		const summary =
			typeof body.commitSummary === 'string' && body.commitSummary.trim()
				? body.commitSummary.trim().slice(0, 120)
				: 'chore(cms): update furniture supply catalog';

		const result = await saveCatalogServer(payload, summary);
		if (result.persistedServer) {
			for (const locale of locales) {
				revalidatePath(`/${locale}`);
				revalidatePath(`/${locale}/catalog`);
				revalidatePath(`/${locale}/interiors`);
			}
		}

		return NextResponse.json(result);
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Invalid catalog payload.';
		return NextResponse.json({error: message}, {status: 400});
	}
}
