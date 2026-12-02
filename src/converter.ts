import {
	capitalize,
	isVowel,
	katakanaToHiragana,
	normalizeApostrophe,
	normalizeSpaces,
} from './utils';

type LongVowelMark = 'macron' | 'circumflex';
type Apostrophe = '\u2019' | '\u0027';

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
	longVowelMark: 'macron',
	capitalize: false,
	apostrophe: '\u2019',
	tBeforeCh: false,
	mBeforeLabial: false,
};

export type RomajiTable = Record<string, string>;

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

const LONG_VOWEL_KANA: Record<string, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };
const MACRON: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };
const CIRCUMFLEX: Record<string, string> = { a: 'â', i: 'î', u: 'û', e: 'ê', o: 'ô' };

export type ConvertOptions = Partial<ConvertSettings>;

export function convert(input: string, table: RomajiTable, options: ConvertOptions = {}) {
	const o = { ...DEFAULT_CONVERT_SETTINGS, ...options };
	const markedVowels = o.longVowelMark === 'macron' ? MACRON : CIRCUMFLEX;

	//preprocessing
	const kana = normalizeSpaces(katakanaToHiragana(input));
	const romaji: string[] = [];
	let lastKana = -1;

	let i = 0;
	while (i < kana.length) {
		const ch = kana[i]!;

		//撥音
		if (ch === 'ん') {
			const next = lookup(i + 1, table, kana);
			romaji.push(
				(o.mBeforeLabial && next && /^[bpm]/.test(next.romaji) ? 'm' : 'n') +
					(next && /^[aiueoy]/.test(next.romaji) ? o.apostrophe : ''),
			);
			lastKana = romaji.length - 1;
			i += 1;
			continue;
		}

		//促音
		if (ch === 'っ') {
			const next = lookup(i + 1, table, kana);
			const firstRomaji = next?.romaji[0];
			if (firstRomaji && !isVowel(firstRomaji)) {
				romaji.push(o.tBeforeCh && firstRomaji === 'c' ? 't' : firstRomaji);
				lastKana = -1;
				i += 1;
				continue;
			}
		}

		const justConverted = lastKana >= 0 && lastKana === romaji.length - 1;
		const prevRomaji = justConverted ? romaji[lastKana] : undefined;
		const prevVowel = prevRomaji?.slice(-1) ?? '';

		//長音符
		if (ch === 'ー' && prevRomaji && isVowel(prevVowel)) {
			romaji[lastKana] = o.contractLongVowels
				? prevRomaji.slice(0, -1) + markedVowels[prevVowel]
				: prevRomaji + prevVowel;
			lastKana = -1;
			i += 1;
			continue;
		}

		//長音
		if (
			o.contractLongVowels &&
			prevRomaji &&
			isVowel(prevVowel) &&
			(LONG_VOWEL_KANA[prevVowel] ?? '').includes(ch)
		) {
			romaji[lastKana] = prevRomaji.slice(0, -1) + markedVowels[prevVowel];
			lastKana = -1;
			i += 1;
			continue;
		}

		const m = lookup(i, table, kana);
		if (m) {
			romaji.push(m.romaji);
			lastKana = romaji.length - 1;
			i += m.len;
			continue;
		}

		romaji.push(ch);
		i += 1;
	}

	//postprocessing
	const res = normalizeApostrophe(romaji.join(''), o.apostrophe);
	if (o.capitalize) {
		return capitalize(res);
	}
	return res;
}
