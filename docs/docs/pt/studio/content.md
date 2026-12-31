---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Gerencie conteúdo no Intlayer Studio: dicionários e traduções"
description: "Crie, edite, traduza, mescle e exclua dicionários no Intlayer Studio, edite conteúdo no seu site e organize-o com tags, coleções e variantes."
keywords:
  - Dicionários
  - Traduções
  - Gerenciamento de conteúdo
  - Editor visual
  - Tags
  - Coleções
  - Variantes
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Gerencie conteúdo no Intlayer Studio

O conteúdo fica em dicionários. Edite-os a partir de uma lista, traduza-os lado a lado ou edite-os diretamente no seu site.

| Página                                                | Use para                                       |
| ----------------------------------------------------- | ---------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Ver o progresso das traduções e o que falta    |
| [/dictionary](https://studio.intlayer.org/dictionary) | Encontrar, criar, editar e excluir dicionários |
| [/translate](https://studio.intlayer.org/translate)   | Traduzir vários dicionários em uma página      |
| [/editor](https://studio.intlayer.org/editor)         | Editar conteúdo no seu site em execução        |

As quatro usam o ambiente selecionado na barra superior. Verifique-o antes de editar.

> Membros do projeto podem criar e editar dicionários, mas só administradores podem excluí-los. Revisores editam as traduções, não o idioma de origem. Veja [Membros e funções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/members.md#funcoes-no-projeto).

## Índice

<TOC/>

## Adicionar dicionários

- **A partir do seu código**: execute [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/push.md).
- **A partir do Studio**: abra [/dictionary](https://studio.intlayer.org/dictionary), clique em **Criar** e informe uma chave. Sua aplicação lê o dicionário por essa chave.

<StudioView page="dictionary" highlight="create" />

## Reordenar as colunas de uma lista

Arraste o cabeçalho de uma coluna para a esquerda ou para a direita, ou uma linha do menu **Colunas** quando a lista tiver um. Com o teclado, coloque o foco no cabeçalho e pressione `Alt + Shift + ←` ou `→`. Seu navegador lembra a ordem de cada lista.

## Importar e exportar uma lista

Clique em **Exportar JSON** na barra de ferramentas de uma lista para baixar seus itens. Escolha o que entra no arquivo:

| Opção                         | Itens exportados                                                                    |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| **Todos os dados**            | Todos os itens, em todas as páginas da lista                                        |
| **Filtros da página**         | Os itens que correspondem à busca e aos filtros. Aparece quando algum deles é usado |
| **Seleção**                   | As linhas marcadas. Aparece quando pelo menos uma linha está marcada                |
| **Limitar o número de itens** | No máximo o número informado                                                        |

**Importar JSON** lê um arquivo exportado da mesma página. Confira o número de itens e clique em **Importar**. Um item que já existe é atualizado, os outros são adicionados e nada é excluído. No fim, a janela lista os itens que não puderam ser importados.

| Lista                            | Um item é atualizado se tiver igual           | Permissão necessária para importar    |
| -------------------------------- | --------------------------------------------- | ------------------------------------- |
| Dicionários, coleções, variantes | ID, ou chave, item e variante                 | Editar conteúdo, sem limite de idioma |
| Tags                             | Chave                                         | Editar tags                           |
| Glossário                        | Termo. Os termos da configuração são mantidos | Editar o glossário                    |
| Funnels                          | Nome                                          | Editar analytics                      |
| Registros de uma tabela          | ID                                            | Editar registros                      |

Tabelas, assets, feature flags e experimentos podem ser exportados, mas não importados. A exportação dos assets contém os dados deles, não os arquivos de imagem.

## Editar um dicionário

Clique em um dicionário na [lista](https://studio.intlayer.org/dictionary), ou abra `/dictionary/<dictionary-key>`. A página tem estas abas:

- **Conteúdo**: os campos e suas traduções.
- **Detalhes**: título, descrição, tags, localização e tipo.
- **Metadados**: dados extras, como um slug ou uma data.

Edite os campos e clique em **Salvar alterações**. Passe o mouse sobre o botão para revisar cada mudança antes de salvar. **Descartar alterações** volta à versão salva.

Seu site mostra o novo conteúdo no próximo build, ou imediatamente com o [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md).

## Traduzir conteúdo

- **Um dicionário**: na aba **Conteúdo**, filtre por **Em falta**, depois digite as traduções ou use os botões de IA para preencher uma linha ou uma coluna. Revise os valores gerados pela IA antes de salvar.
- **Vários dicionários**: abra [/translate](https://studio.intlayer.org/translate), edite e clique em **Salvar tudo**.
- **Automaticamente**: ative o [preenchimento automático](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/projects.md#configurar-a-ia-e-o-preenchimento-automatico). O botão **Status da tradução** aparece então na barra superior e mostra as tarefas em andamento.

A tradução por IA usa os [créditos de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/organization.md#acompanhar-os-creditos-de-ia-e-o-armazenamento) da sua organização, a menos que o projeto tenha sua própria chave de IA.

<StudioView page="translate" />

## Definir o glossário

Abra [/glossary](https://studio.intlayer.org/glossary) para escolher como a IA traduz os nomes dos seus produtos e os termos importantes. A página fica oculta na barra lateral até você marcar **Glossário** em **Seções visíveis**.

Clique em **Adicionar um termo** e informe a tradução em cada idioma. Marque **Não traduzir** para um termo que deve ficar como está, como o nome de uma marca. **Significado** ajuda a IA quando uma palavra tem vários sentidos.

| Origem           | Onde editar                                                                                                                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio**       | Nesta página                                                                                                                                                                                                        |
| **Configuração** | Em [`ai.glossary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md#configuracao-de-ia) do `intlayer.config.ts`; depois execute `npx intlayer config push`. Somente leitura no Studio |

Se os dois declararem o mesmo termo, vale a configuração.

- Os **admins** adicionam, editam e excluem termos.
- Os **membros** adicionam e editam termos. Um membro limitado a alguns idiomas tem neles as permissões de um revisor.
- Os **revisores** editam as traduções dos seus idiomas, exceto o idioma de origem. Eles também podem adicionar um termo para esses idiomas.

> Os termos adicionados no Studio valem para as traduções feitas pelo Intlayer: o auto-fill e o `intlayer fill` com sua conta Intlayer. Se você executar `fill` com `@intlayer/ai` e sua própria chave, só vale o glossário da sua configuração.

Um termo novo não altera as traduções existentes.

## Editar conteúdo no seu site

Abra [/editor](https://studio.intlayer.org/editor). O Studio exibe sua aplicação: pressione e segure um texto, ou `Ctrl`/`⌘` + clique nele, para editar seu dicionário.

A página precisa da URL da aplicação na [configuração do projeto](https://studio.intlayer.org/projects#configuration) e do pacote `@intlayer/editor` na sua aplicação. Veja o [guia de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md#instalar-os-pacotes-do-editor-e-de-analytics).

<StudioView page="editor" />

## Excluir dicionários

- **Um**: abra-o e clique em **Excluir dicionário**, depois mantenha o botão pressionado para confirmar.
- **Vários**: marque-os na [lista](https://studio.intlayer.org/dictionary), clique em **Excluir** e mantenha o botão pressionado para confirmar.

Excluir um dicionário no Studio não exclui o arquivo `.content` no seu código.

## Mesclar duplicatas

Se dois dicionários compartilham a mesma chave, um botão **Mesclar** aparece acima da [lista](https://studio.intlayer.org/dictionary). Escolha qual manter: os valores dele prevalecem e o outro é excluído.

## Organizar com tags, coleções e variantes

| Página                                                | Use para                                                                                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [/tags](https://studio.intlayer.org/tags)             | Agrupar dicionários e dar instruções à IA, como um tom                                                                                                                   |
| [/collection](https://studio.intlayer.org/collection) | Gerenciar listas de itens que compartilham uma chave. Veja [Coleções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Gerenciar várias versões do mesmo conteúdo. Veja [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md)             |

Essas páginas podem estar ocultas na barra lateral. Veja [Mostrar uma seção oculta](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md#mostrar-uma-secao-oculta).

## Enviar imagens

Abra [/assets](https://studio.intlayer.org/assets), clique em **Enviar imagem** e depois em **Copiar URL** para usar a imagem no seu conteúdo.

Use a barra de busca para encontrar uma imagem pelo nome, e **Modo de exibição** para alternar entre grade e lista.

### Mostrar uma imagem diferente por idioma

Em um projeto multilíngue, **Idiomas** abre após cada envio. Para uma imagem existente, clique no ícone **Idiomas** no card dela. Clique em **Adicionar imagem** ao lado de um idioma para definir a imagem dele.

Clique em **Ver maior** em uma imagem para navegar por suas versões: primeiro a imagem padrão, depois cada idioma, que você pode substituir ou remover ali.

A URL que você usa no seu conteúdo não muda. A imagem é escolhida nesta ordem:

1. O search param `locale`: `https://…/image.png?locale=fr`
2. O cookie `INTLAYER_LOCALE` do visitante
3. A imagem padrão

`fr-CA` usa a imagem de `fr` se não tiver uma própria. Se a URL já estava em uso antes de você adicionar um idioma, os caches podem servir a imagem anterior por até uma hora.

> Um navegador só envia o cookie para o domínio para o qual ele foi definido. Se seu site e a API do Intlayer estiverem em domínios diferentes (sempre o caso na versão hospedada), adicione `?locale=` à URL.

## Perguntas frequentes

<FAQ>

<Question title="Por que meu dicionário não está na lista?">

Verifique o projeto e o ambiente na barra superior e depois os filtros da lista. Se o dicionário só existe no seu código, faça o push dele primeiro.

</Question>
<Question title="Por que não consigo editar ou salvar um dicionário?">

Criar e editar dicionários exige a função **Administrador** ou **Membro** no projeto. Revisores só podem editar traduções, não o idioma de origem, e um membro limitado a alguns idiomas só edita esses. Alguns campos também são somente leitura porque vêm do seu código.

</Question>
<Question title="Devo usar um dicionário ou uma tabela de banco de dados?">

Use dicionários para os textos da sua interface e [tabelas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_database.md#dicionario-ou-tabela?) para seus dados, como produtos ou artigos.

</Question>

</FAQ>

## Links úteis

- [Onde encontrar tudo no Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/studio/navigation.md)
- [Configuração do Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/feature_flags.md)
