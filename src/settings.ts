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
	tableId: 'nihon',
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
				desc: 'Used by "to romaji" and "convert selection to romaji". The other entries always use their own table.',
				control: {
					type: 'dropdown',
					key: 'tableId',
					options: Object.fromEntries(
						getAllTableIds().map((id) => [id, getTable(id).label]),
					),
				},
			},
			{
				name: 'Extended table',
				desc: `Your own kana-to-romaji spellings. They override all other tables. Currently ${count} ${count === 1 ? 'entry' : 'entries'}.`,
				render: (setting) => {
					setting.addButton((button) =>
						button.setButtonText('Edit entries').onClick(() => {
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
				name: 'Enable customization options',
				desc: 'Turn on to configure the options below.',
				control: {
					type: 'toggle',
					key: 'customizationEnabled',
				},
			},
			{
				name: 'Table defaults',
				desc: 'Load the default customization values for the selected conversion table.',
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
				desc: 'Contract long vowels into a single and mark the vowel with either a macron or circumflex.',
				control: {
					type: 'toggle',
					key: 'contractLongVowels',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Long vowel mark',
				desc: 'Which mark to use when long vowels are marked: macron (¯) or circumflex (ˆ).',
				control: {
					type: 'dropdown',
					key: 'longVowelMark',
					options: { macron: 'Macron (¯)', circumflex: 'Circumflex (ˆ)' },
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Capitalize each word',
				desc: 'Capitalize the first letter of each space-separated word. Handy for names and titles.',
				control: {
					type: 'toggle',
					key: 'capitalize',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Apostrophe to use',
				desc: 'Choose which apostrophe form to use. The apostrophe in the output will always be normalized into the selected one.',
				control: {
					type: 'dropdown',
					key: 'apostrophe',
					options: {
						'’': 'Punctuation apostrophe (’)',
						"'": "Typewriter apostrophe (')",
						'-': 'Hyphen (-)',
					},
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Use t for っ before ch',
				desc: 'Write t instead of c for っ before ch',
				control: {
					type: 'toggle',
					key: 'tBeforeCh',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
			{
				name: 'Use m for ん before b, p, and m',
				desc: 'Write m instead of n for ん before b, p, and m',
				control: {
					type: 'toggle',
					key: 'mBeforeLabial',
					disabled: () => !this.plugin.settings.customizationEnabled,
				},
			},
		];
	}
}
