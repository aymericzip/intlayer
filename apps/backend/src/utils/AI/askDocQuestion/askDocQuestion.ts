import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  type AIConfig,
  type ChatCompletionRequestMessage,
  streamText,
} from '@intlayer/ai';
import { fillPromptTemplate } from '@intlayer/config/utils';
import { getMarkdownMetadata } from '@intlayer/core/markdown';
import { getBlogs, getDocs, getFrequentQuestions } from '@intlayer/docs';
import { logger } from '@logger';
import { isSelfHosted } from '@utils/isSelfHosted';
import { OpenAI } from 'openai';
import {
  type CurrentPage,
  formatCurrentPage,
  getCurrentPage,
  isDocOfCurrentPage,
} from './currentPage';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const readEmbeddingsForFile = (fileKey: string): Record<string, number[]> => {
  try {
    const raw = JSON.parse(
      readFileSync(
        join(__dirname, `./embeddings/${fileKey.replace('.md', '.json')}`),
        'utf-8'
      )
    ) as Record<string, unknown>;
    // Strip hash entries (keys ending in _hash) — only return actual embedding vectors
    return Object.fromEntries(
      Object.entries(raw).filter(
        ([key, value]) => !key.endsWith('_hash') && Array.isArray(value)
      )
    ) as Record<string, number[]>;
  } catch {
    return {};
  }
};

type VectorStoreEl = {
  fileKey: string;
  chunkNumber: number;
  content: string;
  embedding?: number[];
  docUrl?: string;
  docName?: string;
  /** Front matter `priority` of the source file, from 1 to 10. */
  priority?: number;
};

/**
 * Simple in-memory vector store to hold document embeddings and their content.
 * Each entry contains:
 * - fileKey: A unique key identifying the file
 * - chunkNumber: The number of the chunk within the document
 * - content: The chunk content
 * - embedding: The numerical embedding vector for the chunk
 */
const vectorStore: VectorStoreEl[] = [];

/*
 * Ask question AI configuration
 */
const MAX_RELEVANT_CHUNKS_NB: number = 15; // Maximum number of relevant chunks to attach to chatGPT context
const MIN_RELEVANT_CHUNKS_SIMILARITY: number = 0.42; // Minimum similarity required for a chunk to be considered relevant
const MAX_CURRENT_PAGE_CHUNKS_NB: number = 4; // Chunks of the page the visitor reads, attached whatever their similarity
const DEFAULT_DOC_PRIORITY: number = 5; // Priority assumed for a file without `priority` front matter
const PRIORITY_SIMILARITY_WEIGHT: number = 0.04; // Similarity bonus of a priority 10 file, kept low so relevance still leads

/*
 * Embedding model configuration
 */
const EMBEDDING_MODEL: OpenAI.EmbeddingModel = 'text-embedding-3-large'; // Model to use for embedding generation
const OVERLAP_TOKENS: number = 200; // Number of tokens to overlap between chunks
const MAX_CHUNK_TOKENS: number = 800; // Maximum number of tokens per chunk
const CHAR_BY_TOKEN: number = 4.15; // Approximate pessimistically the number of characters per token // Can use `tiktoken` or other tokenizers to calculate it more precisely
const MAX_CHARS: number = MAX_CHUNK_TOKENS * CHAR_BY_TOKEN;
const OVERLAP_CHARS: number = OVERLAP_TOKENS * CHAR_BY_TOKEN;

const skipDocEmbeddingsIndex = process.env.SKIP_DOC_EMBEDDINGS_INDEX === 'true';

/**
 * Splits a given text into chunks ensuring each chunk does not exceed MAX_CHARS.
 * @param text - The input text to split.
 * @returns - Array of text chunks.
 */
const chunkText = (text: string): string[] => {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + MAX_CHARS, text.length);

    // Ensure we don't cut words in the middle (find nearest space)
    if (end < text.length) {
      const lastSpace = text.lastIndexOf(' ', end);
      if (lastSpace > start) {
        end = lastSpace;
      }
    }

    chunks.push(text.substring(start, end));

    // Move start forward correctly
    const nextStart = end - OVERLAP_CHARS;
    if (nextStart <= start) {
      // Prevent infinite loop if overlap is too large
      start = end;
    } else {
      start = nextStart;
    }
  }

  return chunks;
};

