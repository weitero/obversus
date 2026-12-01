import type { ConvertOptions, RomajiTable } from './converter';
import { katakanaToHiragana } from './converter';

export type TableId = 'reiwa' | 'showa1' | 'showa2' | 'nihon' | 'hepburn';

//直音
const CHOKUON: RomajiTable = {
	//清音
	あ: 'a',
	い: 'i',
	う: 'u',
	え: 'e',
	お: 'o',
	か: 'ka',
	き: 'ki',
	く: 'ku',
	け: 'ke',
	こ: 'ko',
	さ: 'sa',
	し: 'shi',
	す: 'su',
	せ: 'se',
	そ: 'so',
	た: 'ta',
	ち: 'chi',
	つ: 'tsu',
	て: 'te',
	と: 'to',
	な: 'na',
	に: 'ni',
	ぬ: 'nu',
	ね: 'ne',
	の: 'no',
	は: 'ha',
	ひ: 'hi',
	ふ: 'fu',
	へ: 'he',
	ほ: 'ho',
	ま: 'ma',
	み: 'mi',
	む: 'mu',
	め: 'me',
	も: 'mo',
	や: 'ya',
	ゆ: 'yu',
	よ: 'yo',
	ら: 'ra',
	り: 'ri',
	る: 'ru',
	れ: 're',
	ろ: 'ro',
	わ: 'wa',
	を: 'o',
	//濁音
	が: 'ga',
	ぎ: 'gi',
	ぐ: 'gu',
	げ: 'ge',
	ご: 'go',
	ざ: 'za',
	じ: 'ji',
	ず: 'zu',
	ぜ: 'ze',
	ぞ: 'zo',
	だ: 'da',
	ぢ: 'ji',
	づ: 'zu',
	で: 'de',
	ど: 'do',
	ば: 'ba',
	び: 'bi',
	ぶ: 'bu',
	べ: 'be',
	ぼ: 'bo',
	//半濁音
	ぱ: 'pa',
	ぴ: 'pi',
	ぷ: 'pu',
	ぺ: 'pe',
	ぽ: 'po',
};

//拗音
const YOUON: RomajiTable = {
	//清音
	きゃ: 'kya',
	きゅ: 'kyu',
	きょ: 'kyo',
	しゃ: 'sha',
	しゅ: 'shu',
	しょ: 'sho',
	ちゃ: 'cha',
	ちゅ: 'chu',
	ちょ: 'cho',
	にゃ: 'nya',
	にゅ: 'nyu',
	にょ: 'nyo',
	ひゃ: 'hya',
	ひゅ: 'hyu',
	ひょ: 'hyo',
	みゃ: 'mya',
	みゅ: 'myu',
	みょ: 'myo',
	りゃ: 'rya',
	りゅ: 'ryu',
	りょ: 'ryo',
	//濁音
	ぎゃ: 'gya',
	ぎゅ: 'gyu',
	ぎょ: 'gyo',
	じゃ: 'ja',
	じゅ: 'ju',
	じょ: 'jo',
	ぢゃ: 'ja',
	ぢゅ: 'ju',
	ぢょ: 'jo',
	びゃ: 'bya',
	びゅ: 'byu',
	びょ: 'byo',
	//半濁音
	ぴゃ: 'pya',
	ぴゅ: 'pyu',
	ぴょ: 'pyo',
};

//合拗音
const GOUYOUON: RomajiTable = {
	くゎ: 'kwa',
	ぐゎ: 'gwa',
};

//ローマ字のつづり方（令和7年12月22日内閣告示第4号）
//https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index2.html
const REIWA: RomajiTable = {
	...CHOKUON,
	...YOUON,
};

//ローマ字のつづり方（昭和29年12月9日内閣告示第1号）
//https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index.html

//訓令式第1表
//https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/honbun.html
const SHOWA1: RomajiTable = {
	...REIWA,

	//直音清音
	し: 'si',
	ち: 'ti',
	つ: 'tu',
	ふ: 'hu',
	ゐ: 'i',
	ゑ: 'e',
	//直音濁音
	じ: 'zi',
	ぢ: 'zi',
	//拗音清音
	しゃ: 'sya',
	しゅ: 'syu',
	しょ: 'syo',
	ちゃ: 'tya',
	ちゅ: 'tyu',
	ちょ: 'tyo',
	//拗音濁音
	じゃ: 'zya',
	じゅ: 'zyu',
	じょ: 'zyo',
	ぢゃ: 'zya',
	ぢゅ: 'zyu',
	ぢょ: 'zyo',
};

