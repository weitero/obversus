import { describe, expect, it } from 'vitest';
import { convert } from './converter';
import { getTable } from './tables';

const reiwa = getTable('reiwa');
const showa1 = getTable('showa1');
const showa2 = getTable('showa2');
const nihon = getTable('nihon');
const hepburn = getTable('hepburn');

describe('撥音（はねる音）「ン」', () => {
	it.each([
		['あんまん', 'anman'],
		['かんぱい', 'kanpai'], //乾杯
		['ぎんざ', 'ginza'], //銀座
		['しんぶん', 'shinbun'], //新聞
		['たんい', 'tan’i'], //単位
		['せんいん', 'sen’in'], //船員
		['えんゆうかい', 'en’yūkai'], //園遊会
		['とんや', 'ton’ya'], //問屋
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it.each([
		['あんまん', 'anman'],
		['かんぱい', 'kanpai'], //乾杯
		['ぎんざ', 'ginza'], //銀座
		['しんぶん', 'sinbun'], //新聞
		['たんい', 'tan’i'], //単位
		['せんいん', 'sen’in'], //船員
		['えんゆうかい', 'en’yûkai'], //園遊会
		['とんや', 'ton’ya'], //問屋
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, showa1.table, showa1.options)).toBe(expected);
	});

	it.each([
		['あんまん', 'anman'],
		['かんぱい', 'kanpai'], //乾杯
		['ぎんざ', 'ginza'], //銀座
		['しんぶん', 'shinbun'], //新聞
		['たんい', 'tan’i'], //単位
		['せんいん', 'sen’in'], //船員
		['えんゆうかい', 'en’yûkai'], //園遊会
		['とんや', 'ton’ya'], //問屋
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, showa2.table, showa2.options)).toBe(expected);
	});

	it.each([
		['あんまん', 'anman'],
		['かんぱい', 'kanpai'], //乾杯
		['ぎんざ', 'ginza'], //銀座
		['しんぶん', 'sinbun'], //新聞
		['たんい', 'tan’i'], //単位
		['せんいん', 'sen’in'], //船員
		['えんゆうかい', 'en’yûkai'], //園遊会
		['とんや', 'ton’ya'], //問屋
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, nihon.table, nihon.options)).toBe(expected);
	});

	it.each([
		['あんまん', 'amman'],
		['かんぱい', 'kampai'], //乾杯
		['ぎんざ', 'ginza'], //銀座
		['しんぶん', 'shimbun'], //新聞
		['たんい', 'tan-i'], //単位
		['せんいん', 'sen-in'], //船員
		['えんゆうかい', 'en-yūkai'], //園遊会
		['とんや', 'ton-ya'], //問屋
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, hepburn.table, hepburn.options)).toBe(expected);
	});
});

describe('促音（つまる音）「ッ」', () => {
	it.each([
		['ざっし', 'zasshi'], //雑誌
		['てっぱん', 'teppan'], //鉄板
		['にっちょく', 'nicchoku'], //日直
		['やっきょく', 'yakkyoku'], //薬局
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it.each([
		['ざっし', 'zassi'], //雑誌
		['てっぱん', 'teppan'], //鉄板
		['にっちょく', 'nittyoku'], //日直
		['やっきょく', 'yakkyoku'], //薬局
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, showa1.table, showa1.options)).toBe(expected);
	});

	it.each([
		['ざっし', 'zasshi'], //雑誌
		['てっぱん', 'teppan'], //鉄板
		['にっちょく', 'nicchoku'], //日直
		['やっきょく', 'yakkyoku'], //薬局
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, showa2.table, showa2.options)).toBe(expected);
	});

	it.each([
		['ざっし', 'zassi'], //雑誌
		['てっぱん', 'teppan'], //鉄板
		['にっちょく', 'nittyoku'], //日直
		['やっきょく', 'yakkyoku'], //薬局
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, nihon.table, nihon.options)).toBe(expected);
	});

	it.each([
		['ざっし', 'zasshi'], //雑誌
		['てっぱん', 'teppan'], //鉄板
		['にっちょく', 'nitchoku'], //日直
		['やっきょく', 'yakkyoku'], //薬局
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, hepburn.table, hepburn.options)).toBe(expected);
	});
});

