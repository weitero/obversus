import { App, PluginSettingTab, Setting } from 'obsidian';
import type { Apostrophe, LongVowelMark, RomajiTable } from './converter';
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

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Default conversion table')
			.setDesc(
				'Used by "to romaji" and "convert selection to romaji". The other entries always use their own table.',
			)
			.addDropdown((dropdown) => {
				for (const id of getAllTableIds()) {
					dropdown.addOption(id, getTable(id).label);
					dropdown.setValue(this.plugin.settings.tableId).onChange(async (value) => {
						this.plugin.settings.tableId = value as TableId;
						await this.plugin.saveSettings();
					});
				}
			});

		const count = Object.keys(this.plugin.settings.extendedTable).length;
		new Setting(containerEl)
			.setName('Extended table')
			.setDesc(
				`Your own kana-to-romaji spellings. They override all other tables. Currently ${count} ${count === 1 ? 'entry' : 'entries'}.`,
			)
			.addButton((button) =>
				button.setButtonText('Edit entries').onClick(() => {
					new ExtendedTableModal(
						this.app,
						this.plugin.settings.extendedTable,
						async (table) => {
							this.plugin.settings.extendedTable = table;
							await this.plugin.saveSettings();
						},
						() => this.display(),
					).open();
				}),
			);

		new Setting(containerEl)
			.setName('Enable customization options')
			.setDesc('Turn on to configure the options below.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.customizationEnabled = value;
						await this.plugin.saveSettings();
						this.display();
					}),
			);

		new Setting(containerEl)
			.setName('Contract long vowels')
			.setDesc(
				'Contract long vowels into a single and mark the vowel with either a macron or circumflex.',
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.contractLongVowels)
					.setDisabled(!this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.contractLongVowels = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Long vowel mark')
			.setDesc('Which mark to use when long vowels are marked: macron (¯) or circumflex (ˆ).')
			.addDropdown((dropdown) => {
				dropdown.addOption('macron', 'Macron (¯)');
				dropdown.addOption('circumflex', 'Circumflex (ˆ)');
				dropdown
					.setValue(this.plugin.settings.longVowelMark)
					.setDisabled(!this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.longVowelMark = value as LongVowelMark;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName('Capitalize each word')
			.setDesc(
				'Capitalize the first letter of each space-separated word. Handy for names and titles.',
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.capitalize)
					.setDisabled(!this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.capitalize = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Apostrophe to use')
			.setDesc(
				'Choose which apostrophe form to use. The apostrophe in the output will always be normalized into the selected one.',
			)
			.addDropdown((dropdown) => {
				dropdown.addOption('’', 'Punctuation apostrophe (’)');
				dropdown.addOption("'", "Typewriter apostrophe (')");
				dropdown.addOption('-', 'Hyphen (-)');
				dropdown
					.setValue(this.plugin.settings.apostrophe)
					.setDisabled(!this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.apostrophe = value as Apostrophe;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName('Use t for っ before ch')
			.setDesc('Write t instead of c for っ before ch')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.tBeforeCh)
					.setDisabled(!this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.tBeforeCh = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Use m for ん before b, p, and m')
			.setDesc('Write m instead of n for ん before b, p, and m')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.mBeforeLabial)
					.setDisabled(!this.plugin.settings.customizationEnabled)
					.onChange(async (value) => {
						this.plugin.settings.mBeforeLabial = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
