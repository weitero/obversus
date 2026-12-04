export function containsKana(s: string): boolean {
	return /[\u3041-\u3096\u30a1-\u30fa]/.test(s);
}

export function katakanaToHiragana(katakana: string): string {
	let hiragana = '';
	for (const ch of katakana) {
		const c = ch.codePointAt(0)!;
		hiragana += c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch;
	}
	return hiragana;
}

export function normalizeSpaces(s: string): string {
	return s.trim().replaceAll(/[\u0020\u3000]+/g, ' ');
}

export function normalizeHyphen(s: string): string {
	return s.replaceAll(/[－-]+/g, '-');
}

export function normalizeApostrophe(s: string, apostrophe: string): string {
	return s.replaceAll(/[\u2019\u0027]+/g, apostrophe);
}

export function capitalize(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}

export function isVowel(ch: string): boolean {
	return /^[aiueo]$/.test(ch);
}