describe('長音', () => {
	it.each([
		['かあさん', 'kāsan'], //母さん
		['まあ', 'mā'],
		['かわいい', 'kawaī'],
		['しいたけ', 'shītake'],
		['にいさん', 'nīsan'], //兄さん
		['じゅうごや', 'jūgoya'], //十五夜
		['ふうりゅう', 'fūryū'], //風流
		['ええ', 'ē'],
		['ねえさん', 'nēsan'], //姉さん
		['やじろべえ', 'yajirobē'],
		['ていえん', 'teien'], //庭園
		['とけいだい', 'tokeidai'], //時計台
		['へいせい', 'heisei'], //平成
		['おおかみ', 'ōkami'],
		['ほおずき', 'hōzuki'],
		['とうほく', 'touhoku'], //東北
		['ぼうそう', 'bousou'], //房総
		['おおどうぐ', 'ōdougu'], //大道具
		['こおりどうふ', 'kōridoufu'], //凍り豆腐
		['こ’うた', 'ko’uta'], //小唄
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it.each([
		['かあさん', 'kâsan'], //母さん
		['まあ', 'mâ'],
		['かわいい', 'kawaî'],
		['しいたけ', 'sîtake'],
		['にいさん', 'nîsan'], //兄さん
		['じゅうごや', 'zyûgoya'], //十五夜
		['ふうりゅう', 'hûryû'], //風流
		['ええ', 'ê'],
		['ねえさん', 'nêsan'], //姉さん
		['やじろべえ', 'yazirobê'],
		['ていえん', 'teien'], //庭園
		['とけいだい', 'tokeidai'], //時計台
		['へいせい', 'heisei'], //平成
		['おおかみ', 'ôkami'],
		['ほおずき', 'hôzuki'],
		['とうほく', 'touhoku'], //東北
		['ぼうそう', 'bousou'], //房総
		['おおどうぐ', 'ôdougu'], //大道具
		['こおりどうふ', 'kôridouhu'], //凍り豆腐
		['こ’うた', 'ko’uta'], //小唄
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, showa1.table, showa1.options)).toBe(expected);
	});

	it.each([
		['かあさん', 'kâsan'], //母さん
		['まあ', 'mâ'],
		['かわいい', 'kawaî'],
		['しいたけ', 'shîtake'],
		['にいさん', 'nîsan'], //兄さん
		['じゅうごや', 'jûgoya'], //十五夜
		['ふうりゅう', 'fûryû'], //風流
		['ええ', 'ê'],
		['ねえさん', 'nêsan'], //姉さん
		['やじろべえ', 'yajirobê'],
		['ていえん', 'teien'], //庭園
		['とけいだい', 'tokeidai'], //時計台
		['へいせい', 'heisei'], //平成
		['おおかみ', 'ôkami'],
		['ほおずき', 'hôzuki'],
		['とうほく', 'touhoku'], //東北
		['ぼうそう', 'bousou'], //房総
		['おおどうぐ', 'ôdougu'], //大道具
		['こおりどうふ', 'kôridoufu'], //凍り豆腐
		['こ’うた', 'ko’uta'], //小唄
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, showa2.table, showa2.options)).toBe(expected);
	});

	it.each([
		['かあさん', 'kâsan'], //母さん
		['まあ', 'mâ'],
		['かわいい', 'kawaî'],
		['しいたけ', 'sîtake'],
		['にいさん', 'nîsan'], //兄さん
		['じゅうごや', 'zyûgoya'], //十五夜
		['ふうりゅう', 'hûryû'], //風流
		['ええ', 'ê'],
		['ねえさん', 'nêsan'], //姉さん
		['やじろべえ', 'yazirobê'],
		['ていえん', 'teien'], //庭園
		['とけいだい', 'tokeidai'], //時計台
		['へいせい', 'heisei'], //平成
		['おおかみ', 'ôkami'],
		['ほおずき', 'hôzuki'],
		['とうほく', 'touhoku'], //東北
		['ぼうそう', 'bousou'], //房総
		['おおどうぐ', 'ôdougu'], //大道具
		['こおりどうふ', 'kôridouhu'], //凍り豆腐
		['こ’うた', 'ko’uta'], //小唄
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, nihon.table, nihon.options)).toBe(expected);
	});

	it.each([
		['かあさん', 'kāsan'], //母さん
		['まあ', 'mā'],
		['かわいい', 'kawaī'],
		['しいたけ', 'shītake'],
		['にいさん', 'nīsan'], //兄さん
		['じゅうごや', 'jūgoya'], //十五夜
		['ふうりゅう', 'fūryū'], //風流
		['ええ', 'ē'],
		['ねえさん', 'nēsan'], //姉さん
		['やじろべえ', 'yajirobē'],
		['ていえん', 'teien'], //庭園
		['とけいだい', 'tokeidai'], //時計台
		['へいせい', 'heisei'], //平成
		['おおかみ', 'ōkami'],
		['ほおずき', 'hōzuki'],
		['とうほく', 'touhoku'], //東北
		['ぼうそう', 'bousou'], //房総
		['おおどうぐ', 'ōdougu'], //大道具
		['こおりどうふ', 'kōridoufu'], //凍り豆腐
		['こ’うた', 'ko-uta'], //小唄
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, hepburn.table, hepburn.options)).toBe(expected);
	});
});

describe('カタカナ', () => {
	it.each([
		['ラーメン', 'rāmen'],
		['リンゴ', 'ringo'],
		['ネコ', 'neko'],
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, reiwa.options)).toBe(expected);
	});

	it.each([['ラーメン', 'raamen']])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, contractLongVowels: false })).toBe(
			expected,
		);
	});
});

describe('Overrides', () => {
	it.each([
		['じゅうどう', 'Juudou'], //柔道
		['とうきょう', 'Toukyou'], //東京
		['おおたわら', 'Ootawara'], //大田原
		['しんばし', 'Shimbashi'], //新橋
		['らんま', 'Ramma'], //欄間
		['てんぷら', 'Tempura'], //天ぷら
		['まっちゃ', 'Matcha'], //抹茶
	])('%s -> %s', (input: string, expected: string) => {
		expect(
			convert(input, reiwa.table, {
				...reiwa.options,
				contractLongVowels: false,
				capitalize: true,
				tBeforeCh: true,
				mBeforeLabial: true,
			}),
		).toBe(expected);
	});

	it.each([
		['じゅうどう', 'jûdou'], //柔道
		['とうきょう', 'toukyou'], //東京
		['おおたわら', 'ôtawara'], //大田原
		['しんばし', 'shinbashi'], //新橋
		['らんま', 'ranma'], //欄間
		['てんぷら', 'tenpura'], //天ぷら
		['まっちゃ', 'maccha'], //抹茶
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, longVowelMark: 'circumflex' })).toBe(
			expected,
		);
	});

	it.each([
		['たんい', "tan'i"], //単位
		['せんいん', "sen'in"], //船員
		['えんゆうかい', "en'yūkai"], //園遊会
		['とんや', "ton'ya"], //問屋
	])('%s -> %s', (input: string, expected: string) => {
		expect(convert(input, reiwa.table, { ...reiwa.options, apostrophe: "'" })).toBe(expected);
	});
});