/**
 * Generates an embedding for a given text using OpenAI's embedding API.
 *
 * @param text - The input text to generate an embedding for
 * @returns The embedding vector as a number array
 */
const generateEmbedding = async (text: string): Promise<number[]> => {
  // No try/catch here. If this fails, the controller should handle it.
  const openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openaiClient.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
  });

  return response.data[0]?.embedding ?? [];
};

/**
 * Calculates the cosine similarity between two vectors.
 * Cosine similarity measures the cosine of the angle between two vectors in an inner product space.
 * Used to determine the similarity between chunks of text.
 *
 * @param vecA - The first vector
 * @param vecB - The second vector
 * @returns The cosine similarity score
 */
const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  // Calculate the dot product of the two vectors
  const dotProduct = vecA.reduce((sum, a, idx) => sum + a * vecB[idx]!, 0);

  // Calculate the magnitude (Euclidean norm) of each vector
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

  // Compute and return the cosine similarity
  return dotProduct / (magnitudeA * magnitudeB);
};

/**
 * Indexes all Markdown documents by generating embeddings for each chunk and storing them in memory.
 * Persists per-document embeddings under `embeddings/<fileKey>.json`.
 * Handles cases where files have been updated and chunk counts have changed.
 */
export const loadMarkdownFiles = async (): Promise<void> => {
  // Retrieve documentation and blog posts in English locale
  const frequentQuestions = await getFrequentQuestions();
  const docs = await getDocs();
  const blogs = await getBlogs();

  const files = { ...docs, ...blogs, ...frequentQuestions }; // Combine docs and blogs into a single object

  const outdatedFileKeys: string[] = [];

  // Iterate over each file key (identifier) in the combined files
  for await (const fileKey of Object.keys(files)) {
    // Get the metadata of the file
    const fileMetadata = getMarkdownMetadata<{
      url?: string;
      title?: string;
      slugs?: (string | number)[];
      description?: string;
      priority?: number;
    }>(files[fileKey as keyof typeof files] as string);

    const slugs = (fileMetadata.slugs ?? []).map(String);
    const docUrl =
      fileMetadata.url ??
      (slugs.length > 0
        ? `${process.env.WEBSITE_URL}/${slugs.join('/')}`
        : undefined);

    // Split the document into chunks based on headings
    const fileChunks = chunkText(
      files[fileKey as keyof typeof files] as string
    );

    // Read existing embeddings for this file
    const existingEmbeddings = readEmbeddingsForFile(fileKey);

    // Check if the number of chunks has changed for this file
    const existingChunksForFile = Object.keys(existingEmbeddings);
    const currentChunkCount = fileChunks.length;
    const previousChunkCount = existingChunksForFile.length;

    let shouldRegenerateFileEmbeddings = false;

    // If chunk count differs, we need to regenerate embeddings for this file
    if (currentChunkCount !== previousChunkCount) {
      outdatedFileKeys.push(fileKey);
      shouldRegenerateFileEmbeddings = !skipDocEmbeddingsIndex;
    }

    // Iterate over each chunk within the current file
    let resultForFile: Record<string, number[] | undefined> = {};
    for await (const chunkIndex of Object.keys(fileChunks)) {
      const chunkNumber = Number(chunkIndex) + 1; // Chunk number starts at 1

      const fileChunk = fileChunks[
        chunkIndex as keyof typeof fileChunks
      ] as string;

      const chunkKeyName = `chunk_${chunkNumber}`; // Unique key for the chunk within the file

      // Retrieve precomputed embedding if available and file hasn't changed
      const docEmbedding = !shouldRegenerateFileEmbeddings
        ? (existingEmbeddings[
            chunkKeyName as keyof typeof existingEmbeddings
          ] as number[] | undefined)
        : undefined;

      const embedding = docEmbedding; // Use existing embedding if available and valid

      // Update the file-scoped result object with the embedding
      resultForFile = { ...resultForFile, [chunkKeyName]: embedding };

      // Store the embedding and content in the in-memory vector store
      vectorStore.push({
        fileKey,
        chunkNumber,
        embedding,
        content: fileChunk,
        docUrl,
        docName: fileMetadata.title,
        priority: fileMetadata.priority,
      });
    }
  }

  logger.info(
    `Doc embeddings loaded: ${Object.keys(files).length} files, ${vectorStore.length} chunks`
  );

  if (outdatedFileKeys.length > 0) {
    logger.warn(
      `Doc embeddings outdated for ${outdatedFileKeys.length} files (chunk count changed): ${outdatedFileKeys.join(', ')}`
    );
  }
};

