import {
	capitalize,
	isVowel,
	katakanaToHiragana,
	normalizeApostrophe,
	normalizeHyphen,
	normalizeSpaces,
} from './utils';

type LongVowelMark = 'macron' | 'circumflex';
type CapitalizationMode = 'name' | 'first' | 'none';
type Apostrophe = '\u2019' | '\u0027'; //’/'

export interface ConvertSettings {
	contractLongVowels: boolean;
	longVowelMark: LongVowelMark;
	capitalize: CapitalizationMode;
	apostrophe: Apostrophe;
	tBeforeCh: boolean;
	mBeforeLabial: boolean;
}

export const DEFAULT_CONVERT_SETTINGS: ConvertSettings = {
	contractLongVowels: true,
	longVowelMark: 'macron',
	capitalize: 'none',
	apostrophe: '\u2019',
	tBeforeCh: false,
	mBeforeLabial: false,
};

export type RomajiTable = Record<string, string>;

function lookup(
	i: number,
	kana: string,
	table: RomajiTable,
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

function convertN(i: number, kana: string, table: RomajiTable, options: ConvertOptions): string {
	const next = lookup(i, kana, table);
	const consonant = next && options.mBeforeLabial && /^[bpm]/.test(next.romaji) ? 'm' : 'n';
	const apostrophe = next && /^[aiueoy]/.test(next?.romaji) ? options.apostrophe : '';
	return consonant + apostrophe;
}

function convertSokuon(
	i: number,
	kana: string,
	table: RomajiTable,
	options: ConvertOptions,
): string {
	const next = lookup(i, kana, table)?.romaji[0];
	if (next && !isVowel(next)) {
		return options.tBeforeCh && next === 'c' ? 't' : next;
	}
	return 'っ';
}

function convertLongVowel(
	lastKana: number,
	ch: string,
	romaji: string[],
	options: ConvertOptions,
): string | null {
	const prevRomaji = romaji[lastKana];
	const prevVowel = prevRomaji?.slice(-1) ?? '';
	if (prevRomaji && isVowel(prevVowel) && (ch === 'ー' || ch === LONG_VOWEL_KANA[prevVowel])) {
		const markedVowels = options.longVowelMark === 'macron' ? MACRON : CIRCUMFLEX;
		return options.contractLongVowels
			? prevRomaji.slice(0, -1) + markedVowels[prevVowel]
			: prevRomaji + prevVowel;
	}
	return null;
}

function convertKanaAt(
	i: number,
	kana: string,
	table: RomajiTable,
): { romaji: string; len: number } {
	return lookup(i, kana, table) ?? { romaji: kana[i]!, len: 1 };
}

export function convert(input: string, table: RomajiTable, options: ConvertOptions = {}) {
	const o = { ...DEFAULT_CONVERT_SETTINGS, ...options };

	//preprocessing
	const kana = normalizeHyphen(normalizeSpaces(katakanaToHiragana(input)));
	const romaji: string[] = [];

	//processing
	let i = 0;
	let lastKana = -1;
	while (i < kana.length) {
		const ch = kana[i]!;

		//撥音
		if (ch === 'ん') {
			romaji.push(convertN(i + 1, kana, table, o));
			i += 1;
			continue;
		}

		//促音
		if (ch === 'っ') {
			romaji.push(convertSokuon(i + 1, kana, table, o));
			i += 1;
			continue;
		}

		//長音
		if (romaji.length > 0 && lastKana === romaji.length - 1) {
			const l = convertLongVowel(lastKana, ch, romaji, o);
			if (l !== null) {
				romaji[lastKana] = l;
				i += 1;
				continue;
			}
		}

		const m = convertKanaAt(i, kana, table);
		romaji.push(m.romaji);
		lastKana = romaji.length - 1;
		i += m.len;
	}

	//postprocessing
	const output = normalizeApostrophe(romaji.join(''), o.apostrophe);
	return o.capitalize !== 'none' ? capitalize(output, o.capitalize) : output;
}
