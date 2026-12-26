---
name: add-dictionary-words
description: Add words or lesson notes from chat to this project's Hebrew dictionary with Russian, Spanish and US English translations, correcting language errors, completing grammatical forms, updating the UI date, and committing locally. Use for rough or mixed Hebrew/Russian notes intended for inclusion; not for translation-only questions or speaking practice.
---

# Add dictionary words

Turn the user's notes into verified entries in the four `src/data/dictionary.{core,ru,es,en}.json` files. This workflow includes a local commit, unless the user explicitly asks for a draft or no commit. Follow the [project Git rules](../../../AGENTS.md#git-and-deployment).

## Read and interpret

- Work from the repository root. Read the current JSON, its section notes, and relevant existing entries.
- Accept unordered Hebrew, Russian, Spanish or English translations, Russian or Latin phonetic spellings, partial forms, duplicates, and sentences. Identify the intended word, sense, part of speech, and supplied tense from context; retain meaningful expressions as expressions.
- Account for every supplied item as added, merged/already present, or unresolved. Search across all sections and spelling variants before adding a new card. Merge the same lexeme and sense, preserving useful forms and explanations. Identical unvocalized spelling alone is not proof of duplication: שם can mean “name” or “there.”
- Give distinct vocabulary words their own cards even when they share a translation (פה and כאן), a topic (עברית, רוסית, אנגלית), or a family relationship (בן and בת). Keep each noun’s own plural with its singular. Use the dictionary’s existing splits as precedents. If another existing grouping could reasonably go either way, report it for the owner’s decision before splitting it.
- Check the forms and variants inside existing cards, including phrases. A new addressee or plural of an existing expression belongs in its forms table. When splitting an approved pair, preserve the original lesson date and section for both cards, and give each its own default form, localized description, and relevant usage notes.
- If the dictionary already contains the same word in the same sense and the user supplies a different grammatical form, assume the repetition was accidental. Leave the card unchanged and report the word as already present. Add the form to the existing card only if the user explicitly requests that form or it serves a clear learning purpose, such as filling a gap in a required paradigm. If in doubt, ask the user before making any change to that item.
- For standalone nouns, use the lemma without the definite article and omit the article-only variant. Preserve articles in fixed expressions.
- Correct clear errors directly. If several meanings remain plausible after checking context and sources, ask one focused question rather than silently choosing. Continue with independent, unambiguous items and clearly report any deferred items. Do not treat an unanswered question as approval.
- Assign each entry to an existing category according to its intended meaning. Discover current section IDs and localized titles from the JSON, rather than relying on a stored category list. If none fits, propose a category and ask before creating or renaming one.

## Verify language and complete forms

