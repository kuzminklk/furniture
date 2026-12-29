#!/usr/bin/env node
/**
 * Content integrity check for the trilingual message catalog (ru, be, en).
 */
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const root = process.cwd();
const locales = ['ru', 'be', 'en'];
const reference = 'ru';
const ICU = /\{([a-zA-Z][\w]*)/g;

function readCatalog(locale) {
	const path = join(root, 'messages', `${locale}.json`);
	if (!existsSync(path)) throw new Error(`Missing catalog: messages/${locale}.json`);
	return JSON.parse(readFileSync(path, 'utf8'));
}

function shape(value, path, out) {
	if (Array.isArray(value)) {
		out[path] = `array:${value.length}`;
		value.forEach((entry, index) => shape(entry, `${path}[${index}]`, out));
		return;
	}
	if (value && typeof value === 'object') {
		out[path] = 'object';
		for (const [key, entry] of Object.entries(value)) {
			shape(entry, path ? `${path}.${key}` : key, out);
		}
		return;
	}
	out[path] = typeof value;
}

function flattenStrings(value, path, out) {
	if (typeof value === 'string') {
		out[path] = value;
		return;
	}
	if (Array.isArray(value)) {
		value.forEach((entry, index) => flattenStrings(entry, `${path}[${index}]`, out));
		return;
	}
	if (value && typeof value === 'object') {
		for (const [key, entry] of Object.entries(value)) {
			flattenStrings(entry, path ? `${path}.${key}` : key, out);
		}
	}
}

function placeholders(text) {
	return [...text.matchAll(ICU)]
		.map((m) => m[1])
		.sort()
		.join(',');
}

const catalogs = Object.fromEntries(locales.map((locale) => [locale, readCatalog(locale)]));
const shapes = {};
const strings = {};

for (const locale of locales) {
	shapes[locale] = {};
	strings[locale] = {};
	shape(catalogs[locale], '', shapes[locale]);
	flattenStrings(catalogs[locale], '', strings[locale]);
}

let errors = 0;
const fail = (message) => {
	errors += 1;
	console.error(`✖ ${message}`);
};

for (const locale of locales) {
	if (locale === reference) continue;
	for (const key of Object.keys(shapes[reference])) {
		if (!(key in shapes[locale])) fail(`${locale}: missing key ${key}`);
		else if (shapes[locale][key] !== shapes[reference][key]) {
			fail(
				`${locale}: shape mismatch at ${key} (${shapes[reference][key]} !== ${shapes[locale][key]})`,
			);
		}
	}
	for (const key of Object.keys(shapes[locale])) {
		if (!(key in shapes[reference])) fail(`${locale}: extra key ${key}`);
	}
	for (const key of Object.keys(strings[reference])) {
		if (typeof strings[locale]?.[key] !== 'string') continue;
		if (placeholders(strings[reference][key]) !== placeholders(strings[locale][key])) {
			fail(`${locale}: ICU placeholder mismatch at ${key}`);
		}
	}
}

for (const locale of locales) {
	for (const [key, value] of Object.entries(strings[locale])) {
		if (value.trim() === '') fail(`${locale}: empty string at ${key}`);
		if (/TODO|FIXME|lorem ipsum/i.test(value)) fail(`${locale}: placeholder copy at ${key}`);
	}
}

if (errors > 0) {
	console.error(`\n${errors} i18n problem(s) found.`);
	process.exit(1);
}

console.log(
	`✔ i18n catalogs in sync (${locales.join(', ')}; ${Object.keys(strings[reference]).length} strings).`,
);
