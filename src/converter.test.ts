import { describe, expect, it } from 'vitest';
import { convert } from './converter';
import { getTable } from './tables';
import { containsKana } from './utils';

const reiwa = getTable('reiwa');
const showa1 = getTable('showa1');
const showa2 = getTable('showa2');
const nihon = getTable('nihon');
const hepburn = getTable('hepburn');

describe('Kana detection', () => {
	it.each([
		['ひらがな', true],
		['カタカナ', true],
		['漢字とかな', true],
		['romaji and 漢字', false],
		['漢字', false],
		['', false],
	])('containsKana(%j) returns %s', (input, expected) => {
		expect(containsKana(input)).toBe(expected);
	});
});

/*
 * Testing strategy:
 * - Cover table-dependent ん and っ spellings across all conversion tables.
 * - Cover each long-vowel mark, repeated and non-repeated vowels, and ー boundaries.
 * - Cover full-width and repeated hyphen normalization.
 * - Partition input by empty, whitespace, hiragana, katakana, and unmapped text.
 * - Check defaults and both sides of the configurable conversion options.
 */
describe('Kana conversion rules', () => {
	// Checks how each table writes ん before b.
	it.each([
		['Kunrei-shiki (2025)', reiwa, 'shinbun'], //新聞
		['Kunrei-shiki (1954) Table 1', showa1, 'sinbun'],
		['Kunrei-shiki (1954) Table 2', showa2, 'shinbun'],
		['Nihon-shiki', nihon, 'sinbun'],
		['Hepburn-style', hepburn, 'shimbun'],
	] as [string, ReturnType<typeof getTable>, string][])(
		'%s applies its table settings to ん before b',
		(_name, settings, expected) => {
			expect(convert('しんぶん', settings.table, settings.options)).toBe(expected);
		},
	);

	// Checks each table's spelling of っ before ch and sh.
	it.each([
		['Kunrei-shiki (2025)', reiwa, 'にっちょく', 'nicchoku'], //日直
		['Kunrei-shiki (1954) Table 1', showa1, 'にっちょく', 'nittyoku'],
		['Kunrei-shiki (1954) Table 2', showa2, 'にっちょく', 'nicchoku'],
		['Nihon-shiki', nihon, 'にっちょく', 'nittyoku'],
		['Hepburn-style', hepburn, 'にっちょく', 'nitchoku'],
		['Kunrei-shiki (2025)', reiwa, 'ざっし', 'zasshi'], //雑誌
		['Kunrei-shiki (1954) Table 1', showa1, 'ざっし', 'zassi'],
		['Kunrei-shiki (1954) Table 2', showa2, 'ざっし', 'zasshi'],
		['Nihon-shiki', nihon, 'ざっし', 'zassi'],
		['Hepburn-style', hepburn, 'ざっし', 'zasshi'],
	] as [string, ReturnType<typeof getTable>, string, string][])(
		'%s converts っ in %s as required by its table',
		(_name, settings, input, expected) => {
			expect(convert(input, settings.table, settings.options)).toBe(expected);
		},
	);

	// Checks apostrophe insertion after ん before a vowel or y.
	it.each([
		['Reiwa', reiwa, 'たんい', 'tan’i'], //単位
		['Hepburn', hepburn, 'たんい', 'tan’i'],
		['Reiwa', reiwa, 'とんや', 'ton’ya'], //問屋
		['Hepburn', hepburn, 'とんや', 'ton’ya'],
	] as [string, ReturnType<typeof getTable>, string, string][])(
		'%s separates ん before a vowel or y in %s',
		(_name, settings, input, expected) => {
			expect(convert(input, settings.table, settings.options)).toBe(expected);
		},
	);

	// Covers two-kana lookup priority and word-final ん behavior.
	it.each([
		['two-kana lookup before one-kana fallback', 'しゃしん', 'shashin'], //写真
		['ん at the end of a word without a separator', 'てっぱん', 'teppan'], //鉄板
	])('%s: %s converts to %s', (_case, input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	// Verifies っ stays literal when the next character cannot be doubled.
	it.each([
		['っあ', 'っa'],
		['っぁ', 'っぁ'],
	])('preserves っ when it cannot double the next sound: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});
});

describe('Long-vowel handling', () => {
	// Exercises contraction for each repeated vowel using macrons.
	it.each([
		['まあ', 'mā'],
		['かわいい', 'kawaī'],
		['ふうりゅう', 'fūryū'], //風流
		['ねえさん', 'nēsan'], //姉さん
		['ほおずき', 'hōzuki'],
	])('contracts repeated vowels with macrons: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, longVowelMark: 'macron' })).toBe(
			expected,
		);
	});

	// Exercises contraction for each repeated vowel using circumflexes.
	it.each([
		['かあさん', 'kâsan'], // 母さん
		['しいたけ', 'shîtake'],
		['じゅうごや', 'jûgoya'], // 十五夜
		['ええ', 'ê'],
		['おおかみ', 'ôkami'],
	])('contracts repeated vowels with circumflexes: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, longVowelMark: 'circumflex' })).toBe(
			expected,
		);
	});

	// Verifies each table applies its configured long-vowel mark.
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

	// Checks that unlike adjacent vowels are not contracted.
	it.each([
		['とうほく', 'touhoku'], // 東北
		['ていえん', 'teien'], // 庭園
	])('leaves non-repeated vowel sequences uncontracted: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	// Confirms convert uses its own defaults when Showa 1 options are omitted.
	it.each([['かあさん', 'kāsan']])(
		'uses converter defaults with the Showa 1 table when options are omitted',
		(input, expected) => {
			expect(convert(input, showa1.table)).toBe(expected);
		},
	);

	// Checks contraction of the katakana long-vowel mark.
	it.each([['ラーメン', 'rāmen']])(
		'contracts the katakana long-vowel mark in %s',
		(input, expected) => {
			expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
		},
	);

	// Verifies disabling contraction expands repeated vowels and ー.
	it.each([
		['かあさん', 'kaasan'],
		['ラーメン', 'raamen'],
	])('keeps vowels expanded when contraction is disabled: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, contractLongVowels: false })).toBe(
			expected,
		);
	});

	// Covers long-vowel marks without a preceding vowel and after a consonant.
	it.each([
		['ーかあさん', 'ーkāsan'],
		['んー', 'nー'],
	])('preserves a long-vowel mark at this boundary: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	// Checks that an unmapped kana blocks vowel contraction across it.
	it.each([['あぁあ', 'aぁa']])(
		'does not contract vowels across an unmapped kana in %s',
		(input, expected) => {
			expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
		},
	);
});

