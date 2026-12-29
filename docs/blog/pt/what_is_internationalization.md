---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Significado de i18n: o que é internacionalização? (vs l10n)"
description: "i18n significa internacionalização: i, 18 letras, n. O que abrange, como se diferencia de l10n, g11n e t9n, com exemplos de código e armadilhas comuns."
keywords:
  - significado de i18n
  - o que significa i18n
  - o que é i18n
  - i18n
  - i18n vs l10n
  - l10n
  - internacionalização
  - localização
  - blog
  - desenvolvimento web
  - multilíngue
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Significado de i18n: o que é internacionalização e como ela se diferencia da l10n

**i18n** é a abreviação de internacionalização (em inglês, _internationalization_): a primeira letra i, a última letra n e as 18 letras entre elas. Significa construir um software de forma que ele possa ser adaptado a qualquer idioma e região (textos, datas, números, moedas, direção do texto) sem alterar o código.

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Índice

<TOC/>

## O que significa i18n?

"i18n" é um numerônimo: uma palavra reduzida à primeira letra, ao número de letras removidas e à última letra. Os desenvolvedores usam porque a palavra completa é longa de digitar. Outros comuns são l10n (localização) e a11y (acessibilidade).

Na prática, um aplicativo internacionalizado mantém seus textos e formatos fora do código. Em vez de um label hardcoded:

```jsx
<button>Submit</button>
```

o componente lê uma chave, e o aplicativo carrega o dicionário certo para o idioma do usuário:

```jsx
<button>{t("submit_button")}</button>
```

Para adicionar japonês, você adiciona um dicionário em japonês e deixa o componente como está.

## i18n vs l10n, g11n e t9n

| Termo | Significa           | O que abrange                                                                                                            | Exemplo                                                                      |
| :---- | :------------------ | :----------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- |
| i18n  | internacionalização | Deixar o código pronto para qualquer locale: strings extraídas, formatação por locale, layout da direita para a esquerda | Substituir `<button>Submit</button>` por `t("submit_button")`                |
| l10n  | localização         | Adaptar o produto a um locale: texto traduzido, formatos locais, imagens, conteúdo jurídico                              | Lançar a versão francesa com "Envoyer" e datas no formato dia/mês/ano        |
| g11n  | globalização        | A estratégia geral para vender em vários mercados, que combina i18n e l10n                                               | Decidir lançar na Alemanha e no Japão e depois fazer o trabalho para os dois |
| t9n   | tradução            | Converter um texto de um idioma para outro. É uma parte da l10n                                                          | Traduzir "Submit" para "Envoyer"                                             |

A i18n é feita uma vez, principalmente pelos desenvolvedores. A l10n se repete a cada novo locale, muitas vezes por tradutores. Pense na i18n como construir um carro cujo volante pode ficar de qualquer lado, e na l10n como mover o volante para a direita para vender o carro no Reino Unido.

## Como a i18n aparece no código

Uma versão mínima, sem biblioteca:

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

Aplicativos reais precisam de mais do que isso: plurais, lazy loading por página e por locale, chaves tipadas, roteamento por locale. É disso que as bibliotecas de i18n cuidam. Para escolher uma para a sua stack:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)
- [Vue e Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_vue_i18n_library.md)
- [Svelte e SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Como traduzir seu app para vários idiomas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_translate_an_app.md)

## O que deve ser internacionalizado?

1. Texto: títulos, texto corrido, botões, placeholders.
2. Mensagens de erro: "Invalid email address" vira "Adresse e-mail non valide" em francês.
3. E-mails e notificações: redefinição de senha, confirmação de pedido, notificações push.
4. Labels de acessibilidade: textos `alt` e valores de `aria-label`, para que os leitores de tela falem o idioma do usuário.
5. Números: "1,000.50" nos EUA, "1.000,50" na Alemanha.
6. Moedas: o símbolo, sua posição e os separadores mudam ("$1,000.50" vs "1.000,50 €"). Converter o valor em si é uma decisão de preço que fica fora da i18n.
7. Unidades: 68°F para usuários dos EUA, 20°C para a maioria dos outros.
8. Direção do texto: árabe e hebraico são lidos da direita para a esquerda, então o layout precisa ser espelhado.
9. Datas e horas: "12/25/2026, 3:00 PM" nos EUA, "25/12/2026 15:00" na França.
10. Fusos horários: um webinar às 15h EST acontece às 20h GMT para quem assiste de Londres.

## Por que a i18n importa

