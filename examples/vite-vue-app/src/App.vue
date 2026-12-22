<script setup lang="ts">
/**
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 * Each demo sits in a `Suspense`, whose fallback holds its place while an
 * async setup runs.
 */
import { getHTMLTextDir, getLocaleLang } from 'intlayer';
import { onMounted, watch } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import Header from './components/layout/Header.vue';
import Hero from './components/layout/Hero.vue';
import TableOfContents from './components/layout/TableOfContents.vue';
import FeatureCard from './components/ui/FeatureCard.vue';
import { featureCards } from './features/featureCards';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { applyHeadTags } from './utils/headTags';

const content = useIntlayer('showcase');
const { locale } = useLocale();

const cardIds = featureCards.map((featureCard) => featureCard.id);

/**
 * Keeps `<html lang dir>` and the localized `<head>` tags (title, canonical,
 * hreflang, Open Graph) in step with the locale after a client switch: the
 * same tags the pre-render writes.
 */
const syncDocumentHead = () => {
  document.documentElement.lang = getLocaleLang(locale.value);
  document.documentElement.dir = getHTMLTextDir(locale.value);
  applyHeadTags(getShowcaseHead(locale.value));
};

onMounted(syncDocumentHead);
watch(locale, syncDocumentHead);
</script>

<template>
  <div class="min-h-screen">
    <Header />

    <div class="mx-auto max-w-7xl border-border min-[80rem]:border-x">
      <Hero :feature-count="featureCards.length" />

      <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside class="hidden border-e border-border lg:block">
          <div class="sticky top-14 p-4">
            <TableOfContents :card-ids="cardIds" />
          </div>
        </aside>

        <main class="min-w-0">
          <FeatureCard
            v-for="(featureCard, index) in featureCards"
            :key="featureCard.id"
            :card-id="featureCard.id"
            :index="index + 1"
            :total="featureCards.length"
            :docs-path="featureCard.docsPath"
            :sources="featureCard.sources"
          >
            <Suspense>
              <component :is="featureCard.Demo" />
              <template #fallback>
                <div class="h-48 rounded-xl border border-border bg-card" />
              </template>
            </Suspense>
          </FeatureCard>
        </main>
      </div>

      <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
        <content.footer />
      </footer>
    </div>
  </div>
</template>
