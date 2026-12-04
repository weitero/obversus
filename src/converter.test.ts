import { describe, expect, it } from 'vitest';
import { convert } from './converter';
import { getTable } from './tables';

const reiwa = getTable('reiwa');
const showa1 = getTable('showa1');
const showa2 = getTable('showa2');
const nihon = getTable('nihon');
const hepburn = getTable('hepburn');

/*
 * Testing strategy:
 * - Cover table-dependent ん and っ spellings across all conversion tables.
 * - Cover each long-vowel mark, repeated and non-repeated vowels, and ー boundaries.
 * - Cover full-width and repeated hyphen normalization.
 * - Partition input by empty, whitespace, hiragana, katakana, and unmapped text.
 * - Check defaults and both sides of the configurable conversion options.
 */
describe('Table-specific kana rules', () => {
	it.each([
		['Reiwa', reiwa, 'shinbun'],
		['Showa 1', showa1, 'sinbun'],
		['Showa 2', showa2, 'shinbun'],
		['Nihon-shiki', nihon, 'sinbun'],
		['Hepburn', hepburn, 'shimbun'],
	] as [string, ReturnType<typeof getTable>, string][])(
		'%s applies its table settings to ん before b',
		(_name, settings, expected) => {
			expect(convert('しんぶん', settings.table, settings.options)).toBe(expected);
		},
	);

	it.each([
		['Reiwa', reiwa, 'にっちょく', 'nicchoku'],
		['Showa 1', showa1, 'にっちょく', 'nittyoku'],
		['Showa 2', showa2, 'にっちょく', 'nicchoku'],
		['Nihon-shiki', nihon, 'にっちょく', 'nittyoku'],
		['Hepburn', hepburn, 'にっちょく', 'nitchoku'],
		['Reiwa', reiwa, 'ざっし', 'zasshi'],
		['Showa 1', showa1, 'ざっし', 'zassi'],
		['Showa 2', showa2, 'ざっし', 'zasshi'],
		['Nihon-shiki', nihon, 'ざっし', 'zassi'],
		['Hepburn', hepburn, 'ざっし', 'zasshi'],
	] as [string, ReturnType<typeof getTable>, string, string][])(
		'%s converts っ in %s as required by its table',
		(_name, settings, input, expected) => {
			expect(convert(input, settings.table, settings.options)).toBe(expected);
		},
	);

	it.each([
		['Reiwa', reiwa, 'たんい', 'tan’i'],
		['Hepburn', hepburn, 'たんい', 'tan’i'],
		['Reiwa', reiwa, 'とんや', 'ton’ya'],
		['Hepburn', hepburn, 'とんや', 'ton’ya'],
	] as [string, ReturnType<typeof getTable>, string, string][])(
		'%s separates ん before a vowel or y in %s',
		(_name, settings, input, expected) => {
			expect(convert(input, settings.table, settings.options)).toBe(expected);
		},
	);

	it('uses the two-kana lookup before falling back to one-kana lookup', () => {
		expect(convert('しゃしん', reiwa.table, reiwa.options)).toBe('shashin');
	});

	it('writes ん at the end of a word without a separator', () => {
		expect(convert('あん', reiwa.table, reiwa.options)).toBe('an');
	});

	it.each([
		['っあ', 'っa'],
		['っゔ', 'っゔ'],
	])('preserves っ when it cannot double the next sound: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});
});

describe('Long-vowel handling', () => {
	it.each([
		['かあ', 'kā'],
		['しい', 'shī'],
		['うう', 'ū'],
		['ええ', 'ē'],
		['おお', 'ō'],
	])('contracts repeated vowels with macrons: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, longVowelMark: 'macron' })).toBe(
			expected,
		);
	});

	it.each([
		['かあさん', 'kâsan'], // 母さん
		['しいたけ', 'shîtake'], // しいたけ
		['じゅうごや', 'jûgoya'], // 十五夜
		['ええ', 'ê'],
		['おおかみ', 'ôkami'], // おおかみ
	])('contracts repeated vowels with circumflexes: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, longVowelMark: 'circumflex' })).toBe(
			expected,
		);
	});

	it.each([
		['Reiwa', reiwa, 'kāsan'],
		['Showa 1', showa1, 'kâsan'],
		['Showa 2', showa2, 'kâsan'],
		['Nihon-shiki', nihon, 'kâsan'],
		['Hepburn', hepburn, 'kāsan'],
	] as [string, ReturnType<typeof getTable>, string][])(
		'%s uses its configured long-vowel mark',
		(_name, settings, expected) => {
			expect(convert('かあさん', settings.table, settings.options)).toBe(expected);
		},
	);

	it.each([
		['とうほく', 'touhoku'], // 東北
		['ていえん', 'teien'], // 庭園
	])('leaves non-repeated vowel sequences uncontracted: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it('uses the default conversion options when none are provided', () => {
		expect(convert('かあさん', reiwa.table)).toBe('kāsan');
	});

	it('contracts the katakana long-vowel mark', () => {
		expect(convert('ラーメン', reiwa.table, reiwa.options)).toBe('rāmen');
	});

	it('keeps repeated vowels when contraction is disabled', () => {
		expect(
			convert('かあさん', reiwa.table, { ...reiwa.options, contractLongVowels: false }),
		).toBe('kaasan');
	});

	it('writes the katakana long-vowel mark as two vowels when contraction is disabled', () => {
		expect(
			convert('ラーメン', reiwa.table, { ...reiwa.options, contractLongVowels: false }),
		).toBe('raamen');
	});

	it('preserves a long-vowel mark without a preceding vowel', () => {
		expect(convert('ーかあさん', reiwa.table, reiwa.options)).toBe('ーkāsan');
	});

	it('preserves a long-vowel mark after a consonant', () => {
		expect(convert('んー', reiwa.table, reiwa.options)).toBe('nー');
	});
});

