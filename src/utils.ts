export function katakanaToHiragana(katakana: string): string {
	let hiragana = '';
	for (const ch of katakana) {
		const c = ch.codePointAt(0)!;
		hiragana += c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch;
	}
	return hiragana;
}

export function normalizeSpaces(s: string): string {
	return s.trim().replaceAll(/[ \u3000]+/g, ' ');
}
