import {NextRequest, NextResponse} from 'next/server';
import {
	CMS_SESSION_COOKIE,
	createSessionToken,
	detectCmsStorageMode,
	isCmsPasswordRequired,
	verifyCmsPassword,
	verifySessionToken,
} from '@/lib/cms-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
	const token = request.cookies.get(CMS_SESSION_COOKIE)?.value;
	return NextResponse.json({
		mode: detectCmsStorageMode(),
		passwordRequired: isCmsPasswordRequired(),
		authenticated: verifySessionToken(token),
		repo: process.env.GITHUB_REPO || undefined,
	});
}

export async function POST(request: NextRequest) {
	try {
		const body = (await request.json()) as {password?: string};
		const password = typeof body.password === 'string' ? body.password : '';
		if (!verifyCmsPassword(password)) {
			return NextResponse.json({error: 'Invalid password.'}, {status: 401});
		}

		const token = createSessionToken();
		const res = NextResponse.json({authenticated: true});
		res.cookies.set(CMS_SESSION_COOKIE, token, {
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			path: '/',
			maxAge: 60 * 60 * 12,
		});
		return res;
	} catch {
		return NextResponse.json({error: 'Invalid request body.'}, {status: 400});
	}
}

export async function DELETE() {
	const res = NextResponse.json({authenticated: false});
	res.cookies.delete(CMS_SESSION_COOKIE);
	return res;
}
