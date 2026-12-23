import { onMounted, type Ref, shallowRef, watch } from 'vue';
import { useLocale } from 'vue-intlayer';

/** An event of the visit, as listed in the log. */
export type VisitEvent = {
  id: number;
  type: 'page_view' | 'goal';
  name: string;
  value?: number;
  date: Date;
};

/** What the caller tells about an event: the log adds its id and its time. */
type VisitEventInput = Omit<VisitEvent, 'id' | 'date'>;

/** Stamps an event with its id and the time it happened. */
const createVisitEvent = (event: VisitEventInput, id: number): VisitEvent => ({
  ...event,
  id,
  date: new Date(),
});

/**
 * Mirrors what the analytics provider records (page views on load and on
 * locale change) next to the goals tracked by the buttons. The log starts in
 * the browser: the pre-rendered HTML has an empty one.
 */
export const useVisitEvents = (): {
  events: Readonly<Ref<readonly VisitEvent[]>>;
  addEvent: (event: VisitEventInput) => void;
} => {
  const { locale } = useLocale();
  const events = shallowRef<readonly VisitEvent[]>([]);

  const addEvent = (event: VisitEventInput) => {
    events.value = [
      createVisitEvent(event, events.value.length),
      ...events.value,
    ];
  };

  onMounted(() => {
    watch(
      locale,
      (viewedLocale) => addEvent({ type: 'page_view', name: viewedLocale }),
      { immediate: true }
    );
  });

  return { events, addEvent };
};
