import { Editor, Notice, Plugin } from 'obsidian';
import { convert } from './converter';
import { DEFAULT_SETTINGS, KanaRomajiSettings, RomajiSettingTab } from './settings';
import type { TableId } from './tables';
import { getAllTableIds, getTable } from './tables';

function containsKana(s: string): boolean {
	return /[\u3041-\u3096\u30a1-\u30fa]/u.test(s);
}

export default class KanaRomajiPlugin extends Plugin {
	settings: KanaRomajiSettings = { ...DEFAULT_SETTINGS };

	async onload() {
		await this.loadSettings();

		this.addCommand({
			id: 'convert-selection-to-romaji',
			name: 'Convert selection to romaji',
			callback: () => this.convertSelection(),
		});

		this.registerEvent(
			this.app.workspace.on('editor-menu', (menu, editor) => {
				if (!containsKana(editor.getSelection())) return;
				for (const id of getAllTableIds()) {
					menu.addItem((item) =>
						item
							.setTitle(`To romaji - ${getTable(id).label}`)
							.setIcon('languages')
							.setSection('obversus')
							.onClick(() => this.convertInEditor(editor, id)),
					);
				}
			}),
		);

		this.addSettingTab(new RomajiSettingTab(this.app, this));
	}

	toRomaji(text: string, tableId: TableId = this.settings.tableId): string {
		const t = getTable(tableId);
		if (this.settings.customizationEnabled) {
			return convert(
				text,
				{ ...t.table, ...this.settings.extendedTable },
				{
					...t.options,
					contractLongVowels: this.settings.contractLongVowels,
					longVowelMark: this.settings.longVowelMark,
					capitalize: this.settings.capitalize,
					apostrophe: this.settings.apostrophe,
					tBeforeCh: this.settings.tBeforeCh,
					mBeforeLabial: this.settings.mBeforeLabial,
				},
			);
		}
		return convert(text, { ...t.table, ...this.settings.extendedTable }, { ...t.options });
	}

	convertSelection(tableId?: TableId) {
		const active = activeDocument.activeElement;
		const inNoteInput =
			(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) &&
			!active.closest('.prompt, .modal');

		if (inNoteInput) {
			this.convertInInput(active, tableId);
		} else if (
			active instanceof HTMLElement &&
			active.isContentEditable &&
			!active.closest('.prompt, .modal') &&
			(!active.closest('.cm-editor') ||
				active.closest('.inline-title, .metadata-property-value'))
		) {
			this.convertInContentEditable(active, tableId);
		} else {
			this.convertInEditor(this.app.workspace.activeEditor?.editor, tableId);
		}
	}

	private convertInEditor(editor: Editor | undefined, tableId?: TableId) {
		const selection = editor?.getSelection();
		if (!editor || !selection) {
			new Notice('Select some kana characters first.');
			return;
		}
		editor.replaceSelection(this.toRomaji(selection, tableId));
	}

	private convertInInput(input: HTMLInputElement | HTMLTextAreaElement, tableId?: TableId) {
		const start = input.selectionStart ?? 0;
		const end = input.selectionEnd ?? 0;
		if (start === end) {
			new Notice('Select some kana characters first.');
			return;
		}
		const replaced = this.toRomaji(input.value.slice(start, end), tableId);
		if (!activeDocument.execCommand('insertText', false, replaced)) {
			input.setRangeText(replaced, start, end, 'end');
			input.dispatchEvent(new Event('input', { bubbles: true }));
		}
	}

	private convertInContentEditable(el: HTMLElement, tableId?: TableId) {
		const selection = activeWindow.getSelection();
		const text = selection?.toString() ?? '';
		if (!selection || selection.isCollapsed || !text) {
			new Notice('Select some kana characters first.');
			return;
		}
		const replaced = this.toRomaji(text, tableId);
		if (!activeDocument.execCommand('insertText', false, replaced)) {
			const range = selection.getRangeAt(0);
			range.deleteContents();
			range.insertNode(activeDocument.createTextNode(replaced));
			el.dispatchEvent(new Event('input', { bubbles: true }));
		}
	}

	async loadSettings() {
		const saved = (await this.loadData()) as Partial<KanaRomajiSettings> | null;
		this.settings = {
			...DEFAULT_SETTINGS,
			...saved,
		};
		if (!getAllTableIds().includes(this.settings.tableId)) {
			this.settings.tableId = DEFAULT_SETTINGS.tableId;
		}
		const ext = this.settings.extendedTable;
		if (typeof ext !== 'object' || ext === null) {
			this.settings.extendedTable = DEFAULT_SETTINGS.extendedTable;
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