// Automatically index Markdown files. The doc assistant (`/api/ai/ask`,
// `/api/search/doc`) only backs the public website and the MCP server: in
// self-hosted mode the routes are not registered and the embeddings are not
// shipped, so skip loading ~130 MB of vectors at boot.
if (!isSelfHosted()) loadMarkdownFiles();

/**
 * Weights a chunk similarity by the priority of its source file.
 *
 * The bonus only reorders chunks of close relevance, e.g. a framework guide
 * ahead of a package reference answering the same query.
 *
 * @param similarity - Cosine similarity between the query and the chunk.
 * @param priority - Front matter priority of the source file, from 1 to 10.
 * @returns The ranking score of the chunk.
 */
const getRankingScore = (
  similarity: number,
  priority: number = DEFAULT_DOC_PRIORITY
): number => similarity + (PRIORITY_SIMILARITY_WEIGHT * priority) / 10;

/**
 * Searches the indexed documents for the most relevant chunks based on a query.
 * Utilizes cosine similarity to find the closest matching embeddings.
 *
 * @param query - The search query provided by the user
 * @param currentPage - Page the visitor reads: its best chunks come first, even
 *   under `minSimilarity`, to answer questions such as "what is this page about?"
 * @returns An array of the top matching document chunks' content
 */
export const searchChunkReference = async (
  query: string,
  maxResults: number = MAX_RELEVANT_CHUNKS_NB,
  minSimilarity: number = MIN_RELEVANT_CHUNKS_SIMILARITY,
  currentPage?: CurrentPage
): Promise<VectorStoreEl[]> => {
  // Generate an embedding for the user's query
  const queryEmbedding = await generateEmbedding(query);

  // Relevance gates the selection, priority only weighs in on the ranking
  const rankedChunks = vectorStore
    .filter((chunk) => chunk.embedding)
    .map((chunk) => {
      const similarity = cosineSimilarity(queryEmbedding, chunk.embedding!);

      return {
        chunk,
        similarity,
        rankingScore: getRankingScore(similarity, chunk.priority),
      };
    })
    .sort((chunkA, chunkB) => chunkB.rankingScore - chunkA.rankingScore);

  const currentPageChunks = rankedChunks
    .filter(({ chunk }) => isDocOfCurrentPage(chunk.docUrl, currentPage))
    .slice(0, MAX_CURRENT_PAGE_CHUNKS_NB);

  const relevantChunks = rankedChunks.filter(
    (rankedChunk) =>
      rankedChunk.similarity > minSimilarity &&
      !currentPageChunks.includes(rankedChunk)
  );

  // Best match first, so callers deduplicating by file keep the ranking
  return [...currentPageChunks, ...relevantChunks]
    .slice(0, maxResults)
    .map(({ chunk }) => chunk);
};

/**
 * Output budget per answer. Thinking tokens count toward it, so it must leave
 * room for reasoning on top of the visible answer (length is steered by PROMPT.md).
 */
const MAX_OUTPUT_TOKENS = 16_000;

/** Reasoning depth for the doc assistant (Anthropic `output_config.effort`). */
const REASONING_EFFORT = 'high';

