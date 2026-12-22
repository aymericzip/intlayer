import { computed, onMounted, ref } from 'vue';
import { stringifyQuery } from 'vue-router';
import { useRoute } from '#imports';

/**
 * Path and query string of the current route, as `getForcedFlagsUrl` takes
 * them. The query stays empty until the page is mounted: the pre-rendered HTML
 * is the same for every query, and Vue does not repair an `href` that differs
 * during hydration.
 */
export const useHydratedLocation = () => {
  const route = useRoute();
  const isMounted = ref(false);

  onMounted(() => {
    isMounted.value = true;
  });

  return computed(() => ({
    pathname: route.path,
    search: isMounted.value ? stringifyQuery(route.query) : '',
  }));
};
