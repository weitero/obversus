# Tsuzuri (Obsidian plugin)

[![Latest release](https://img.shields.io/github/v/release/weitero/tsuzuri?label=latest%20release)](https://github.com/weitero/tsuzuri/releases/latest)
![Minimum Obsidian version](https://img.shields.io/badge/Obsidian-1.13.0%2B-7C3AED?logo=obsidian&logoColor=white)
[![Build and lint](https://github.com/weitero/tsuzuri/actions/workflows/lint.yml/badge.svg)](https://github.com/weitero/tsuzuri/actions/workflows/lint.yml)
[![License](https://img.shields.io/github/license/weitero/tsuzuri)](https://github.com/weitero/tsuzuri/blob/master/LICENSE)

Select kana and run **Convert selection to romaji** to replace the selection
with a Latin-letter rendering of the written kana.

Tsuzuri began as a way to write kana names from the _Kojiki_ and _Nihon Shoki_
consistently in romaji for note titles and links. It maps written kana rather
than inferring pronunciation, as the [examples below](#examples) illustrate.
Romanization uses the selected table and simple rules, with no third-party
runtime dependencies or linguistic analyzers.

## Examples

- With long-vowel contraction enabled under Kunrei-shiki (2025), とうり becomes
  touri, とおり becomes tōri, and とり becomes tori. Only とおり contracts here;
  with customization enabled and contraction off, it becomes toori.
- Historical spellings are mapped literally: おほ (as in おほみかみ) becomes
  oho, while the modern spelling おお is romanized differently.

## Privacy

Tsuzuri converts text locally and does not send your notes or other vault data
anywhere.

## Installation

### Manual

1. Clone the [repository](https://github.com/weitero/tsuzuri) and build the
   plugin:

    ```sh
    git clone https://github.com/weitero/tsuzuri.git
    cd tsuzuri
    npm install
    npm run build
    ```

2. Copy the generated `main.js` and `manifest.json` into
   `<vault>/.obsidian/plugins/tsuzuri/`.
3. Reload Obsidian, then enable **Tsuzuri** under **Settings -> Community
   plugins**.

### BRAT (beta)

1. Install and enable BRAT from **Settings -> Community plugins**.
2. Open the command palette and run **BRAT: Add a beta plugin for testing**.
3. Enter `weitero/tsuzuri` and select **Add Plugin**.
4. After BRAT confirms installation, refresh the community plugins list if
   needed, then enable **Tsuzuri**.

## Usage

In **Settings -> Tsuzuri**, choose the **Default conversion table**. **Convert
selection to romaji** uses this table and is available for selections in the
note editor, inline titles, and property values. For inline titles and
properties, assign the command a hotkey in **Settings -> Hotkeys**; the command
palette may move focus away from the selection.

The context menu is available only in the note editor. Open it on a kana
selection to choose **To romaji -** followed by a table name:

- Kunrei-shiki (2025)
- Kunrei-shiki (1954) Table 1
- Kunrei-shiki (1954) Table 2
- Nihon-shiki
- Hepburn-style

Each menu entry uses its named table.

## Plugin-specific romanization rules

1. Katakana are normalized to hiragana before romanization. Characters without a
   table entry then remain unchanged.
2. Tsuzuri inserts an apostrophe after ん when the next kana's romanization
   starts with a vowel or y. It uses U+2019 (’) by default, as in the 2025
   Cabinet Notice. To use U+0027 ('), enable customization and select it under
   **Settings -> Tsuzuri -> Separator after ん**. Existing U+2019 (’) and U+0027
   (') apostrophes in the result are also normalized to the selected form.
3. If っ cannot be used to double the initial consonant of the following kana,
   it remains unchanged.
4. **Contract long vowels** is on by default. Matching consecutive vowels and
   the katakana long-vowel mark ー contract to one marked vowel. The default
   mark is a macron for Kunrei-shiki (2025) and Hepburn-style, and a circumflex
   for the other tables. With customization enabled, change the mark under
   **Long vowel mark** or turn off contraction to keep the vowels expanded.
   Different vowels do not contract. If ー has no preceding vowel to lengthen,
   it remains unchanged. Customization also lets you use t instead of c for っ
   before ch, and m instead of n for ん before b, p, or m.
5. Any unchanged character between vowels prevents contraction.
6. Leading and trailing spaces are trimmed, and runs of ASCII and full-width
   spaces collapse into one ASCII space. Runs of U+FF0D (－) and U+002D (-)
   collapse into one U+002D (-).
7. Capitalization is off by default. With customization enabled, choose
   proper-name style, first character only, or lowercase.

## Known limits

- Inline titles and property values must be editable before they can be
  romanized.
- Built-in tables do not cover every kana combination. Some, such as フェ, may
  be only partially romanized. Custom kana mappings override matching entries in
  every table; add one- or two-kana mappings in **Settings -> Custom kana
  mappings**.

## Sources

- Agency for Cultural Affairs, [ローマ字のつづり方（令和7年12月22日内閣告示）](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index2.html)
- Agency for Cultural Affairs, [【旧】ローマ字のつづり方](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index.html)
- Japanese Wikipedia: [日本式ローマ字](https://ja.wikipedia.org/wiki/日本式ローマ字) and [ヘボン式ローマ字](https://ja.wikipedia.org/wiki/ヘボン式ローマ字)
- [A Japanese-English and English-Japanese Dictionary, Seventh Edition](https://en.wikisource.org/wiki/A_Japanese-English_and_English-Japanese_Dictionary)
- [各種ローマ字表の比較](https://jgrammar.life.coocan.jp/ja/data/rohmaji2.htm)

Tsuzuri is independent and is not made or endorsed by the Agency for Cultural
Affairs. The tables are transcribed and adapted, so errors are possible.

## License

Tsuzuri is licensed under the [MIT License](./LICENSE).
