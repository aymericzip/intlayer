---
createdAt: 2025-09-10
updatedAt: 2026-12-26
priority: 8
title: "Building a RAG Documentation Assistant"
description: "How we built an AI assistant for our docs: chunking markdown, generating embeddings, vector search and prompting, with the trade-offs we hit along the way."
keywords:
  - RAG
  - Documentation
  - Assistant
  - Chunking
  - Embeddings
  - Search
slugs:
  - blog
  - rag-powered-documentation-assistant
author: aymericzip
---

# Building a RAG-Powered Documentation Assistant (Chunking, Embeddings, and Search)

## What you get

I built a RAG-powered documentation assistant and packaged it as a boilerplate you can use right away.

- A ready-to-use application (Next.js + OpenAI API)
- A working RAG pipeline (chunking, embeddings, cosine similarity)
- A complete chatbot UI in React
- UI components fully editable with Tailwind CSS
- A log of every user query, to spot missing docs, user pain points and product opportunities

👉 [Live demo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md) 👉 [Code boilerplate](https://github.com/aymericzip/smart_doc_RAG)

- [Live demo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md)

## Introduction

Searching documentation for one answer often means endless scrolling. Docs are static, and their search is often clunky.

**RAG (Retrieval-Augmented Generation)** combines **retrieval** (finding the right parts of the docs) with **generation** (an LLM explaining them in plain language).

Here is how I built a RAG documentation chatbot, which helps users find answers and shows product teams where they struggle.

## Why Use RAG for Documentation?

RAG is one of the most practical ways to make large language models useful. For documentation:

- Instant answers: users ask in natural language and get relevant replies.
- Better context: the model only sees the relevant doc sections, which reduces hallucinations.
- Search that feels human: Algolia, FAQ and chatbot in one.
- Feedback loop: stored queries show what users struggle with.

That last point matters most. Because you see what people ask:

- You find what is missing from your docs.
- You see feature requests emerging.
- You spot patterns that can guide product strategy.

So a RAG assistant is also a **product discovery** tool.

## How the RAG Pipeline Works

![RAG Pipeline](https://github.com/aymericzip/intlayer/blob/main/docs/assets/rag_flow.svg)

The recipe:

1.  **Chunking the documentation**: large Markdown files are split into chunks, so only the relevant parts are passed as context.
2.  **Generating embeddings**: each chunk is turned into a vector using OpenAI’s embedding API (text-embedding-3-large) or a vector database (Chroma, Qdrant, Pinecone).
3.  **Indexing & storing**: embeddings go in a JSON file for my demo. In production, use a vector DB.
4.  **Retrieval (R in RAG)**: the user query is embedded, cosine similarity is computed, and the top-matching chunks are retrieved.
5.  **Augmentation + Generation (AG in RAG)**: those chunks go into the ChatGPT prompt, so the model answers from the docs.
6.  **Logging queries for feedback**: every user query is stored, to find pain points, missing docs and new opportunities.

<Steps>
<Step number={1} title="Reading the Docs">

First, scan a docs/ folder for all `.md` files. With Node.js and glob, I load the content of each Markdown file into memory.

The source could also be a database, a CMS or an API.

</Step>
<Step number={2} title="Chunking the Documentation">

Language models have **context limits**, so you can’t feed them a whole set of docs.

Split the text into chunks (e.g. 500 tokens) with an overlap (e.g. 100 tokens), so you don’t lose meaning at chunk boundaries.

<p align="center">
  <img width="480" alt="Reliable data source" src="https://github.com/user-attachments/assets/ee548851-7206-4cc6-821e-de8a4366c6a3" />
</p>

**Example:**

- Chunk 1 → “…the old library that many had forgotten. Its towering shelves were filled with books…”
- Chunk 2 → “…shelves were filled with books from every imaginable genre, each whispering stories…”

Both chunks share some context, so retrieval stays coherent.

Chunk size versus overlap is the trade-off to tune:

- Too small → you get noise.
- Too large → you blow up context size.

</Step>
<Step number={3} title="Generating Embeddings">

Each chunk is then turned into an **embedding**, a high-dimensional vector.

I used OpenAI’s text-embedding-3-large, but any modern embedding model works.

**Example embedding:**

```js
[
  -0.0002630692, -0.029749284, 0.010225477, -0.009224428, -0.0065269712,
  -0.002665544, 0.003214777, 0.04235309, -0.033162255, -0.00080789323,
  //...+1533 elements
];
```

The vector is a fingerprint of the text, which makes similarity search possible.

</Step>
<Step number={4} title="Indexing & Storing Embeddings">

To avoid regenerating embeddings, I store them in `embeddings.json`.

In production, you’d likely use a vector database such as:

- Chroma
- Qdrant
- Pinecone
- FAISS, Weaviate, Milvus, etc.

Vector DBs handle indexing, scaling and fast search. A local JSON file was enough for my prototype.

</Step>
<Step number={5} title="Retrieval with Cosine Similarity">

When a user asks a question:

1.  Generate an embedding for the query.
2.  Compare it to all doc embeddings using **cosine similarity**.
3.  Keep only the top N most similar chunks.

Cosine similarity measures the angle between two vectors. A perfect match scores **1.0**.

That gives the doc passages closest to the query.

</Step>
<Step number={6} title="Augmentation + Generation">

The top chunks are injected into the ChatGPT **system prompt**, so the model treats them as part of the conversation and its **responses are grounded in the docs**.

</Step>
<Step number={7} title="Logging User Queries">

Every question is stored. Over time you get a dataset of:

- Most frequent questions (great for FAQs)
- Unanswered questions (docs are missing or unclear)
- Feature requests disguised as questions (“Does it integrate with X?”)
- Emerging use cases you hadn’t planned for

Your assistant doubles as a **continuous user research tool**.

</Step>
<Step number={8} title="What Does It Cost?">

Cost is a common objection to RAG. In practice it is cheap:

- Generating embeddings for ~200 docs takes about **5 minutes** and costs **1–2 euros**.
- Searching the docs is 100% free.
- For queries, we use gpt-4o-latest without “thinking” mode. On Intlayer, we see around **300 chat queries per month**, and the OpenAI API bill rarely exceeds **$10**.

Add your hosting cost on top.

</Step>
<Step number={9} title="Implementation Details">

Stack:

- Monorepo: pnpm workspace
- Doc package: Node.js / TypeScript / OpenAI API
- Frontend: Next.js / React / Tailwind CSS
- Backend: Node.js API route / OpenAI API

The `@smart-doc/docs` TypeScript package processes the documentation. When a markdown file is added or modified, its `build` script rebuilds the documentation list in each language, generates embeddings and stores them in `embeddings.json`.

The Next.js frontend provides:

- Markdown to HTML rendering
- A search bar to find relevant documentation
- A chatbot interface for asking questions about the docs

For search, a Next.js API route calls a function in `@smart-doc/docs` that returns the doc chunks matching the query, from which we list the relevant pages.

The chatbot runs the same search, then injects the retrieved chunks into the prompt sent to ChatGPT.

Example prompt:

System prompt :

```txt
You are a helpful assistant that can answer questions about the Intlayer documentation.

Related chunks :

-----
docName: "getting-started"
docChunk: "1/3"
docUrl: "https://example.com/docs/en/getting-started"
---

# How to get started

...

-----
docName: "another-doc"
docChunk: "1/5"
docUrl: "https://example.com/docs/en/another-doc"
---

# Another doc

...
```

User query :

```txt
How to get started?
```

We use SSE to stream the response from the API route.

As mentioned, we use gpt-4-turbo without "thinking" mode. Responses are relevant and latency is low.
We tried gpt-5, but latency was too high (sometimes up to 15 seconds per reply). We’ll revisit it.

👉 [Try the demo here](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md) 👉 [Check the code template on GitHub](https://github.com/aymericzip/smart_doc_RAG)

- [Try the demo here](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md)

</Step>
<Step number={10} title="Going Further">

This is a minimal implementation. You can extend it with:

- MCP server → expose the doc search function to connect the documentation to any AI assistant
- Vector DBs → scale to millions of doc chunks
- LangChain / LlamaIndex → ready-made frameworks for RAG pipelines
- Analytics dashboards → visualize user queries and pain points
- Multi-source retrieval → pull not just docs, but database entries, blog posts, tickets, etc.
- Improved prompting → reranking, filtering, and hybrid search (keyword + semantic)

</Step>
<Step number={11} title="Limitations We Hit">

- Chunking and overlap are empirical. The right balance (chunk size, overlap percentage, number of retrieved chunks) requires iteration and testing.
- Embeddings are not regenerated automatically when docs change. We reset a file’s embeddings only if its number of chunks differs from what’s stored.
- Embeddings are stored in JSON, which works for demos but pollutes Git. In production, use a database or vector store.

</Step>
<Step number={12} title="Why This Matters Beyond Docs">

Beyond the chatbot, you get the **feedback loop**:

- You learn what confuses users.
- You discover which features they expect.
- You adapt your product strategy to real queries.

**Example:**

Say you launch a new feature and immediately see:

- 50% of questions are about the same unclear setup step
- Users repeatedly ask for an integration you don’t support yet
- People search for terms that reveal a new use case

That is **product intelligence** straight from your users.

</Step>

</Steps>

<Sponsor startDate="2026-07-14" endDate="2027-07-14">

### Skip the Complexity with Sanity

Sanity is worth naming here as the CMS option the article points toward. Where Markdown files require arbitrary token splitting - with the chunk size and overlap trade-offs the article describes - Sanity's Content Lake stores documentation as typed, schema-defined JSON documents. Each field, heading, and content block is already a semantic unit, which means RAG retrieval operates on meaningful boundaries rather than approximate token counts.

Sanity's GROQ query language lets you retrieve exactly the document fields relevant to a user query - title, body, related sections - without fetching the whole document. The MCP server connects the Content Lake directly to AI agents, so the same structured content that powers your docs site also feeds your RAG pipeline without a separate ingestion step.

</Sponsor>

## Conclusion

**Retrieval + generation** turns static docs into an **assistant** and gives you a steady stream of product insights.

For me, this project showed that RAG can turn documentation into:

- an interactive support system
- a feedback channel
- a product strategy tool

👉 [Try the demo here](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md) 👉 [Check the code template on GitHub](https://github.com/aymericzip/smart_doc_RAG)

- [Try the demo here](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md)

If you’re experimenting with RAG too, I’d love to hear how you use it.