describe('Input normalization and passthrough', () => {
	// Covers empty and whitespace-only input boundaries.
	it.each([
		['', ''],
		['  \u3000  ', ''],
	])('normalizes empty and whitespace-only input: %j', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	// Verifies katakana is converted through its hiragana equivalents.
	it.each([
		['リンゴ', 'ringo'],
		['ネコ', 'neko'],
	])('converts katakana: %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	// Checks trimming and collapsing ASCII and full-width space runs.
	it.each([[' かんぱい   ぎんざ\u3000\u3000', 'kanpai ginza']])(
		'trims and collapses spaces in %j',
		(input, expected) => {
			expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
		},
	);

	// Ensures unmapped kana and other text pass through unchanged.
	it.each([['ぁABC!?', 'ぁABC!?']])(
		'preserves unmapped kana and non-kana text in %j',
		(input, expected) => {
			expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
		},
	);

	// Verifies full-width and mixed hyphen runs normalize to ASCII hyphens.
	it.each([
		['あ－い', 'a-i'],
		['あ－－--い', 'a-i'],
	])('normalizes hyphens in %s', (input, expected) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});
});

describe('Customization options', () => {
	// Checks both values of the t-before-ch option.
	it.each([
		[false, 'maccha'],
		[true, 'matcha'],
	] as [boolean, string][])(
		'tBeforeCh=%s changes the spelling of まっちゃ', //抹茶
		(tBeforeCh, expected) => {
			expect(convert('まっちゃ', reiwa.table, { ...reiwa.options, tBeforeCh })).toBe(
				expected,
			);
		},
	);

	// Verifies m-before-labial applies before b, p, and m.
	it.each([
		['しんぶん', 'shimbun'], //新聞
		['かんぱい', 'kampai'], //乾杯
		['あんまん', 'amman'],
	])('uses m before b, p, or m: %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, mBeforeLabial: true })).toBe(
			expected,
		);
	});

	// Checks both supported apostrophe separators after ん.
	it.each([
		['’', 'tan’i'],
		["'", "tan'i"],
	] as ['’' | "'", string][])('uses %s as the separator after ん', (apostrophe, expected) => {
		expect(convert('たんい', reiwa.table, { ...reiwa.options, apostrophe })).toBe(expected);
	});

	// Ensures existing apostrophe runs normalize to the selected separator.
	it.each([
		['こ’うた', "ko'uta"],
		['こ’’うた', "ko'uta"],
		["こ’'うた", "ko'uta"],
	])('normalizes an existing apostrophe in %s', (input, expected) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, apostrophe: "'" })).toBe(expected);
	});

	// Exercises proper-name, first-character, and lowercase capitalization modes.
	it.each([
		['first', 'おお の やすまろ', 'Ō no yasumaro'], //太安万侶
		['name', 'の', 'No'],
		['name', 'おお の やすまろ', 'Ō no Yasumaro'],
		['name', 'つる が じょう', 'Tsuru ga Jou'], //鶴ヶ城
		['name', 'あま つ かみ', 'Ama tsu Kami'], //天つ神
		['none', 'おお の やすまろ', 'ō no yasumaro'],
	] as ['first' | 'name' | 'none', string, string][])(
		'%s capitalization mode converts %s',
		(mode, input, expected) => {
			expect(convert(input, reiwa.table, { ...reiwa.options, capitalize: mode })).toBe(
				expected,
			);
		},
	);
});
