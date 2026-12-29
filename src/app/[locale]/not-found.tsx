import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';

export default async function NotFoundPage() {
	const t = await getTranslations('notFound');

	return (
		<section className="section" style={{paddingTop: '9.5rem'}}>
			<div className="container-narrow">
				<p className="eyebrow">{t('eyebrow')}</p>
				<h1 style={{fontSize: 'var(--fs-h1)', marginTop: '0.75rem'}}>{t('title')}</h1>
				<p className="lead" style={{marginTop: '1.25rem'}}>
					{t('body')}
				</p>
				<div style={{marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap'}}>
					<Link href="/catalog" className="btn btn--primary">
						{t('cta')}
					</Link>
				</div>
			</div>
		</section>
	);
}