const CHAT_GPT_PROMPT = readFileSync(join(__dirname, './PROMPT.md'), 'utf-8');

// Initial prompt configuration for the chatbot
export const initPrompt: ChatCompletionRequestMessage = {
  role: 'system',
  content: CHAT_GPT_PROMPT,
};

export type AskDocQuestionResult = {
  response: string;
  relatedFiles: string[];
};

export type AskDocQuestionOptions = {
  onMessage?: (chunk: string) => void;
  /** Receives the summarized reasoning of the model as it streams. */
  onReasoning?: (chunk: string) => void;
  /** URL of the page the visitor asks from. */
  pageUrl?: string;
};

/**
 * Handles the "Ask a question" endpoint in an Express.js route.
 * Processes user messages, retrieves relevant documents, and interacts with AI models to generate responses.
 *
 * @param messages - An array of chat messages from the user and assistant
 * @returns The assistant's response as a string
 */
export const askDocQuestion = async (
  messages: ChatCompletionRequestMessage[],
  aiConfig: AIConfig,
  options?: AskDocQuestionOptions
): Promise<AskDocQuestionResult> => {
  // Format the user's question to keep only the relevant keywords
  const query = messages
    .filter((message) => message.role === 'user')
    .map((message) => `- ${message.content}`)
    .join('\n');

  // Find relevant documents based on the user's question
  const currentPage = getCurrentPage(options?.pageUrl);
  const relevantFilesReferences = await searchChunkReference(
    query,
    MAX_RELEVANT_CHUNKS_NB,
    MIN_RELEVANT_CHUNKS_SIMILARITY,
    currentPage
  );

  // Integrate the relevant documents into the initial system prompt
  // Single pass: doc chunks may contain `$&` or `{{…}}`
  const systemPrompt = fillPromptTemplate(initPrompt.content, {
    currentPage: formatCurrentPage(currentPage),
    relevantFilesReferences:
      relevantFilesReferences.length === 0
        ? 'Not relevant file found related to the question.'
        : relevantFilesReferences
            .map((doc, idx) =>
              [
                '-----',
                '---',
                `chunkId: ${idx}`,
                `docChunk: "${doc.chunkNumber}/${doc.fileKey.length}"`,
                `docName: "${doc.docName}"`,
                `docUrl: "${doc.docUrl}"`,
                `---`,
                doc.content,
                `-----`,
              ].join('\n')
            )
            .join('\n\n'), // Insert relevant docs into the prompt
  });

  let processedMessages: ChatCompletionRequestMessage[] = messages;

  if (messages.length > 8) {
    const truncatedCount = messages.length - 8;
    const placeholderMessage = {
      role: 'system',
      content: `(truncated discussion, ${truncatedCount} more messages)`,
    } as const;

    processedMessages = [
      ...messages.slice(0, 3),
      placeholderMessage,
      ...messages.slice(-5),
    ];
  }

  if (!aiConfig) {
    throw new Error('Failed to initialize AI configuration');
  }

  // Use the AI SDK to stream the response
  let fullResponse = '';
  const stream = streamText({
    ...aiConfig,
    system: systemPrompt,
    messages: processedMessages,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    // Ignored by non-Anthropic providers
    providerOptions: {
      anthropic: {
        // `summarized` returns readable thinking; the default sends it empty
        thinking: { type: 'adaptive', display: 'summarized' },
        effort: REASONING_EFFORT,
      },
    },
  });

  // Process the stream
  for await (const part of stream.fullStream) {
    if (part.type === 'reasoning-delta') {
      options?.onReasoning?.(part.text);
    } else if (part.type === 'text-delta') {
      fullResponse += part.text;
      options?.onMessage?.(part.text);
    } else if (part.type === 'error') {
      throw part.error;
    }
  }

  // Extract unique related files
  const relatedFiles = [
    ...new Set(relevantFilesReferences.map((doc) => doc.fileKey)),
  ];

  // Return the assistant's response to the user
  return {
    response: fullResponse ?? 'Error: No result found',
    relatedFiles,
  };
};