describe('Input normalization and passthrough', () => {
	it('returns empty input unchanged', () => {
		expect(convert('', reiwa.table, reiwa.options)).toBe('');
	});

	it.each([
		['リンゴ', 'ringo'],
		['ネコ', 'neko'],
	])('converts katakana: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it('trims boundaries and collapses repeated ASCII and full-width spaces', () => {
		expect(convert(' かあさん   しいたけ\u3000\u3000', reiwa.table, reiwa.options)).toBe(
			'kāsan shītake',
		);
	});

	it('preserves kana without a mapping and other non-kana text', () => {
		expect(convert('ゔABC!?', reiwa.table, reiwa.options)).toBe('ゔABC!?');
	});

	it.each([
		['あ－い', 'a-i'],
		['あ－－--い', 'a-i'],
	])('normalizes hyphens in %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it('does not contract vowels across an unmapped kana', () => {
		expect(convert('あゔあ', reiwa.table, reiwa.options)).toBe('aゔa');
	});
});

describe('Customization options', () => {
	it.each([
		[false, 'maccha'],
		[true, 'matcha'],
	] as [boolean, string][])(
		'tBeforeCh=%s changes the spelling of まっちゃ',
		(tBeforeCh, expected) => {
			expect(convert('まっちゃ', reiwa.table, { ...reiwa.options, tBeforeCh })).toBe(
				expected,
			);
		},
	);

	it.each([
		['しんぶん', 'shimbun'],
		['かんぱい', 'kampai'],
		['あんまん', 'amman'],
	])('uses m before b, p, or m: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, mBeforeLabial: true })).toBe(
			expected,
		);
	});

	it.each([
		['’', 'tan’i'],
		["'", "tan'i"],
	] as ['’' | "'", string][])('uses %s as the separator after ん', (apostrophe, expected) => {
		expect(convert('たんい', reiwa.table, { ...reiwa.options, apostrophe })).toBe(expected);
	});

	it('normalizes an existing apostrophe to the selected separator', () => {
		expect(convert('こ’うた', reiwa.table, { ...reiwa.options, apostrophe: "'" })).toBe(
			"ko'uta",
		);
	});

	it.each([
		['じゅうごや かあさん', 'Jūgoya kāsan'],
		['の かあさん', 'No kāsan'],
	])('first mode capitalizes only the result’s first character: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, capitalize: 'first' })).toBe(
			expected,
		);
	});

	it.each([
		['じゅうごや かあさん', 'Jūgoya Kāsan'],
		['の かあさん', 'No Kāsan'],
		['かあさん の かあさん', 'Kāsan no Kāsan'],
	])(
		'name mode capitalizes the first word and excludes later "no" words: %s',
		(input, expected) => {
			expect(convert(input, reiwa.table, { ...reiwa.options, capitalize: 'name' })).toBe(
				expected,
			);
		},
	);

	it('none mode leaves the result lowercase', () => {
		expect(
			convert('じゅうごや かあさん', reiwa.table, { ...reiwa.options, capitalize: 'none' }),
		).toBe('jūgoya kāsan');
	});
});
