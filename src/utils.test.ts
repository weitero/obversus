import { describe, expect, it } from 'vitest';
import { containsKana } from './utils';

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
