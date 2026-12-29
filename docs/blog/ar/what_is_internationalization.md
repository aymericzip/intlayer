---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "معنى i18n: ما هو التدويل؟ (مقابل l10n)"
description: "i18n اختصار لكلمة internationalization: الحرف i، ثم 18 حرفًا، ثم n. ما الذي يشمله، وكيف يختلف عن l10n وg11n وt9n، مع أمثلة كود وأخطاء شائعة."
keywords:
  - معنى i18n
  - ماذا يعني اختصار i18n
  - ما هو i18n
  - i18n
  - الفرق بين i18n و l10n
  - l10n
  - التدويل
  - التوطين
  - مدونة
  - تطوير الويب
  - متعدد اللغات
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# معنى i18n: ما هو التدويل وكيف يختلف عن l10n

**i18n** اختصار لكلمة internationalization (التدويل): الحرف الأول i، والحرف الأخير n، والحروف الثمانية عشر بينهما. ويعني بناء البرنامج بحيث يمكن تكييفه مع أي لغة ومنطقة (النصوص، والتواريخ، والأرقام، والعملات، واتجاه النص) دون تغيير الكود.

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## جدول المحتويات

<TOC/>

## ماذا يعني i18n؟

"i18n" اختصار رقمي (numeronym): كلمة تُختصر إلى حرفها الأول، ثم عدد الحروف المحذوفة، ثم حرفها الأخير. يستخدمه المطورون لأن كتابة الكلمة الكاملة طويلة. ومن الاختصارات الشائعة الأخرى l10n (التوطين، localization) وa11y (إمكانية الوصول، accessibility).

عمليًا، يُبقي التطبيق المُدوَّل نصوصه وتنسيقاته خارج الكود. فبدلًا من نص مكتوب مباشرة في الكود (hardcoded):

```jsx
<button>Submit</button>
```

يقرأ المكوّن مفتاحًا، ويحمّل التطبيق القاموس المناسب للغة المستخدم:

```jsx
<button>{t("submit_button")}</button>
```

لإضافة اليابانية، تضيف قاموسًا يابانيًا وتترك المكوّن كما هو.

## i18n مقابل l10n وg11n وt9n

| المصطلح | اختصار لـ                      | ما يشمله                                                                             | مثال                                                        |
| :------ | :----------------------------- | :----------------------------------------------------------------------------------- | :---------------------------------------------------------- |
| i18n    | internationalization (التدويل) | تجهيز الكود لأي لغة: strings مستخرجة، وتنسيق يراعي اللغة، وتخطيط من اليمين إلى اليسار | استبدال `<button>Submit</button>` بـ `t("submit_button")`   |
| l10n    | localization (التوطين)         | تكييف المنتج مع لغة واحدة: نص مترجم، وتنسيقات محلية، وصور، ومحتوى قانوني             | إطلاق النسخة الفرنسية مع "Envoyer" وتواريخ بصيغة يوم/شهر/سنة |
| g11n    | globalization (العولمة)        | الاستراتيجية الشاملة للبيع في عدة أسواق، وتجمع بين i18n وl10n                         | قرار الإطلاق في ألمانيا واليابان، ثم تنفيذ العمل للسوقين      |
| t9n     | translation (الترجمة)          | تحويل النص من لغة إلى أخرى. وهي جزء واحد من l10n                                     | ترجمة "Submit" إلى "Envoyer"                                |

يُنجَز i18n مرة واحدة، غالبًا على يد المطورين. أما l10n فيتكرر مع كل لغة جديدة، وغالبًا على يد المترجمين. تخيّل i18n كبناء سيارة يمكن وضع مقودها على أي من الجانبين، وl10n كنقل المقود إلى اليمين لبيع السيارة في المملكة المتحدة.

## كيف يبدو i18n في الكود

نسخة مبسطة، دون أي مكتبة:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

