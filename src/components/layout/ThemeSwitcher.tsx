'use client';

import {useSyncExternalStore} from 'react';
import {useTranslations} from 'next-intl';
import styles from './ThemeSwitcher.module.css';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'alfa-theme';
const THEME_EVENT = 'alfa-theme-change';

function getSnapshot(): Theme {
	if (typeof document === 'undefined') return 'light';
	return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function subscribe(callback: () => void): () => void {
	if (typeof window === 'undefined') return () => {};
	const media = window.matchMedia('(prefers-color-scheme: dark)');

	const onMediaChange = () => {
		try {
			const stored = window.localStorage.getItem(STORAGE_KEY);
			if (stored === 'light' || stored === 'dark') return;
		} catch {
			// Ignore storage restrictions.
		}
		document.documentElement.dataset.theme = media.matches ? 'dark' : 'light';
		callback();
	};

	const onStorage = (event: StorageEvent) => {
		if (event.key !== STORAGE_KEY) return;
		const next: Theme =
			event.newValue === 'light' || event.newValue === 'dark'
				? event.newValue
				: media.matches
					? 'dark'
					: 'light';
		document.documentElement.dataset.theme = next;
		callback();
	};

	window.addEventListener(THEME_EVENT, callback);
	window.addEventListener('storage', onStorage);
	media.addEventListener('change', onMediaChange);
	return () => {
		window.removeEventListener(THEME_EVENT, callback);
		window.removeEventListener('storage', onStorage);
		media.removeEventListener('change', onMediaChange);
	};
}

function ThemeGlyph({theme}: {theme: Theme}) {
	if (theme === 'dark') {
		return (
			<svg width={15} height={15} viewBox="0 0 18 18" fill="none" aria-hidden="true">
				<path
					d="M14.5 11.4A6 6 0 0 1 6.6 3.5a6.2 6.2 0 1 0 7.9 7.9Z"
					stroke="currentColor"
					strokeWidth="1.45"
				/>
			</svg>
		);
	}
	return (
		<svg width={15} height={15} viewBox="0 0 18 18" fill="none" aria-hidden="true">
			<circle cx="9" cy="9" r="3.4" stroke="currentColor" strokeWidth="1.45" />
			<path
				d="M9 1.8V3.6M9 14.4V16.2M1.8 9H3.6M14.4 9H16.2M3.9 3.9L5.2 5.2M12.8 12.8L14.1 14.1M14.1 3.9L12.8 5.2M5.2 12.8L3.9 14.1"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinecap="square"
			/>
		</svg>
	);
}

export default function ThemeSwitcher({
	compact = false,
	inverted = false,
}: {
	compact?: boolean;
	inverted?: boolean;
}) {
	const t = useTranslations('a11y');
	const theme = useSyncExternalStore<Theme>(subscribe, getSnapshot, () => 'light');

	const toggle = () => {
		const next: Theme = theme === 'light' ? 'dark' : 'light';
		document.documentElement.dataset.theme = next;
		try {
			window.localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Ignore storage restrictions.
		}
		window.dispatchEvent(new Event(THEME_EVENT));
	};

	const text = theme === 'light' ? t('themeLight') : t('themeDark');
	const action = theme === 'light' ? t('switchToDark') : t('switchToLight');

	return (
		<button
			type="button"
			className={`${styles.button} ${compact ? styles.compact : ''} ${inverted ? styles.inverted : ''}`}
			onClick={toggle}
			aria-label={`${text} — ${action}`}
			aria-pressed={theme === 'dark'}
			title={action}
		>
			<ThemeGlyph theme={theme} />
			{!compact && <span className={styles.label}>{text}</span>}
		</button>
	);
}
