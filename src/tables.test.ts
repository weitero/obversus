import { describe, expect, it } from 'vitest';
import { addEntry, getAllTableIds, removeEntry } from './tables';

describe('getAllTableIds', () => {
	it('returns all supported table IDs', () => {
		expect(getAllTableIds()).toEqual(['reiwa', 'showa1', 'showa2', 'nihon', 'hepburn']);
	});
});

describe('addEntry', () => {
	it('adds a trimmed entry and converts katakana keys to hiragana', () => {
		const table = { あ: 'a' };

		expect(addEntry(table, ' い ', ' i ')).toEqual({
			ok: true,
			mes: 'Added い -> i',
			table: { あ: 'a', い: 'i' },
		});
		expect(table).toEqual({ あ: 'a' });
	});

	it('updates an existing entry', () => {
		expect(addEntry({ し: 'shi' }, 'し', 'si')).toEqual({
			ok: true,
			mes: 'Updated し:shi -> si',
			table: { し: 'si' },
		});
	});

	it.each([
		['', 'a', '`kana` must be one or two kana characters.'],
		['漢字', 'a', '`kana` must be one or two kana characters.'],
		['あいう', 'a', '`kana` must be one or two kana characters.'],
		['あ', '', '`romaji` must be one word with no spaces.'],
		['あ', 'two words', '`romaji` must be one word with no spaces.'],
	])('rejects invalid input kana=%j romaji=%j', (kana, romaji, error) => {
		expect(addEntry({}, kana, romaji)).toEqual({ ok: false, err: error });
	});
});

describe('removeEntry', () => {
	it('removes the requested entry without mutating the original table', () => {
		const table = { あ: 'a', い: 'i' };

		expect(removeEntry(table, 'あ')).toEqual({ い: 'i' });
		expect(table).toEqual({ あ: 'a', い: 'i' });
	});

	it('returns an equivalent table when the key is missing', () => {
		const table = { あ: 'a' };

		expect(removeEntry(table, 'い')).toEqual(table);
	});
});