تحتاج التطبيقات الحقيقية إلى أكثر من ذلك: صيغ الجمع، والتحميل الكسول (lazy loading) لكل صفحة ولكل لغة، ومفاتيح typed، وتوجيه اللغات (routing). هذا ما تتولاه مكتبات i18n. لاختيار مكتبة تناسب الـ stack الخاص بك:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_react_i18n_library.md)
- [Vue وNuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_vue_i18n_library.md)
- [Svelte وSvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next مقابل next-intl مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate مقابل Angular i18n مقابل Transloco مقابل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [كيف تترجم تطبيقك إلى عدة لغات](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_translate_an_app.md)

## ما الذي يجب تدويله؟

1. النصوص: العناوين، ونصوص المحتوى، والأزرار، والـ placeholders.
2. رسائل الخطأ: تصبح "Invalid email address" بالعربية "عنوان البريد الإلكتروني غير صالح".
3. رسائل البريد الإلكتروني والإشعارات: إعادة تعيين كلمة المرور، وتأكيدات الطلبات، وإشعارات push.
4. تسميات إمكانية الوصول: نص `alt` وقيم `aria-label`، حتى تنطق قارئات الشاشة بلغة المستخدم.
5. الأرقام: "1,000.50" في الولايات المتحدة، و"1.000,50" في ألمانيا.
6. العملات: يتغير الرمز وموضعه والفواصل ("$1,000.50" مقابل "1.000,50 €"). أما تحويل المبلغ نفسه فقرار تسعير يقع خارج نطاق i18n.
7. الوحدات: 68°F لمستخدمي الولايات المتحدة، و20°C لمعظم الآخرين.
8. اتجاه النص: العربية والعبرية تُقرآن من اليمين إلى اليسار، لذا يجب أن ينعكس التخطيط.
9. التواريخ والأوقات: "12/25/2026, 3:00 PM" في الولايات المتحدة، و"25/12/2026 15:00" في فرنسا.
10. المناطق الزمنية: ندوة عبر الإنترنت في الساعة 3:00 PM EST تقابل 8:00 PM GMT لمشاهد في لندن.

## لماذا يهم i18n

لا يستطيع من لا يقرأ الإنجليزية استخدام منتجك إلا إذا تحدّث بلغته، كما أن التواريخ والأسعار والوحدات المكتوبة بصيغته المعتادة أسهل في القراءة الصحيحة. ويمكن لمحركات البحث أيضًا ترتيب كل نسخة لغوية في سوقها الخاص، بشرط ضبط عناوين URL ووسوم `hreflang` و`<html lang>` بشكل صحيح. راجع [SEO وi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md) و[دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md).

- [SEO وi18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/internationalization_and_SEO.md)
- [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md)

## تحديات i18n الشائعة

![توضيح لصعوبات i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- الصيانة: كل تغيير في المحتوى يجب أن يصل إلى كل اللغات، وإلا تباعدت النسخ عن بعضها.
- دمج الـ strings: `"Hello, " + username + "!"` ينكسر في اللغات ذات ترتيب الكلمات المختلف. استخدم placeholders مثل `Hello, {username}!`.
- صيغ الجمع: للإنجليزية صيغتان، وللعربية ست صيغ، ولليابانية صيغة واحدة. استخدم ICU MessageFormat أو واجهة الجمع في مكتبتك. راجع [صيغة رسائل ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/icu_message_format.md).
- طول النص: الـ strings الألمانية غالبًا أطول من الإنجليزية، فتفيض الأزرار ذات العرض الثابت.
- الترميز: استخدم UTF-8 في كل مكان، وإلا تحوّلت الكتابات غير اللاتينية إلى رموز مشوّهة.
- تبديل اللغة: يتوقع المستخدمون تغيير اللغة دون إعادة تحميل التطبيق أو تسجيل الدخول من جديد.
- دعم الكتابة من اليمين إلى اليسار: إضافة RTL في مرحلة متأخرة تعني إعادة العمل على التخطيط.
- المعنى الثقافي: الأيقونات والألوان والإيماءات لا تعني الشيء نفسه في كل مكان.

- [صيغة رسائل ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/icu_message_format.md)

## أفضل الممارسات

- خطّط لـ i18n من أول commit. الإضافة لاحقًا تعني مطاردة الـ strings المكتوبة مباشرة في الـ codebase بأكمله.
- استخدم مكتبة. صيغ الجمع والـ interpolation والتنسيق مشكلات محلولة.
- لا تترك أي نص مكتوب مباشرة في المكوّنات. يمكن لقاعدة lint أن تفرض ذلك.
- استخدم واجهات `Intl` للتواريخ والأرقام والعملات والقوائم بدل التنسيق اليدوي. راجع [تنسيق التاريخ والوقت والأرقام](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/date_time_number_formatting_locales.md).
- اكتشف الترجمات المفقودة في CI قبل أن تصل إلى المستخدمين. راجع [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md).
- أعطِ المترجمين السياق: لقطات الشاشة، أو محرر مرئي، أو بيئة معاينة تمنع ترجمات لا تتسع لها الواجهة.

- [تنسيق التاريخ والوقت والأرقام](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/date_time_number_formatting_locales.md)
- [اكتشاف الترجمات المفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/detecting_missing_translations.md)

## ملفات الترجمة مقابل CMS

بالنسبة إلى مدونة أو موقع تسويقي، يتولى نظام إدارة محتوى (CMS) مثل WordPress أو Wix أو Drupal تعدد اللغات عادةً دون إعداد إضافي. أما في تطبيق يحتوي على منطق أعمال، فيكون المحتوى غالبًا في ملفات ترجمة داخل الـ codebase، تديرها مكتبة i18n.

لملفات الترجمة عيب واحد: أي تغيير في المحتوى يتطلب تغييرًا في الكود ونشرًا (deploy) جديدًا. نقل المحتوى إلى headless CMS يحل ذلك، لكنه يأتي بتكاليفه الخاصة:

- لا تدعم كل أنظمة CMS تعدد اللغات جيدًا، فتتراكم الإضافات (plugins) والحلول الالتفافية.
- تُضبط اللغات مرتين، مرة في الـ CMS ومرة في التطبيق.
- يصعب الحفاظ على اتساق المحتوى الموزّع بين الـ CMS والكود.
- خطط الـ CMS المدفوعة وإضافات i18n تكلّف مالًا.

اختر بناءً على من يعدّل المحتوى. إذا كان المطورون، فالملفات في المستودع (repo) كافية. وإذا كان فريق محتوى، فخطّط لـ CMS أو لمحرر متصل بملفات الترجمة.

## الأسئلة الشائعة

<FAQ>

<Question title="ماذا يعني اختصار i18n؟">

Internationalization (التدويل). يحل الرقم "18" محل الحروف الثمانية عشر الواقعة بين "i" الأولى و"n" الأخيرة.

</Question>

<Question title="كيف يُنطق i18n؟">

يُقرأ عادةً "i-eighteen-n". ويكتفي بعض الأشخاص بقول "internationalization".

</Question>

<Question title="ما الفرق بين i18n وl10n؟">

يجهّز i18n الكود لدعم أي لغة. أما l10n (التوطين) فيكيّف المنتج مع لغة محددة، عبر ترجمة النصوص وتطبيق التنسيقات المحلية.

</Question>

<Question title="هل i18n هو نفسه الترجمة؟">

لا. الترجمة (t9n) تخص النص فقط. أما i18n فيشمل أيضًا صيغ الجمع والتواريخ والأرقام والعملات واتجاه النص وبنية الكود التي تجعل كل ذلك قابلًا للتبديل.

</Question>

<Question title="هل يمكن إضافة i18n إلى تطبيق موجود لاحقًا؟">

نعم، لكن ذلك يكلّف أكثر من البدء به: يجب العثور على كل string مكتوب مباشرة في الكود واستخراجه، والتخطيطات المبنية للغة واحدة تحتاج غالبًا إلى إعادة عمل لاستيعاب نصوص أطول أو كتابات من اليمين إلى اليسار.

</Question>

</FAQ>
