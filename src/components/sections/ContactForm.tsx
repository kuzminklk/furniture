'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import styles from '@/styles/pages.module.css';

export default function ContactForm() {
	const t = useTranslations();
	const topics = t.raw('contacts.topics') as string[];

	const [name, setName] = useState('');
	const [phone, setPhone] = useState('');
	const [email, setEmail] = useState('');
	const [topic, setTopic] = useState(topics[0] ?? '');
	const [message, setMessage] = useState('');
	const [website, setWebsite] = useState('');
	const [sending, setSending] = useState(false);
	const [sentRef, setSentRef] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		if (name.trim().length < 2 || phone.trim().length < 6) {
			setError(t('checkout.errorRequired'));
			return;
		}
		setSending(true);
		try {
			const res = await fetch('/api/inquiries', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({name, phone, email, topic, message, website}),
			});
			const data = (await res.json()) as {reference?: string; error?: string};
			if (!res.ok || !data.reference) throw new Error(data.error || 'Failed');
			setSentRef(data.reference);
		} catch {
			setError(t('checkout.errorServer'));
		} finally {
			setSending(false);
		}
	};

	if (sentRef) {
		return (
			<div className={styles.formBox}>
				<h2 className={styles.h2}>{t('contacts.sentTitle', {reference: sentRef})}</h2>
				<p className="muted" style={{marginTop: '0.75rem'}}>
					{t('contacts.sentBody')}
				</p>
			</div>
		);
	}

	return (
		<div className={styles.formBox}>
			<h2 className={styles.h2}>{t('contacts.formTitle')}</h2>
			<p className="muted" style={{marginTop: '0.5rem', marginBottom: '1.5rem'}}>
				{t('contacts.formIntro')}
			</p>

			<form onSubmit={handleSubmit} className={styles.formStack}>
				<input
					type="text"
					name="website"
					tabIndex={-1}
					autoComplete="off"
					value={website}
					onChange={(e) => setWebsite(e.target.value)}
					style={{position: 'absolute', left: '-9999px'}}
				/>

				<div className={styles.twoCol}>
					<div>
						<label className="field-label" htmlFor="inq-name">
							{t('checkout.name')} *
						</label>
						<input
							id="inq-name"
							type="text"
							className="field"
							required
							value={name}
							onChange={(e) => setName(e.target.value)}
						/>
					</div>
					<div>
						<label className="field-label" htmlFor="inq-phone">
							{t('checkout.phone')} *
						</label>
						<input
							id="inq-phone"
							type="tel"
							className="field"
							required
							placeholder="+375 (__) ___-__-__"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
						/>
					</div>
				</div>

				<div className={styles.twoCol}>
					<div>
						<label className="field-label" htmlFor="inq-email">
							{t('checkout.email')}
						</label>
						<input
							id="inq-email"
							type="email"
							className="field"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>
					</div>
					<div>
						<label className="field-label" htmlFor="inq-topic">
							{t('contacts.topicLabel')}
						</label>
						<select
							id="inq-topic"
							className="field"
							value={topic}
							onChange={(e) => setTopic(e.target.value)}
						>
							{topics.map((item) => (
								<option key={item} value={item}>
									{item}
								</option>
							))}
						</select>
					</div>
				</div>

				<div>
					<label className="field-label" htmlFor="inq-msg">
						{t('contacts.messageLabel')}
					</label>
					<textarea
						id="inq-msg"
						className="field"
						placeholder={t('contacts.messagePlaceholder')}
						value={message}
						onChange={(e) => setMessage(e.target.value)}
					/>
				</div>

				{error && (
					<p className={styles.error} role="alert">
						{error}
					</p>
				)}

				<button type="submit" className="btn btn--primary" disabled={sending}>
					{sending ? t('contacts.sending') : t('contacts.send')}
				</button>
			</form>
		</div>
	);
}
