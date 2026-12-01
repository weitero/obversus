export type RomajiTable = Record<string, string>;
export type LongVowelMark = 'macron' | 'circumflex';
export type Apostrophe = '’' | "'" | '-';

export interface ConvertSettings {
	contractLongVowels: boolean;
	longVowelMark: LongVowelMark;
	capitalize: boolean;
	apostrophe: Apostrophe;
	tBeforeCh: boolean;
	mBeforeLabial: boolean;
}

export const DEFAULT_CONVERT_SETTINGS: ConvertSettings = {
	contractLongVowels: true,
	longVowelMark: 'circumflex',
	capitalize: false,
	apostrophe: "'",
	tBeforeCh: false,
	mBeforeLabial: false,
};

export type ConvertOptions = Partial<ConvertSettings>;

const LONG_VOWEL_KANA: Record<string, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };
const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };
const CIRCUMFLEX: Record<string, string> = { a: 'â', i: 'î', u: 'û', e: 'ê', o: 'ô' };

export function containsKana(s: string): boolean {
	return /[\u3041-\u3096\u30a1-\u30fa]/u.test(s);
}

export function katakanaToHiragana(s: string): string {
	let r = '';
	for (const ch of s) {
		const c = ch.codePointAt(0)!;
		r += c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch;
	}
	return r;
}

function normalizeSpaces(s: string): string {
	return s.replace(/[ \u3000]+/gu, ' ');
}

export function capitalize(s: string) {
	return s.replace(
		/(^|\s)(\S)/gu,
		(match: string, boundary: string, c: string, offset: number, text: string) => {
			const wordStart = offset + boundary.length;
			const before = wordStart > 0 ? text[wordStart - 1] : undefined;
			const after = text[wordStart + 2];
			const isSpacedNo =
				c.toLowerCase() === 'n' &&
				text.slice(wordStart, wordStart + 2).toLowerCase() === 'no' &&
				before !== undefined &&
				/\s/u.test(before) &&
				after !== undefined &&
				/\s/u.test(after);

			return isSpacedNo ? match : boundary + c.toUpperCase();
		},
	);
}

function lookup(
	i: number,
	table: RomajiTable,
	kana: string,
): { romaji: string; len: number } | null {
	for (const len of [2, 1]) {
		const key = kana.slice(i, i + len);
		if (key.length === len && table[key] !== undefined) {
			return { romaji: table[key], len };
		}
	}
	return null;
}

function isVowel(c: string): boolean {
	return c.length == 1 && 'aiueo'.includes(c);
}

export function convert(input: string, table: RomajiTable, options: ConvertOptions = {}) {
	const contractLongVowels =
		options.contractLongVowels ?? DEFAULT_CONVERT_SETTINGS.contractLongVowels;
	const longVowelMark = options.longVowelMark ?? DEFAULT_CONVERT_SETTINGS.longVowelMark;
	const makeCapitalized = options.capitalize ?? DEFAULT_CONVERT_SETTINGS.capitalize;
	const apostrophe = options.apostrophe ?? DEFAULT_CONVERT_SETTINGS.apostrophe;
	const tBeforeCh = options.tBeforeCh ?? DEFAULT_CONVERT_SETTINGS.tBeforeCh;
	const mBeforeLabial = options.mBeforeLabial ?? DEFAULT_CONVERT_SETTINGS.mBeforeLabial;

	const kana = normalizeSpaces(katakanaToHiragana(input));
	const out: string[] = [];
	let lastKana = -1;

	let i = 0;
	while (i < kana.length) {
		const ch = kana[i]!;

		if (ch === 'っ') {
			const next = lookup(i + 1, table, kana);
			const firstRomaji = next?.romaji[0];
			if (firstRomaji && !isVowel(firstRomaji)) {
				out.push(tBeforeCh && firstRomaji === 'c' ? 't' : firstRomaji);
				lastKana = -1;
				i += 1;
				continue;
			}
		}

		const justConverted = lastKana >= 0 && lastKana === out.length - 1;
		const prevRomaji = justConverted ? out[lastKana] : undefined;
		const prevVowel = prevRomaji?.slice(-1) ?? '';

		if (ch === 'ー' && prevRomaji && isVowel(prevVowel)) {
			out[lastKana] = contractLongVowels
				? prevRomaji.slice(0, -1) + longVowelMark[prevVowel]
				: prevRomaji + prevVowel;
			lastKana = -1;
			i += 1;
			continue;
		}

		if (
			contractLongVowels &&
			prevRomaji &&
			isVowel(prevVowel) &&
			(LONG_VOWEL_KANA[prevVowel] ?? '').includes(ch)
		) {
			out[lastKana] = prevRomaji.slice(0, -1) + longVowelMark[prevVowel];
			lastKana = -1;
			i += 1;
			continue;
		}

		if (ch === 'ん') {
			const next = lookup(i + 1, table, kana);
			out.push(
				(mBeforeLabial && next && /^[bpm]/.test(next.romaji) ? 'm' : 'n') +
					(next && /^[aiueoy]/.test(next.romaji) ? apostrophe : ''),
			);
			lastKana = out.length - 1;
			i += 1;
			continue;
		}

		const m = lookup(i, table, kana);
		if (m) {
			out.push(m.romaji);
			lastKana = out.length - 1;
			i += m.len;
			continue;
		}

		out.push(ch);
		i += 1;
	}

	const res = out.join('');
	if (makeCapitalized) {
		return capitalize(res);
	}
	return res;
}
