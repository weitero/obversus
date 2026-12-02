# Obversus (Obsidian plugin)

Select kana and run **Convert selection to romaji** to replace the selection
with a Latin-letter rendering of the written kana.

Obversus began as a way to write kana names from the _Kojiki_ and _Nihon Shoki_
consistently in romaji for note titles and links. It maps written kana rather
than inferring pronunciation. With a built-in table and long-vowel contraction
enabled, `とうり`, `とおり`, and `とり` become `touri`, `tōri` (or `tôri`), and
`tori`. The first two can sound alike, but their outputs preserve which kana
spelling was used; a pronunciation-based rendering could collapse that
distinction. Historical spellings follow the same principle: in the built-in
tables, `おほ` (as in `おほみかみ`) becomes `oho`, though the modern spelling is
`おお`. Conversion uses the selected table and simple rules. It has no
third-party runtime dependencies or linguistic analyzers.

## About the name

_Obversus_ is Latin for "turned toward" (from _obvertere_) and the source of the
English word _obverse_. It is pronounced ob-VER-sus. The plugin turns your kana
toward the Latin alphabet.

## Installation

### Manual

1. Clone the [repository](https://github.com/weitero/obversus) and build the
   plugin:

    ```sh
    git clone https://github.com/weitero/obversus.git
    cd obversus
    npm install
    npm run build
    ```

2. Copy the generated `main.js` and `manifest.json` into
   `<vault>/.obsidian/plugins/obversus/`.
3. Reload Obsidian, then enable **Obversus** under
   **Settings -> Community plugins**.

## Usage

In **Settings -> Obversus**, choose the **Default conversion table**. The
**Convert selection to romaji** command uses this table. In the note editor,
right-click a kana selection to choose **To romaji -** followed by a table name.
The menu offers Kunrei-shiki (2025), Kunrei-shiki (1954) Table 1, Kunrei-shiki
(1954) Table 2, Nihon-shiki, and Hepburn-style; each entry uses its named table.

To convert a selection in an inline title or property value, assign **Convert
selection to romaji** a hotkey in **Settings -> Hotkeys**. The command palette
may move focus away from the selection.

## Conversion rules

> The Kunrei-shiki (2025) table follows the 2025 Cabinet Notice; the other
> tables follow their named romanization systems. Each table supplies the option
> defaults unless customization is enabled.

- Katakana is normalized to hiragana before lookup. Unmapped characters pass
  through after that normalization. Runs of ASCII and/or full-width spaces
  collapse to one ASCII space.
- `ん` is normally written as `n`; Hepburn-style writes it as `m` before a
  mapped kana whose romaji starts with `b`, `p`, or `m`. A separator is inserted
  before a following kana whose romaji starts with a vowel or `y`. Choose `’`,
  `'`, or `-`; existing apostrophes are normalized to the selected form.
  Hepburn-style defaults to `-`; both options can be customized.
- Before a kana mapped to a consonant, `っ` repeats the first romaji letter (`
ざっし` -> `zasshi`, `にっちょく` -> `nicchoku`). **Use t for っ before ch**
  changes the doubled `c` to `t`; Hepburn-style enables this option. If no
  mapped consonant follows, `っ` is preserved.
- By default, a repeated vowel contracts when the following kana matches the
  preceding romaji vowel (`かあ` -> `kā` or `kâ`). Kunrei-shiki (2025) and
  Hepburn-style use macrons by default; Kunrei-shiki (1954) Table 1,
  Kunrei-shiki (1954) Table 2, and Nihon-shiki use circumflexes. Different-vowel
  sequences such as `とう` and `ていえん` remain `tou` and `teien`.
- By default, a `ー` after converted romaji ending in a vowel contracts in the
  same way (`ラーメン` -> `rāmen` or `râmen`); without a preceding vowel it is
  preserved. When customization is enabled, **Long vowel mark** sets the mark.
- With customization enabled, turning off **Contract long vowels** leaves
  repeated vowels and `ー` uncontracted (`かあさん` -> `kaasan`, `ラーメン` ->
  `raamen`).
- Insert an apostrophe to keep adjacent vowels separate when they would
  otherwise contract: `か’あ` -> `ka’a`. Apostrophes in the input are written
  using the selected separator.
- **Capitalize words** uppercases the first non-whitespace character at the
  beginning and after each whitespace. A standalone lowercase `no` between words
  remains lowercase.
- In the built-in tables, は maps to `ha` and へ to `he`. を maps to `o` in most
  tables and `wo` in Kunrei-shiki (1954) Table 2 and Nihon-shiki. These kana are
  mapped literally, not differently based on sentence context.

## Differences from the 2025 Cabinet Notice

The [2025 Cabinet
Notice](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/94303201_01.pdf)
also gives conventions that depend on sentence or name context. Obversus does
not infer these:

- **Particles:** The Notice writes particles は, へ, and を as `wa`, `e`, and
  `o`. Obversus does not detect particle use: built-in tables map は/へ as
  `ha`/`he`, and を as `o` except in Kunrei-shiki (1954) Table 2 and
  Nihon-shiki, which use `wo`.
- **Names and capitalization:** The Notice says to capitalize proper nouns and
  respect people's and organizations' preferred spellings. Obversus does not
  recognize names or store per-name spellings. **Capitalize words** capitalizes
  after whitespace (except lowercase `no` between words), rather than
  identifying proper nouns; custom kana mappings apply globally.
- **Sentence and word boundaries:** The Notice uses commas and periods as
  delimiters and permits hyphens between parts of compounds. Obversus does not
  detect sentence or compound boundaries; existing punctuation and hyphens pass
  through unchanged.
- **Scope:** The Notice guides writing modern Japanese in general use; it
  excludes specialist fields and sounds used only in foreign words or particular
  regions. Obversus does not identify these contexts; see **Known limits** for
  built-in table coverage.

The Notice writes `ん` as `n`, uses an apostrophe to mark a break, and doubles
`c` before `ch`. **Hepburn-style** instead defaults to `m` before labials, `-`
as the separator after ん, and `t` before `ch`; these options can be customized.

## Known limits

- Inline titles and property values must be editable before they can be
  converted.
- Built-in tables do not cover every kana combination. Some, such as `フェ`, may
  be only partially romanized; add one- or two-kana mappings in **Settings ->
  Custom kana mappings**.

## Sources and notes

The Kunrei-shiki (2025) table is based on the Cabinet notice [ローマ字のつづり
方](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index2.html)
(令和7年内閣告示第4号), published by the Agency for Cultural Affairs.

Kunrei-shiki (1954) Table 1 and Kunrei-shiki (1954) Table 2 are retained for
backward compatibility. Their spellings follow the comparison table (対照表) in
the 2025 notice. The original [1954
notice](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index.html)
was also consulted; it was abolished by the 2025 notice.

The Nihon-shiki and Hepburn-style tables also draw on the Japanese Wikipedia
articles on [Nihon-shiki](https://ja.wikipedia.org/wiki/日本式ローマ字) and
[Hepburn romanization](https://ja.wikipedia.org/wiki/ヘボン式ローマ字), and the
historical [Japanese-English and English-Japanese
Dictionary](https://en.wikisource.org/wiki/A_Japanese-English_and_English-Japanese_Dictionary).
Their source links are noted alongside the table definitions in
[src/tables.ts](./src/tables.ts).

The use of `t` for っ before `ch` and `m` for ん before `b`, `p`, or `m` was
also checked against [ローマ字
表](https://jgrammar.life.coocan.jp/ja/data/rohmaji2.htm).

Obversus is independent and is not made or endorsed by the Agency for Cultural
Affairs. The tables are transcribed and adapted, so errors are possible; check
the linked notices for official guidance.