- Check new/corrected spellings, niqqud, stress, and added forms against reliable sources. Prefer [Pealim](https://www.pealim.com/ru/) for inflection and stress, the [Academy of the Hebrew Language](https://hebrew-academy.org.il/) for normative spelling, and established dictionaries for meanings. Open the actual entry and select the matching sense; search results can mix homographs and unrelated inflections.
- Inspect how the source marks stress. Pealim uses bold letters in transcription; extracted plain text may lose this information. Inspect the marked-up page or source HTML when necessary. An automatic vocalizer or unaccented search snippet is not sufficient evidence.
- Preserve valid variants. Explain a useful normative/colloquial distinction in `meaning` instead of silently declaring one variant wrong (for example, גרה: гара́ / conversational га́ра). Verify disagreements before changing existing data.
- For every verb, verify the binyan against the dictionary entry for the intended sense, including verbs without an infinitive. Store its unpointed Hebrew name in the core lexeme’s `binyan` field (פעל, נפעל, פיעל, פועל, הפעיל, הופעל, התפעל). The card displays this field separately. Keep it out of all localized descriptions. Check every verb for a valid binyan and leave the field unset for non-verbs.
- For verbs with an infinitive, use it as the lemma, the first form, and the card default. Give the Russian, Spanish and English meanings in the infinitive.
- Complete both present and past on every verb card. Verify the entry's sense, root, binyan and present forms before using its past table. For example, לשתות (drink) and לבלות (spend time) have homographs. Use the main paradigm and its marked stress, including in the second person plural. Keep verified existing variants, IDs, glosses, and required complements such as ל־.
- For the present, use four forms in order, masculine singular, feminine singular, masculine plural, feminine plural. Omit person. Respect exceptions such as להיות without an ordinary present paradigm and יכול without a usual infinitive.
- For the past, use nine forms in order. Within singular, then plural, use first person, second masculine, second feminine, then third person (separate masculine and feminine singular, one shared plural). Set grammar.kind to `past`, numeric `person` to 1, 2 or 3, and `number` to `singular` or `plural`. Include `gender` only for gender-specific forms. Use IDs such as `past-1-singular`, `past-2-feminine-plural`, and `past-3-plural`. Keep separate forms where unpointed spellings coincide. Verify both spellings and all three pronunciations per variant. Do not invent unattested forms.
- Keep supplied forms on their original card. Future is disabled in the tense grid. Preserve existing examples, without generating a future paradigm. Keep specific lesson forms with their tense and person on the same card. Do not conjugate יש/אין or expand a fixed greeting into verb entries.
- For adjectives and gendered occupations, supply the applicable masculine/feminine singular/plural forms. For ordinary nouns, include grammatical gender and verified plural (or dual) forms where applicable, without fabricating a gender counterpart or a plural for a mass noun. Keep these in the current entry fields and label exceptions. Avoid adding unrelated vocabulary or full conjugations in every tense.
- Separate forms added for grammatical completeness from what the user actually supplied; do not claim the supplementary forms appeared in a lesson or were memorized.
- If a required spelling, vocalization, or intended meaning cannot be verified, defer that item and explain the gap. Do not invent niqqud to make the batch look complete, and do not erase existing valid information.

## Edit the JSON

Use schema version 3; read [the data architecture](../../../docs/dictionary-data.md). Core lesson cards in `sections[].entries` own the permanent ID, date and ordered `items`. Each localization file owns `entries[entryId].meaning`, `sections[sectionId].title/note`, and `intro`. Localized forms live in `lexemes[lexemeId].forms[formId]`, with optional `gloss` and a `pronunciations` array aligned by index with the core form’s `variants`. Each item references a key in `lexemes` and a valid `defaultFormId`. Reuse an existing lexeme for the same word and sense. Each lexeme owns its lemma, part of speech and forms. Give each form a stable ID, structured grammar, and at least one variant. Put each spelling in the core variant and its paired pronunciations at the same index in each localization’s pronunciation array. Update all three arrays whenever variants are added, removed, or reordered. Use the grammar keys supported in `src/localization/grammar.ts`; supply all three language labels for new keys. Fixed idioms take one conventional form. Preserve meaningful changes of addressee in productive phrases. When adding another tense to an existing word, append its forms to the same lexeme.

- `id`: unique permanent entry ID. Follow the existing `word-NNN` pattern, choose the next unused number, and never renumber existing entries or derive IDs from translated text. Section IDs are also permanent.
- `addedAt`: set this once when creating a card, using the user’s current local date (`YYYY-MM-DD`, currently `Asia/Jerusalem`). Keep the existing value when correcting a card, adding forms or translations, or merging new notes into it.
- `root`: for an expandable card teaching one Hebrew word, check an online dictionary such as Pealim for that word and sense. Store the Hebrew radicals on the lexeme, separated by maqaf (e.g. כ־ת־ב). Use `null` when no root can be verified. Omit the field entirely for multiword expressions and cards grouping several words. When splitting a card, verify each resulting word’s root separately.
- `hebrew`: ordinary modern spelling without niqqud.
- `hebrewWithNiqqud`: optional verified vocalized spelling. Omit it when the vocalization is unknown. Write and verify this independently: full unvocalized spelling can contain letters absent from vocalized spelling.
- `dictionary.ru.json`: `lexemes[lexemeId].forms[formId].pronunciations[]`: approximate Russian transcription, aligned with the Hebrew forms. Mark stress with combining acute U+0301 on the stressed vowel of each multisyllabic word, including transcription inside `meaning`. Use Latin `h` for pronounced ה and `х` for ח or fricative כ/ך. Do not pronounce a silent final ה.
- `dictionary.ru.json`: `entries[entryId].meaning`: Give the default Russian meaning, distinct senses, and useful examples or usage notes. In all locales, put translations specific to an inflected form in its localized row gloss rather than listing a paradigm in the card description.

- `dictionary.es.json`: `entries[entryId].meaning`: neutral Spanish translation and all useful grammatical notes/examples. Explain Hebrew gender/number distinctions even where Spanish forms coincide. Keep Hebrew examples unchanged and render phonetic explanations in the approved Latin convention.
- `dictionary.es.json`: `lexemes[lexemeId].forms[formId].pronunciations[]`: reviewed Latin pronunciation, aligned with the same Hebrew forms and stress as Russian. Read [the project phonetics guide](../../../docs/student-latin-phonetics.md), especially its confirmed decisions and approved implementation policy. Use х → ch, ц → z, з and с → s, pronounced h → h, в → v, й → y, ш → sh. Preserve stress and separators; review я/ю/ё and soft/hard signs using Hebrew pronunciation. Do not substitute standard Spanish transliteration conventions. Ask about unestablished borrowed sounds if encountered.
- `dictionary.en.json`: use US English for meanings, examples, notes and glosses. Apply the pronunciation rules below to each variant.
- `ru`, `es` and `en` translations are required for every entry. Each localization uses `sections[sectionId].title` and `.note`; introductory pronunciation guidance uses its top-level `intro`. Update all three languages whenever a meaning, explanation, or grammatical form changes. Do not fill missing Spanish with Russian fallback text.

Preserve section order, unrelated entries, Unicode, and the existing JSON formatting. Do not reformat the entire dictionary. If a batch only repeats existing content and adds no information, leave the file and date unchanged and do not create an empty commit.

## US English pronunciation respelling

Use these rules when preparing English pronunciation data or quoting a pronunciation in English notes. Keep Russian and Spanish conventions unchanged.

### Start from the sounds

- Verify the contemporary Israeli pronunciation and stress of each Hebrew form and variant for the intended sense. Cross-check Russian and Spanish for alignment. Neither is a lossless source for conversion (Spanish `s` can represent either /s/ or /z/).
- Write only heard sounds. Include a pronounced shva as `eh`, omit a silent one, and omit silent final ה. Write `h` for pronounced ה. For א and ע, preserve separate vowel syllables and any break that affects the syllable division. Do not insert a consonant or apostrophe for a glottal stop.
- Use one canonical respelling per verified pronunciation. Keep genuine spoken variants aligned with the corresponding core variants. Do not add alternate transliterations such as `shalom` for search, generate aliases, or introduce English-specific search logic.

### Spell the sounds

Use the following units consistently, even in unstressed syllables and before final consonants. The US English cues are approximate. Keep vowels short and steady. The `h` in `ah`, `eh`, or `oh` is part of the vowel spelling.

| Sound | Write | US English cue              |
| ----- | ----- | --------------------------- |
| /a/   | `ah`  | father                      |
| /e/   | `eh`  | bed                         |
| /i/   | `ee`  | see                         |
| /o/   | `oh`  | go, without the final glide |
| /u/   | `oo`  | food                        |

- Use `b d f k l m n p s t v z` as in English. Use `g` as in **go** even before `ee` or `eh`, `y` as in **yes**, and `r` for Israeli resh. Use `k` for both כּ and ק, `v` for both ב without dagesh and consonantal ו, and `s` for both ס and שׂ. Keep ז as `z`.
- Use `kh` for ח and fricative כ/ך (the sound in Scottish **loch**), `sh` for שׁ (**shoe**), and `ts` for צ/ץ (**cats**). For borrowed sounds use `ch` (**chair**), `j` (**job**), `zh` (**vision**), and `w` (**we**). Keep each sound unit intact. A sequence of separate /t/ and /s/ sounds can split across syllables.
- For a glide within one syllable use `eye` for /aj/ (eye), `ay` for /ej/ (day), `oy` for /oj/ (boy), `ooy` for /uj/ (oo followed by y), and `ow` for /aw/ (now). Before another vowel, assign a single intervening /j/ to the next syllable as `y`, as in `MAH-yeem`. For two separately pronounced vowels use two syllables, as in `meh-OHD`. Verify uncertain sounds before introducing any new spelling.

### Divide syllables and mark stress

1. Work word by word in spoken order. Keep initial and final consonant clusters intact. Never insert a vowel to make a cluster easier to read.
2. Between two vowel nuclei, place a single consonant with the following vowel. For a cluster, put the last consonant sound with the following vowel and keep the rest with the preceding vowel (`meesh-pah-KHAH`, `leh-heet-rah-OHT`). A verified intervening glottal break takes precedence. With no consonant between two nuclei, split directly between them (`sheh-eh-LAH`).
3. Join syllables with one ASCII hyphen and words with one space. Preserve meaningful punctuation, including question marks and a trailing hyphen on an incomplete prefix such as `leh-`. Do not add extra hyphens for morphemes inside a word.
4. Uppercase the entire stressed syllable of each multisyllabic word, including its consonants. Lowercase all other syllables, standalone monosyllables, and isolated unstressed prefixes. Use no accent marks or sentence-initial capitalization.
5. Read the result back against the source. Check the vowel count, syllable boundaries, stress, and variant order. Reuse the same spelling in explanations and form rows. Defer unverified stress or pronunciation under the language verification rules above.

### Reference examples

| Meaning                   | Hebrew   | Respelling         |
| ------------------------- | -------- | ------------------ |
| Hello                     | שלום     | `shah-LOHM`        |
| Thank you very much       | תודה רבה | `toh-DAH rah-BAH`  |
| Good morning              | בוקר טוב | `BOH-kehr tohv`    |
| Goodbye                   | להתראות  | `leh-heet-rah-OHT` |
| Family                    | משפחה    | `meesh-pah-KHAH`   |
| Excellent                 | מצוין    | `meh-tsoo-YAHN`    |
| Want (masculine singular) | רוצה     | `roh-TSEH`         |
| Want (feminine singular)  | רוצה     | `roh-TSAH`         |
| Food                      | אוכל     | `OH-khehl`         |
| Eats (masculine singular) | אוכל     | `oh-KHEHL`         |
| Water                     | מים      | `MAH-yeem`         |
| Question                  | שאלה     | `sheh-eh-LAH`      |
| Where?                    | איפה?    | `AY-foh?`          |
| My name                   | שמי      | `shmee`            |

## Update the UI's “last update” caption

The caption is data-driven. Update it as part of every actual dictionary-content change:

1. Set the top-level `updatedAt` in `src/data/dictionary.core.json` to the actual update date in `YYYY-MM-DD`, using the user's local date (currently `Asia/Jerusalem`). Use the current session date, not a date copied from an example, the lesson date, or deployment time. Several changes on the same local day legitimately retain the same date.
2. Verify the current data path: `src/hooks/useDictionary.ts` passes `data.core.updatedAt` and the selected locale to `formatUpdatedDate` in `src/helpers/dictionary.ts`; `src/App.tsx` passes the resulting `updated` prop to `src/components/DictionaryResults.tsx`.
3. `DictionaryResults` renders `messages.records(total, updated)` in `.results-meta`. The catalogs in `src/localization/catalogs.ts` supply the Russian/Spanish/English wording. The date helper uses `Intl.DateTimeFormat(locale, ...)`. Its UTC parsing/formatting preserves the calendar date already selected for the user; do not change it to host-local date arithmetic.
4. Verify the actual rendered caption locally, using a browser or a React rendering test: switch among Russian, Spanish and English and confirm the new calendar date in all three languages and the same current number of dictionary entries. The total counts cards/entries, not individual forms. Do not hard-code a date, change the caption text, or add a second date field. If the implementation has moved, trace the same data flow in the current source.
5. A local change and commit update the caption in the new local build. They do not update the deployed website or an already-open installed app. Do not deploy or push merely to make the public caption change.

## Validate and commit

- Parse the final JSON. Review the diff against the baseline and account for every input item. Check new entries' stable IDs, categories, all three translations, Hebrew with/without niqqud, stress, per-variant pronunciations and default-form references, duplicate handling, and retained meanings. Check four present and nine past forms per affected verb, allowing documented exceptions. Check the grid and search by inflected forms.
- Run `git diff --check` and `npm run check` (formatting, lint, tests, and production build). Verify the rendered update caption as described above. Automated checks cannot certify linguistic correctness; report source-verification limits separately.
- Fix failures introduced by this update. If verification remains blocked or fails for an unrelated reason, report the specific limitation and leave the edits uncommitted rather than bypassing checks or changing application behavior without authorization.
- Review the dictionary diff and stage the verified dictionary changes, normally the four `src/data/dictionary.{core,ru,es,en}.json` files.
- The user's requested dictionary-addition workflow authorizes the local commit; no routine extra confirmation is required. Create a descriptive commit, inspect its actual contents, and report its hash. Do not amend an earlier commit. If nothing changed, report that instead.

## Report in chat

List additions with their categories and supplied/completed forms, meaningful before/after corrections, duplicates merged or already present, and unresolved items. Link the sources supporting corrections or non-obvious forms; do not claim blanket independent verification. State the `updatedAt` value, caption verification result, checks run, and commit hash (or why no commit was made). Explicitly say whether anything was pushed.
