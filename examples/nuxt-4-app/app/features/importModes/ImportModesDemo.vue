<script setup lang="ts">
/** The three import modes side by side, with the requests each one makes. */
import { useIntlayer } from 'vue-intlayer';
import Notice from '../../components/ui/Notice.vue';
import DynamicContent from './DynamicContent.vue';
import FetchContent from './FetchContent.vue';
import { isDevelopment } from './isDevelopment';
import ModePanel from './ModePanel.vue';
import OutsideComponent from './OutsideComponent.vue';
import StaticContent from './StaticContent.vue';

const content = useIntlayer('import-modes-card');
</script>

<template>
  <div class="flex flex-col gap-4">
    <Notice v-if="isDevelopment" tone="warning">
      <content.devNotice />
    </Notice>
    <div class="grid gap-4 lg:grid-cols-3">
      <ModePanel mode="static" dictionary-key="import-mode-static">
        <StaticContent />
      </ModePanel>
      <ModePanel mode="dynamic" dictionary-key="import-mode-dynamic">
        <DynamicContent />
      </ModePanel>
      <ModePanel mode="fetch" dictionary-key="import-mode-fetch">
        <FetchContent />
      </ModePanel>
    </div>
    <OutsideComponent />
  </div>
</template>