//訓令式第2表
//https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/honbun.html
const SHOWA2: RomajiTable = {
	...REIWA,
	...GOUYOUON,

	//直音清音
	ゐ: 'i',
	ゑ: 'e',
	を: 'wo',
	//直音濁音
	ぢ: 'di',
	づ: 'du',
	//拗音濁音
	ぢゃ: 'dya',
	ぢゅ: 'dyu',
	ぢょ: 'dyo',
};

//日本式
//https://ja.wikipedia.org/wiki/日本式ローマ字
const NIHON: RomajiTable = {
	...REIWA,
	...GOUYOUON,

	//直音清音
	し: 'si',
	ち: 'ti',
	つ: 'tu',
	ふ: 'hu',
	ゐ: 'wi',
	ゑ: 'we',
	を: 'wo',
	//直音濁音
	じ: 'zi',
	ぢ: 'di',
	づ: 'du',
	//拗音清音
	しゃ: 'sya',
	しゅ: 'syu',
	しょ: 'syo',
	ちゃ: 'tya',
	ちゅ: 'tyu',
	ちょ: 'tyo',
	//拗音濁音
	じゃ: 'zya',
	じゅ: 'zyu',
	じょ: 'zyo',
	ぢゃ: 'dya',
	ぢゅ: 'dyu',
	ぢょ: 'dyo',
};

//ヘボン式
//https://ja.wikipedia.org/wiki/ヘボン式ローマ字
//https://en.wikisource.org/wiki/A_Japanese-English_and_English-Japanese_Dictionary
const HEPBURN: RomajiTable = {
	...REIWA,
	...GOUYOUON,

	//直音清音
	ゐ: 'i',
	ゑ: 'e',
};

const TABLES: Record<
	TableId,
	{ label: string; shortLabel: string; table: RomajiTable; options: ConvertOptions }
> = {
	reiwa: {
		label: 'Kunrei-shiki (2025)',
		shortLabel: '訓令式令和7年',
		table: REIWA,
		options: {
			contractLongVowels: true,
			longVowelMark: 'macron',
			capitalize: false,
			apostrophe: '’',
			tBeforeCh: false,
			mBeforeLabial: false,
		},
	},
	showa1: {
		label: 'Kunrei-shiki (1954) Table 1',
		shortLabel: '訓令式昭和29年第1表',
		table: SHOWA1,
		options: {
			contractLongVowels: true,
			longVowelMark: 'circumflex',
			capitalize: false,
			apostrophe: '’',
			tBeforeCh: false,
			mBeforeLabial: false,
		},
	},
	showa2: {
		label: 'Kunrei-shiki (1954) Table 2',
		shortLabel: '訓令式昭和29年第2表',
		table: SHOWA2,
		options: {
			contractLongVowels: true,
			longVowelMark: 'circumflex',
			capitalize: false,
			apostrophe: '’',
			tBeforeCh: false,
			mBeforeLabial: false,
		},
	},
	nihon: {
		label: 'Nihon-shiki',
		shortLabel: '日本式',
		table: NIHON,
		options: {
			contractLongVowels: true,
			longVowelMark: 'circumflex',
			capitalize: false,
			apostrophe: '’',
			tBeforeCh: false,
			mBeforeLabial: false,
		},
	},
	hepburn: {
		label: 'Hepburn-style',
		shortLabel: 'ヘボン式',
		table: HEPBURN,
		options: {
			contractLongVowels: true,
			longVowelMark: 'macron',
			capitalize: false,
			apostrophe: '-',
			tBeforeCh: true,
			mBeforeLabial: true,
		},
	},
};

export function getTable(id: TableId) {
	return TABLES[id];
}

export function getAllTableIds() {
	return Object.keys(TABLES) as TableId[];
}

export function addEntry(
	table: RomajiTable,
	kana: string,
	romaji: string,
): { ok: true; mes: string; table: RomajiTable } | { ok: false; err: string } {
	const k = kana.trim();
	const r = romaji.trim();

	if (!/^[\u3041-\u3096\u30a1-\u30fa\u30fc]{1,2}$/u.test(k))
		return { ok: false, err: '`kana` must be one or two kana characters.' };
	if (r === '' || /\s/.test(r))
		return { ok: false, err: '`romaji` must be one word with no spaces.' };

	const key = katakanaToHiragana(k);
	const value = table[key];
	return {
		ok: true,
		mes: value === undefined ? `Added ${key} -> ${r}` : `Updated ${key}:${value} -> ${r}`,
		table: { ...table, [key]: r },
	};
}

export function removeEntry(table: RomajiTable, key: string): RomajiTable {
	const { [key]: _removed, ...rest } = table;
	return rest;
}
