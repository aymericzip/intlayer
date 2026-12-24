For docs:

- Should focus on final user point of view. Avoid mention of internal intlayer subtleties
- To add docs in website navbar, list it in `apps/website/src/components/DocPage/docData.content.ts`

For blogs:

- Should looks human written, keep everything concise as possible
- Should avoid commercial positioning
- No backlinks to competitor websites. Name them in plain text or use github project url
- For blogs, list it in `apps/website/src/components/BlogPage/blogData.content.ts`
- Write the English first, run the humanizer skills available, and get it validated before translating

For both:

- Keep everything concise as possible
- Don't use '—' char, replace it by ',' to '.'
- Reuse the front-matter format to seo and website indexation.
- All title, description and h1 should be studied for best SEO indexation
- Always update `updatedAt` in front-matter after update
- Update `history` in front-matter only if the package API change
- Add <TOC> for long posts
- <Tabs>, <Step>, <Accordion>, <FAQ> where pertinent
- `<StudioView page="projects#access-keys" highlight="create" />` shows an interactive Studio page. Prefer it to a screenshot of Studio. Pages and highlights are listed in `apps/website/src/components/DocPage/StudioView/studioPages.ts`
- Links between docs should be like (`https://github.com/aymericzip/intlayer/blob/main/docs/.../.md`, no `./.../.md`, no `https://intlayer.org/...`)
- Avoid '---' to separate sections
- Add links to other benchmarks docs and links to other docs, compat adapters etc where possible
- For translations check `docs/tools/prompts/CUSTOM_INSTRUCTIONS.md`
- Avoid distraction. Go straight to the point. Avoid long blog. Don't hesitate to remove part that are not relevant, duplicated, obsolete, or too verbose for the user

Doc are multilingual.

- ENGLISH
- SPANISH
- RUSSIAN
- JAPANESE
- FRENCH
- KOREAN
- CHINESE
- GERMAN
- ARABIC
- ITALIAN
- ENGLISH_UNITED_KINGDOM
- PORTUGUESE
- HINDI
- TURKISH
- POLISH
- INDONESIAN
- VIETNAMESE
- UKRAINIAN
- HEBREW_ISRAEL

Structure:

- `docs/docs/{locale}/**/*.md`
- `docs/blog/{locale}/**/*.md`
- `docs/frequent_questions/{locale}/**/*.md`
- `docs/legal/{locale}/**/*.md`

If not explicitly mentioned, never use AI generation for translations using the scripts `translate` or `review` + `MODE = 'apply'`. Those will consume extra token no included in the plan. But you can use `review` + `MODE = 'synthesis' | 'synthesis'` to validate the doc consistency.
If not mentioned, you should iterate doc by doc and translate manually each doc for each locale without using script.

Translation quality:

- Keep the anglicisms devs actually say in that language: strings, patch, hash/hasher, codebase, wrapper, provider, build, fix, merge, Disclaimer (e.g. FR "strings" not "chaînes", "codebase" not "base de code"). Keep native words only where they are the normal dev usage (JA 文字列, RU строки)
- When swapping a term, fix the grammar around it (gender, case, suffixes): ES "cada string enviado", HE "כל סטרינג נשלח", TR "patch'leniyor", PL "stringów"
- Match the register and number format already used in the file (tu/vous, du/Sie, "27 M$" vs "US$ 27 milhões")
- Keep the same choice across the whole post, not only in the part you edited
