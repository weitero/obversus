import { App, PluginSettingTab, SettingDefinitionItem } from 'obsidian';
import type { RomajiTable } from './converter';
import { ConvertSettings, DEFAULT_CONVERT_SETTINGS } from './converter';
import { ExtendedTableModal } from './extended-table-modal';
import type KanaRomajiPlugin from './main';
import type { TableId } from './tables';
import { getAllTableIds, getTable } from './tables';

export interface KanaRomajiSettings extends ConvertSettings {
	tableId: TableId;
	extendedTable: RomajiTable;
	customizationEnabled: boolean;
}

export const DEFAULT_SETTINGS: KanaRomajiSettings = {
	...DEFAULT_CONVERT_SETTINGS,
	tableId: 'reiwa',
	extendedTable: {},
	customizationEnabled: false,
};

export class RomajiSettingTab extends PluginSettingTab {
	plugin: KanaRomajiPlugin;

	constructor(app: App, plugin: KanaRomajiPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	override async setControlValue(key: string, value: unknown): Promise<void> {
		await super.setControlValue(key, value);
		if (key === 'customizationEnabled') this.update();
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		const count = Object.keys(this.plugin.settings.extendedTable).length;
		return [
			{
				name: 'Default conversion table',
				desc: 'Used by the "Convert selection to romaji" command; editor-menu entries use their named table.',
				control: {
					type: 'dropdown',
					key: 'tableId',
					options: Object.fromEntries(
						getAllTableIds().map((id) => [id, getTable(id).label]),
					),
				},
			},
			{
				name: 'Custom kana mappings',
				desc: `Custom kana-to-romaji mappings override matching entries in every table. Currently ${count} ${count === 1 ? 'entry' : 'entries'}.`,
				render: (setting) => {
					setting.addButton((button) =>
						button.setButtonText('Edit mappings').onClick(() => {
							new ExtendedTableModal(
								this.app,
								this.plugin.settings.extendedTable,
								async (table) => {
									this.plugin.settings.extendedTable = table;
									await this.plugin.saveSettings();
								},
								() => this.update(),
							).open();
						}),
					);
				},
			},
			{
				name: 'Customize conversion options',
				desc: "Use the values below instead of the selected table's defaults.",
				control: {
					type: 'toggle',
					key: 'customizationEnabled',
				},
			},
			{
				name: 'Customization defaults',
				desc: "Load the selected table's defaults into the six options below.",
				render: (setting) => {
					setting.addButton((button) =>
						button
							.setButtonText('Load defaults')
							.setDisabled(!this.plugin.settings.customizationEnabled)
							.onClick(async () => {
								if (!this.plugin.settings.customizationEnabled) return;

								Object.assign(
									this.plugin.settings,
									getTable(this.plugin.settings.tableId).options,
								);
								await this.plugin.saveSettings();
								this.update();
							}),
					);
				},
			},
			{
				name: 'Contract long vowels',
				desc: 'Write long vowels as one macron- or circumflex-marked vowel.',
				control: {
					type: 'toggle',
					key: 'contractLongVowels',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Long vowel mark',
				desc: 'Choose a macron (¯) or circumflex (ˆ) for contracted long vowels.',
				control: {
					type: 'dropdown',
					key: 'longVowelMark',
					options: { macron: 'Macron (¯)', circumflex: 'Circumflex (ˆ)' },
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Capitalization',
				desc: 'Choose a capitalization style.',
				control: {
					type: 'dropdown',
					key: 'capitalize',
					options: {
						name: 'Treat as a proper name (Ô no Yasumaro)',
						first: 'Capitalize first character only (Ô no yasumaro)',
						none: 'Keep lowercase (ô no yasumaro)',
					},
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Separator after ん',
				desc: 'Choose the separator after ん before a vowel or y.',
				control: {
					type: 'dropdown',
					key: 'apostrophe',
					options: {
						'’': 'Punctuation apostrophe (’)',
						"'": "Typewriter apostrophe (')",
					},
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Use t for っ before ch',
				desc: "Write っ as t instead of c when the next kana's romaji starts with c.",
				control: {
					type: 'toggle',
					key: 'tBeforeCh',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Use m for ん before b, p, or m',
				desc: "Write ん as m when the next kana's romaji starts with b, p, or m.",
				control: {
					type: 'toggle',
					key: 'mBeforeLabial',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
		];
	}
}
