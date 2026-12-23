<script setup lang="ts">
/**
 * The showcase page. `nuxt-intlayer` serves it at `/` for English and adds a
 * `/:locale(fr|es|…)` route for the other locales; its plugin hands the
 * locale of the URL to vue-intlayer before the page renders, on the server
 * and in the browser.
 *
 * The page is one ruled sheet, as on intlayer.org: the content sits between
 * two vertical hairlines and every section is closed by a horizontal one.
 * Each demo sits in a `Suspense`, whose fallback holds its place while an
 * async setup runs.
 */
import { useIntlayer } from 'vue-intlayer';
import { definePageMeta } from '#imports';
import Header from '~/components/layout/Header.vue';
import Hero from '~/components/layout/Hero.vue';
import TableOfContents from '~/components/layout/TableOfContents.vue';
import FeatureCard from '~/components/ui/FeatureCard.vue';
import { useShowcaseHead } from '~/composables/useShowcaseHead';
import { featureCards } from '~/features/featureCards';

// `/`, `/fr` and `/es` render the same page: one key keeps it mounted on a
// locale switch, so the open tabs and the loaded demos stay as they are
definePageMeta({ key: 'showcase' });

const { footer } = useIntlayer('showcase');

const cardIds = featureCards.map((featureCard) => featureCard.id);

useShowcaseHead();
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
        {{ footer }}
      </footer>
    </div>
  </div>
</template>
