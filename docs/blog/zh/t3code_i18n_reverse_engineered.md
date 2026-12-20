---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "T3 Code 的 i18n：首个像素出现前已加载 370 KB"
description: "T3 Code 声称性能是它绝不妥协的一点。然后它上线了多语言支持。我拆开了生产环境的打包产物：法语用户在首个像素出现之前要加载 370 KB 的 i18n 内容，63% 的语言包属于他们还没打开的页面，每个字符串都发送了两遍，对库的调用多达 18,000 次，还有一条没人提过的投资人关联。"
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - 国际化
  - i18n
  - 包体积
  - 博客
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# 我们逆向了 T3 Code 的 i18n：质量不再只是一句承诺

不到一周前，所有人都在关注 T3 Code 的遥测（[这里有一份不错的总结](https://news.sulat.com/2026/11/25/t3-code-telemetry/)）。T3 Code 是 Theo Browne 开源的编程智能体应用。遥测问题关乎数据离开你的机器，所以我也钻进了代码里。这篇文章要讲的是进来的数据。

11 月 12 日，T3 Code 合并了 [#31313](https://github.com/pingdotgg/t3code/pull/31313) 和 [#33169](https://github.com/pingdotgg/t3code/pull/33169)，支持多语言：网页端、桌面端和移动端。两周后：10 种语言，10,298 个字符串。我构建了生产环境的打包产物，并把它们拆开来看。

<iframe title="我们逆向了 T3 Code 的 i18n：质量不再只是一句承诺" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

法语用户得到的是：

- 在首个像素出现之前就要加载 **370 KB** gzip 压缩后的 i18n 内容：39 KB 的运行时加上 331 KB 的语言包。
- 其中**超过一半**属于他们还没打开的页面。
- **每个字符串两份**：一份英语，一份法语。
- **38 KB** 的 i18n 运行时，是 react-i18next 的两倍，英语用户也不例外。
- 一个 `<T>` 组件在渲染时会遍历、序列化、哈希并重建它的 JSX：成本是普通 JSX 的**约 29 倍**。此外，两周内还对库的编译产物手写了**三个补丁**，只为阻止其他调用在每次渲染时重新哈希、重新解析字符串。
- 整个代码库对该库有 **18,000 次调用**，以一个哈希作为键，而有人修正一个拼写错误就会让这个哈希失效。
- 在移动端，每个安装包里都带着**全部九种语言**（3.6 MB 字节码）。没那么夸张，但依然是无用的负担。

Theo 也是这个库背后那家公司的投资人之一。后面我会讲到。

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> T3 Code 的 `AGENTS.md`，“Performance without compromise”一节

[![T3 Code 的 AGENTS.md（已高亮）：“the things we can never compromise on”、“2. Performance without compromise”、“We have not, and we're proud of the performance of T3 Code”、“Make sure all changes are considerate of performance impact”](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

把这句话写进仓库，口气不小。性能就在 T3 Code“绝不妥协”的清单上。所以我就按它说的来验证。

Theo 还在同一个文件里留下了一条规则：

[![T3 Code 的 AGENTS.md 中 Theo 的留言（已高亮）：Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

三思而后行（measure twice, cut once）。那我们就来测量。

> **声明：** 我开发了 [Intlayer](https://intlayer.org)，一个与之竞争的 i18n 库。请把这篇文章当作一份竞品说明来读，而不是中立的评测。

<TOC/>

## T3 Code 选择的库：GT

T3 Code 选用了 [General Translation](https://github.com/generaltranslation/gt)（GT）：网页端和桌面端用 `gt-react`，移动端用 `gt-react-native`。

GT 与其说是一个库，不如说是一家公司。SDK 采用 MIT 许可证，免费使用。赚钱的地方在 AI 翻译：`gt translate` 把你的字符串发送到 GT 的服务器，再从 GT 的 CDN 提供回来。SDK 只是入口。

它的卖点是“无需键名”：英文文本_本身_就是键。你用 `<T>` 包裹 JSX，用 `gt()` 包裹字符串，用 `msg()` 包裹常量：

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

然后 `gt generate` 会对每个英文字符串做哈希，并为每种语言写出一个大的语言包，以该哈希为键：

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code 根本没有使用 GT 的翻译服务。_“There is no GT cloud”_，它自己的 i18n 指南里这样写道。团队把翻译直接写进 JSON。讲到锁定问题时会再提到这一点。

## #1 运行时：38 KB，人人买单

运行时会在每次页面加载时发送给每一位用户。i18n 库要检测语言、加载对应的翻译、在缺失时回退，并格式化复数、日期和数字。主流的库只需 **5 到 20 KB gzip**。

GT 在 T3 Code 的启动路径上放了七个包：**117 KB minified，gzip 后约 39 KB**。英语用户也不例外。

| 包                               | Minified |
| -------------------------------- | -------: |
| `@generaltranslation/react-core` |  23.4 KB |
| `gt-i18n`                        |  23.4 KB |
| `@generaltranslation/icu`        |  20.1 KB |
| `generaltranslation`             |  16.2 KB |
| `@generaltranslation/format`     |  15.9 KB |
| `@generaltranslation/api`        |  12.4 KB |
| `gt-react`                       |   5.7 KB |

`@generaltranslation/api` 是 GT 云服务的客户端，连接端点都包含在内。T3 Code 并不使用这个云服务，客户端却照样在启动时加载。

这是基准测试中最重的运行时：react-i18next 的两倍，Lingui 的十多倍。

[![仅 i18n 库本身的运行时成本（gzip）](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### 文本比库更重

更大的库不一定更完整。而且库本身很少是最重的部分。

拿任何一个应用来说。一个典型的 i18n 库大约 20 KB。一个页面上显示的文本，大约 30 KB。现在把同样的文本按每种语言叠加起来：英语 30，法语 30，西班牙语 30，依此类推。体积就是这样叠出来的。

在 T3 Code 里，差距更大：39 KB 的库，对应 331 KB 的法语文本。请记住这一点，下一节会用到。

### 团队是知道的

团队是知情的。最初的 PR 里给出了数字：

[![T3 Code PR #31313："gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

他们测量过，也接受了。没问题。语言包则是另一回事。

## #2 语言包：首个像素之前的 331 KB

同一个 PR 也测量了语言包：_“loaded with a lazy `import()` per locale (3.6 kB each)”_。在当时确实如此，那时只有设置页面被翻译了。

两周、10,000 个字符串之后，每种语言是一个 **705 KB 到 1.16 MB** 的分块。法语是 **842 KB 原始大小，gzip 后 331 KB**。在包分析器里你不可能错过它们：那十个巨大的色块（红色框出）不是功能，而是语言。

![T3 Code 网页端构建的树状图，十个语言包已框出](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

而且在语言包加载完之前，应用什么都不会渲染：

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // 链式调用，使设置通常已完成水合；英语无需加载分块即可就绪。
  router.load().then(whenLocaleReady),
]);
```

出发点是好的：没人想看到英文一闪而过。但在第一帧之前，英语用户要下载 39 KB 的 i18n。法语用户：**370 KB**。

![首次绘制前下载的 i18n JavaScript，网页应用（gzip）](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

对法语用户来说，这意味着在第一帧之前 **gzip 后的 JavaScript 增加了 18%**。

在桌面端，Electron 从磁盘读取，所以没人察觉。在网页端，人人都会察觉：app.t3.codes，以及所有通过 Tailscale 或 T3 Connect 隧道连接到 T3 服务器的浏览器，项目称之为“核心功能”。往往还是在手机上，走的是网络。

### 其中 63% 属于其他页面

那么这 331 KB 里到底有什么？我把 10,298 个法语条目逐一与包含其英文源文本的 JavaScript 分块进行了匹配：

![谁需要 T3 Code 法语语言包中的 10,298 个字符串？](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**启动时只用到 35%。63% 属于你还没打开的页面**：线程视图（1,014 个字符串）、面板布局控件（630）、连接设置（510）、“添加提供方”对话框（392）……另有 177 个字符串客户端根本没用到。

公平地说，许多应用框架会在你悬停链接时就预加载页面。T3 Code 的路由（TanStack Router，设置了 `defaultPreload: "intent"`）对路由分块就是这么做的，设置侧边栏也以同样方式预加载各个分区。所以即使文本按页面拆分，你也会提前下载其中一部分，不过是在第一帧之后于后台进行，而且只针对你指向的页面。而这里，全部内容都阻塞首次绘制。

这就是每种语言一个语言包的症结。它是一个巨大的全局存储，接入了每一个组件。每个 `<T>` 和 `gt()` 都从同一个对象读取，所以没有哪个页面能只加载自己的文本。要显示一个页面，你得把它们全部加载。

### 一月份就有人提醒过他们

早在一月，Theo 发推说 General Translation 让国际化从“f\*\*\* this”变成了“trivial”。我们回复说，这种魔法是有代价的：一个庞大的 JSON 文件，在每个页面上加载。

[![Theo 2026 年 1 月称赞 General Translation 的推文串、我们关于每个页面都加载 JSON 的回复，以及 GT 的回答](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

GT 的回答：_“Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!”_

英语页面零 JSON 加载。没错。在优化翻译页面上下了很多功夫？十个月后，法语用户在首个像素之前仍要下载 331 KB。

### 每个字符串，两遍

GT 在运行时通过对英文做哈希来查找翻译。所以英文也必须一并发送：

```tsx
// 组件里包含的内容（英语，在 JS 内部）：
<button>{gt("Discard draft")}</button>

// 运行时做的事：hash("Discard draft") → "4bcfa3b9…" → 在 fr.json 中查找
<button>Abandonner le brouillon</button>
```

法语用户把每个字符串下载了两遍：一遍是组件里的英语，一遍是语言包里的法语。

![内容 vs 库 vs ICU 解析器，网页端启动（gzip）](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

启动时，所有人都要加载 **39 KB 的英语**（原始 162 KB）。在此之上还有 **331 KB 的法语**。相比之下，库的其余部分加起来只有 32 KB。体积主要来自内容。

## #3 每次渲染都要打补丁

体积并不是唯一的成本。采用 GT 十二天后，一个性能 PR（[#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f)，“thread switches paint the timeline in their first frame”）不得不去给 GT 编译后的 `dist/` 文件打补丁。补丁里的注释说明了原因。

在 `patches/gt-i18n@1.0.40.patch` 中：

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

在 `patches/@generaltranslation__format@0.1.9.patch` 中：

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

在打补丁之前，GT 每次渲染都要做哈希、解析和校验。（第四个补丁来自 [#38982](https://github.com/pingdotgg/t3code/pull/38982)，修复的是 `gt-react-native` 在 Android 上的语言设置器。）

这些补丁被固定在精确版本上，而 GT 的发布速度很快：**自 2024 年 7 月以来 `gt-react` 有 694 个版本**，最近一个月就有 20 个，v12 已处于预发布阶段。每次升级，都得有人手工重做一遍补丁。

### `<T>` 渲染时做了什么

渲染 `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` 时，组件会：

<Steps spacing="xs">
<Step number={1} title="遍历">

遍历你传给它的 JSX 树。

</Step>
<Step number={2} title="序列化">

把它序列化为 JSON（`["Clone ", { k: "repo" }, …]`）。

</Step>
<Step number={3} title="哈希">

对该 JSON 做哈希（除非传入了预先计算好的 `$_hash`）。

</Step>
<Step number={4} title="查找">

在语言包中查找该哈希。

</Step>
<Step number={5} title="重建">

用 `cloneElement` 重建一份翻译后的元素副本。

</Step>
</Steps>

每当它的 children 发生变化，就来一遍。

我做了基准测试：用 `react-dom/server` 渲染 2,000 个段落，两种方式的法语输出完全相同。

![渲染 2,000 个翻译段落：普通 JSX 1.1 ms vs T 组件 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

每个 `<T>` 大约 **16 µs，接近普通 JSX 的 30 倍**。这并不算灾难：`<T>` 会根据语言、参数和 children 做记忆化，T3 Code 使用 React Compiler 构建，能跳过其中一部分，应用依然可用。这是一个上限：首次渲染，或 children 发生变化的重新渲染。

Intlayer、Paraglide 和 i18next 都省掉了这些工作：你事先声明内容，组件直接读取，既不遍历树，也不做哈希。

### ICU：是标准，但很重

为什么需要解析器？语言包只是 JSON：只有文本，没有逻辑。必须有东西把 `{count, plural, one {# file} other {# files}}` 这样写的复数形式转换成 SDK 能执行的东西，`t.myKey({ count: 2 })` 才能返回“2 files”。这就是解析器的作用：在消息格式和 SDK 的逻辑之间架起桥梁。

这些消息背后的解析器是 ICU MessageFormat。没错，ICU 成了标准。但它很重：在 T3 Code 的构建中，`@generaltranslation/icu` 约为 **7 KB gzip**（20 KB minified）。而且它是为 Java 和 C（ICU4J、ICU4C）设计的，不是为那些要把代码发送到世界各地网络上的 JavaScript 应用设计的。很重，而且不一定高效：正因如此，其他几个库（i18next、vue-i18n、Paraglide、Intlayer）选择了自己的消息格式。我另外写过一篇文章：

- [ICU 不适合客户端 JavaScript](https://intlayer.org/blog/why-icu-is-not-made-for-js)

当一个团队需要在两周内打三个补丁，才能阻止自己的 i18n 库烧 CPU 时，问题出在库的设计上。

## 移动端：口袋里的九种语言（基本上还能接受）

在移动端，语言包是“按需 require”的：

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// 按需 require：Metro 会在启动时运行每个静态导入的模块，而实际只会用到
// 一种语言的语言包。
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …另外 7 种
};
```

惰性 `require()` 推迟了它们_运行_的时间，但它们照样会被_打包进去_：Metro 不做代码分割，所以全部九个语言包都在应用里。

![T3 Code iOS 包内的翻译语言包](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **JavaScript 包的 21.7%**（22.4 MB 中的 4.86 MB）是翻译。
- 以 Hermes 字节码计，**增加 3.61 MB**（28.53 → 32.14 MB）。我分别在带翻译和不带翻译的情况下构建，加以验证。
- 英语用户一个字都不会读到。其他人只会读到九分之一。

在移动端，这只是个小问题。应用只安装一次，所有内容都已经在设备上，所以没有任何东西阻塞第一帧，切换语言也是瞬时的。按页面惰性加载也不会有太大改变，因为 Metro 反正只发布一个包。

唯一真正的成本是体积：每次安装多 3.6 MB，每次空中更新（`expo-updates`，`frequentUpdates: true`）也是如此。烦人，但算不上丑闻。很多多语言移动应用都有同样的问题。

一种解决办法：**让用户在应用内下载所需语言，并存储在本地**。

然后是 Hermes，它缺少 `Intl.Locale`、`Intl.DisplayNames` 和 `Intl.PluralRules`。GT 需要它们，于是 FormatJS 的 polyfill 登场了。运行时加 polyfill：**609 KB minified，178 KB gzip**。光是 `@formatjs/intl-getcanonicallocales` 就有 162 KB。

## #4 被锁定：18,000 次调用

### “无需键名”不等于没有工作量

`<T>` 只翻译[直接写在其标签之间的文本](https://github.com/generaltranslation/gt)。每一个占位符、标签、提示和错误信息都需要各自的函数调用：

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

我数了一下：在 1,279 个文件中有 **18,087 次对 GT 的调用**，分布在网页端（11,576）、移动端（4,934）以及共享包加桌面端（1,577）。其中 **8,954 次 `gt()`、6,888 次 `msg()` 和 2,245 次 `<T>`**，此外还有一条自定义 lint 规则，用来抓那些被人遗忘的。

### 改一个拼写错误，丢掉九种翻译

再说维护。T3 Code 自己的 i18n 指南里就有警告：

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

英文就是键。修正“recieve”，哈希就变了。法语翻译没了，其他八种也跟着没了。不报错也不警告，应用直接回退到英语。

### 死键

死键也会不断累积。CLI 扫描整个文件夹，而不是跟踪应用导入了什么。两周下来，**177 个条目（1.7%）**属于网页应用从不发布的代码，比如“Enter a project path.”。所有人、每种语言都要下载它们。六个月后我会再检查一次。我敢打包票，加载的内容中会有 5% 到 10% 成为孤儿内容。

### 难以离开

记住：T3 Code 并不使用 GT 的云服务。它跳过了 GT 唯一在卖的东西。剩下的是它最不需要的部分：对比中最重的运行时，包裹着 **18,000 个调用点**。

而且离开的代价不会低。语言包以 GT 自己的哈希函数为键，代码里到处都是 `<T>`、`gt()` 和 `msg()`。

## 顺藤摸瓜：钱的去向

那为什么选 GT？

早在二月，General Translation 就在 Theo 的频道上[赞助了一期视频](https://www.youtube.com/watch?v=RYWrK2hsIB8)（“Never mind (OpenAI won again)”，2026 年 2 月 6 日：_“Thank you General Translation for sponsoring!”_）。

[![Theo 视频赞助片段中的 General Translation 网站](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

11 月 10 日，GT [宣布融资 2700 万美元](https://slator.com/general-translation-raises-27-million/)（种子轮和 A 轮，A 轮由 a16z 领投）。六天后，它在博客上宣布 Paraglide JS“is now part of General Translation”。Paraglide 的用户也被引向同一个方向：GT 承诺“new, optional paths to GT inference”，paraglidejs.com 现在推荐用 GT 来翻译消息。

`gt-react` 的周下载量从一年前的 3,300 增长到上周的 **443,000**：

[![gt-react 每周 npm 下载量](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

商业模式？卖 AI 翻译。而且他们的 CLI 只接受 GT 的密钥（`GT_API_KEY`）。不支持自带 OpenAI 或 Anthropic 密钥。

但把视野拉远一点。过去十二个月里，react-i18next 被下载了近 **7 亿**次。`gt-react`：**340 万**次。差了两百倍。

![过去 12 个月的 npm 下载量](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

融资押注的是翻译服务。SDK 能否扛得住，则是另一个问题。到目前为止，T3 Code 是最大的公开答案。

现在，说说我之前卖的关子。同一份融资公告感谢了 GT 的天使投资人，**Theo Browne** 就在名单上。把 GT 引入 T3 Code 的 PR 不是 Theo 写的，而是一位团队成员写的，公告也没有说明他是何时投资的。但这是他的应用，他的规则（“measure twice”），他的钱投在了 GT 里。

所以，有没有人在上线前，在完整规模上测量过它？

## 应该避开 General Translation 吗？

大概应该。省去键名很诱人，但在 T3 Code 里，代价包括：

<AccordionGroup>
<Accordion header="最重的运行时">

我测过的最重的运行时：gzip 后 38 KB，还带着一个应用用不到的云客户端。

</Accordion>
<Accordion header="每次渲染都要做的工作">

每次渲染都在哈希和解析，两周内被手工打补丁。

</Accordion>
<Accordion header="阻塞首次绘制的目录">

一个 331 KB 的语言包阻塞首次绘制，其中大部分属于你还没打开的页面。

</Accordion>
<Accordion header="文本发送两次">

对非英语用户，每个字符串都发送两遍。

</Accordion>
<Accordion header="18,000 次手动调用">

18,000 次手动调用。

</Accordion>
<Accordion header="一个拼写错误就丢失的翻译">

一个拼写错误就会让翻译消失。

</Accordion>
<Accordion header="难以迁出">

难以离开的代码库，与 GT 的哈希牢牢绑在一起。

</Accordion>
<Accordion header="移动端的代价">

在移动端，成本较小：为你不读的语言多出 +3.6 MB 字节码，外加 Intl polyfill。

</Accordion>
</AccordionGroup>

GT 并非一无是处。省去键名节省时间，ICU 是真正的标准，如果你购买托管翻译，它也很方便。但 GT 去掉了键，却保留了手动工作。编译器可以在构建时提取这些文本，并只给每个页面发送它自己的内容、它自己的语言。当然，这会花费构建时间。我宁愿在构建机器上付出，也不愿在每个用户的浏览器里付出。

顺便说，把源文本当作键并不新鲜。Lingui 也这么做，但它在构建时完成哈希和编译，运行时只有 3.4 KB。GT 则是在浏览器里、在渲染时做这些工作。

三种方案并排对比：

|                               | i18next (+ react-i18next)                | GT (gt-react)                             | Intlayer (react-intlayer)                                                          |
| ----------------------------- | ---------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| 标记字符串                    | 把每一个替换为 `t("key")`，并编写 JSON   | 把每一个包进 `<T>`、`gt()` 或 `msg()`     | 使用编译器时什么都不用做，它在构建时提取纯 JSX 文本。或者使用 `useIntlayer("key")` |
| 键                            | 你自己取的名字：`t("thread.scrollHint")` | 英文文本的哈希                            | 编译器根据开头的几个词生成，编译器写回源码后可编辑                                 |
| 语言包布局                    | 命名空间，可以按路由加载                 | 每种语言一个文件，由 CLI 生成             | 每个组件、每种语言一个字典；共享的字典按使用它们的页面分组                         |
| 消息格式                      | 自有的 `{{var}}` 语法，通过插件支持 ICU  | ICU MessageFormat，运行时解析             | 带类型的内容函数（`insert`、`enu`、`cond`……），ICU 可选                            |
| 运行时成本（gzip）            | 18.3 KB                                  | 38.0 KB                                   | 4.8 KB                                                                             |
| 渲染时的工作                  | 读取一个键                               | 遍历、序列化并哈希 JSX                    | 读取一个键                                                                         |
| 自动翻译                      | 无内置：可使用任意工具或 TMS             | GT 的服务                                 | CLI，使用你自己的 AI 提供方密钥。可本地或在 CI 中运行                              |
| 成熟度                        | 始于 2012 年                             | 年轻，由一家翻译厂商支持                  | 始于 2024 年                                                                       |
| 提交数（2026 年 11 月 30 日） | 2,804 + 2,085（两个仓库）                | 4,053（`generaltranslation/gt` monorepo） | 8,040（`aymericzip/intlayer` monorepo）                                            |

T3 Code 确实测量过 GT。只测过一次，是在一个设置页面上，语言包只有 3.6 kB。等到整个应用都翻译完之后，没人再测过。第二次测量，才是“measure twice”的真正含义。

## 现在是谁在写代码？

T3 Code 自己的指南说，现在大部分贡献都来自 T3 Code 本身：

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> T3 Code 的 `AGENTS.md`，“A note from Theo”

也就是编程智能体。团队对待自己代码的细心程度还和从前一样吗，还是说 AI 生成的代码和风投的钱正在让软件变得更糟？

到了 2026 年，你愿意让一家风投支持的公司来掌管你的翻译吗？

## 同一个应用，用 Intlayer（初步结果）

于是我在同一个提交之上，把 T3 Code 的网页应用迁移到了 Intlayer：[`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)。

测量使用的是 Intlayer 9.9.4，语言为英语（其他语言还没有填充）。简而言之：

<AccordionGroup>
<Accordion header="运行时大小">

使用 Intlayer，运行时轻了 6 倍。

</Accordion>
<Accordion header="首帧之前的 i18n">

在第一帧之前，英语用户使用 Intlayer 需下载 44 KB 的 i18n，使用 GT 则是 78 KB。法语用户：Intlayer 仍是 44 KB，GT 则是 409 KB。

</Accordion>
<Accordion header="页面体积与渲染时间">

每个页面下载的 JavaScript 都更少（2.0 到 2.1 MB，对比 2.2 MB）。但在英语下，GT 仍然渲染得更快：主屏幕 GT 用 578 毫秒就绪，Intlayer 用 948 毫秒，设置页面则早 4% 到 17%。我的推测是：Intlayer 的启动字典是 19 个独立文件，而 GT 的英语直接写在组件里。

</Accordion>
<Accordion header="构建时间">

使用 Intlayer 的编译器，构建需要 33 秒，使用 GT 则是 19 秒。这就是额外的一步：每次构建，编译器都会解析每个组件，提取其中的文本，并在内存中注入 `useIntlayer()` 调用。（`compiler.saveComponents` 选项会把这种转换写回源文件。运行一次，或在有新文本进来时偶尔运行：组件会被永久转换，额外的一步也就不再需要。）

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![首次绘制前的 i18n 字节数，网页应用（gzip）：General Translation vs. Intlayer，英语和法语用户](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_首次绘制前的 i18n 字节数，网页应用（gzip）_

  </Column>
  <Column className="flex flex-col justify-between">

[![基于 Intlayer 的 T3 Code 网页端构建树状图，启动时加载的字典分块已框出](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer：启动时加载的字典分块_

  </Column>
</Columns>

> **注意：** Intlayer 的法语数据沿用了英语的测量结果。在 Intlayer 中，英语只是众多字典之一，上面没有叠加任何翻译层，所以法语用户加载法语字典的方式，与英语用户加载英语字典完全一样。

## 结论

Intlayer 也不完美。在这个问题上搞了多年工程之后，我确信，到 2026 年 12 月，Web 上没有完美的 i18n 方案。代价总要在某处支付：要么是运行时的额外请求和工作，要么是为后处理一切而增加的构建时间。Intlayer 主要在构建机器上付出代价。

但 GT 是我见过最糟糕的实现之一。它让我想起 [Lingo.dev](https://github.com/lingodotdev/lingo.dev)，另一家以 AI 生成的 SDK 作为入口的翻译供应商。Lingo.dev 仍在发布修复，但似乎正在收缩：它的 `lingo.dev` package 现在每次运行都会警告它即将被替换，支持将于 2026 年底结束。

公平地说，GT 还很年轻。有了新资金，再加上 AI 正在带来的变化，SDK 可能会变好。从商业角度看，2700 万美元令人印象深刻，是本地化工具领域最大的几轮融资之一：

![本地化工具领域的融资轮次：Smartling 1.6 亿美元、Lokalise 5000 万美元、Weglot 4500 万欧元、Smartcat 4300 万美元、General Translation 2700 万美元、Lingo.dev 420 万美元](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

我认为 GT 把钱放在了 SDK 前面。而且如今任何 AI 模型都能翻译你的字符串，卖翻译是一种奇怪的商业模式（再说一次，Intlayer 的 CLI 使用你自己的 AI 服务商密钥运行）。

是的，这篇文章有一部分是一个受挫的竞争对手在批评一个误解了这个难题的库。

另一部分针对的是 Theo，而这部分更难写。多年来，他一直是我的榜样。如今我们在意的东西不同了：他发布越来越多的视频，追逐越来越多的播放量和收入，对自己发布的东西的质量却越来越不上心。T3 Code 的 i18n 是我找到的最明显的例子。

**免责声明：** 我从未用过 GT 用于管理翻译的 Web 应用。从外面看，它做得不错。

## 来源

- T3 Code PR：[#31313](https://github.com/pingdotgg/t3code/pull/31313)（网页端 i18n）、[#33169](https://github.com/pingdotgg/t3code/pull/33169)（移动端 i18n）、[#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f)（GT 补丁）
- T3 Code 文档：[`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md)、`docs/internals/14_i18n.md`、`docs/user/telemetry.md`
- 遥测：[Sulat 总结](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [General Translation SDK 源码](https://github.com/generaltranslation/gt)
- Theo 关于 GT 的推文串及回复，2026 年 1 月 5 日至 7 日（X）
- 赞助视频：["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100)，Theo - t3.gg，2026-02-06
- GT 融资：GT 博客，"Raising $27m to localize the world's best companies"（2026-11-10），[Slator](https://slator.com/general-translation-raises-27-million/)
- npm 下载量：[api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react)、[npm 上的 gt-react](https://www.npmjs.com/package/gt-react)
- Lingo.dev：[lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272) 中的替换通知
- [i18n 库基准测试](https://github.com/intlayer-org/benchmark-i18n)
- [Intlayer 在 T3 Code 上的测量](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