Quem não lê inglês só consegue usar o seu produto se ele falar o seu idioma, e datas, preços e unidades no formato local são mais fáceis de ler corretamente. Os mecanismos de busca também podem ranquear cada versão de idioma no seu próprio mercado, desde que as URLs, as tags `hreflang` e o `<html lang>` estejam configurados corretamente. Veja [SEO e i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md) e o [guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md).

- [SEO e i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/internationalization_and_SEO.md)
- [Guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md)

## Desafios comuns da i18n

![ilustração das dores da i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Manutenção: cada mudança de conteúdo precisa chegar a todos os idiomas, senão as versões se distanciam.
- Concatenação de strings: `"Hello, " + username + "!"` quebra em idiomas com outra ordem de palavras. Use placeholders como `Hello, {username}!`.
- Plurais: o inglês tem duas formas, o árabe tem seis, o japonês tem uma. Use o ICU MessageFormat ou a API de plurais da sua biblioteca. Veja [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/icu_message_format.md).
- Tamanho do texto: as strings em alemão costumam ser mais longas que as em inglês, então botões de largura fixa transbordam.
- Codificação: use UTF-8 em todo lugar, senão os alfabetos não latinos viram texto ilegível.
- Troca de idioma: os usuários esperam mudar de idioma sem recarregar o aplicativo nem fazer login de novo.
- Suporte a RTL (direita para a esquerda): adicionar RTL tarde significa refazer o layout.
- Significado cultural: ícones, cores e gestos não significam a mesma coisa em todo lugar.

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/icu_message_format.md)

## Boas práticas

- Planeje a i18n desde o primeiro commit. Adaptar depois significa caçar strings hardcoded em toda a codebase.
- Use uma biblioteca. Plurais, interpolação e formatação são problemas já resolvidos.
- Não deixe nenhum texto hardcoded nos componentes. Uma regra de lint pode garantir isso.
- Use as APIs `Intl` para datas, números, moedas e listas em vez de formatar à mão. Veja [formatação de datas, horas e números](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/date_time_number_formatting_locales.md).
- Detecte traduções ausentes na CI, antes que cheguem aos usuários. Veja [detectar traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md).
- Dê contexto aos tradutores: capturas de tela, um editor visual ou um ambiente de preview evitam traduções que não cabem na UI.

- [Formatação de datas, horas e números](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/date_time_number_formatting_locales.md)
- [Detectar traduções ausentes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md)

## Arquivos de tradução vs um CMS

Para um blog ou um site de marketing, um CMS como WordPress, Wix ou Drupal geralmente já lida com vários idiomas. Para um aplicativo com lógica de negócio, o conteúdo tende a ficar em arquivos de tradução dentro da codebase, gerenciados por uma biblioteca de i18n.

Os arquivos de tradução têm uma desvantagem: uma mudança de conteúdo exige uma mudança de código e um deploy. Mover o conteúdo para um CMS headless resolve isso, mas traz seus próprios custos:

- Nem todo CMS suporta bem vários idiomas, então plugins e gambiarras se acumulam.
- Os locales são configurados duas vezes, uma no CMS e outra no aplicativo.
- Conteúdo dividido entre o CMS e o código é mais difícil de manter consistente.
- Planos premium de CMS e add-ons de i18n custam dinheiro.

Escolha com base em quem edita o conteúdo. Se forem os desenvolvedores, arquivos no repositório bastam. Se for uma equipe de conteúdo, planeje um CMS ou um editor conectado aos seus arquivos de tradução.

## Perguntas frequentes

<FAQ>

<Question title="O que significa i18n?">

Internacionalização (em inglês, _internationalization_). O "18" substitui as 18 letras entre o primeiro "i" e o último "n".

</Question>

<Question title="Como se pronuncia i18n?">

Em inglês, costuma-se ler "i-eighteen-n". Algumas pessoas simplesmente dizem "internacionalização".

</Question>

<Question title="Qual é a diferença entre i18n e l10n?">

A i18n prepara o código para suportar qualquer locale. A l10n (localização) adapta o produto a um locale específico, traduzindo o texto e aplicando os formatos locais.

</Question>

<Question title="i18n é a mesma coisa que tradução?">

Não. A tradução (t9n) é só o texto. A i18n também abrange plurais, datas, números, moedas, direção do texto e a estrutura do código que permite trocar tudo isso.

</Question>

<Question title="Dá para adicionar i18n a um aplicativo existente depois?">

Sim, mas custa mais do que começar com ela: cada string hardcoded precisa ser encontrada e extraída, e layouts feitos para um único idioma muitas vezes precisam ser refeitos para textos mais longos ou para alfabetos da direita para a esquerda.

</Question>

</FAQ>
