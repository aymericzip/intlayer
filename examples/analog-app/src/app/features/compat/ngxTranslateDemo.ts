import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  TranslatePipe,
  TranslateService,
  TranslateSlotDirective,
  TranslateSlotsComponent,
} from '@intlayer/ngx-translate';
import { useIntlayer } from 'angular-intlayer';
import { DemoRow } from '../../components/ui/demoRow';

/** The calls shown next to each result, as written in the template. */
const CALLS = {
  interpolation: "{{ 'compat-demo.greeting' | translate: { name: 'Ada' } }}",
  plural: "translate.instant('compat-demo.clicks', { count })",
  richText:
    '<span translateSlots="compat-demo.rich">\n  <ng-template translateSlot="product">\n    <strong>Intlayer</strong>\n  </ng-template>\n</span>',
} as const;

/**
 * ngx-translate code, unchanged: the `translate` pipe, `TranslateService` and
 * `translateSlots`. The first segment of a key is the dictionary, and the
 * locale is Intlayer's.
 */
@Component({
  selector: 'app-ngx-translate-demo',
  imports: [
    DemoRow,
    TranslatePipe,
    TranslateSlotDirective,
    TranslateSlotsComponent,
  ],
  template: `
    <app-demo-row
      [api]="content().rows.interpolation"
      [call]="calls.interpolation"
    >
      {{ 'compat-demo.greeting' | translate: { name: 'Ada' } }}
    </app-demo-row>
    <app-demo-row [api]="content().rows.plural" [call]="calls.plural">
      {{ clicks() }}
    </app-demo-row>
    <app-demo-row [api]="content().rows.richText" [call]="calls.richText">
      <span translateSlots="compat-demo.rich">
        <ng-template translateSlot="product">
          <strong class="font-semibold">Intlayer</strong>
        </ng-template>
      </span>
    </app-demo-row>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxTranslateDemo {
  /** Value of the shared counter, above the tabs. */
  readonly count = input.required<number>();

  private readonly translate = inject(TranslateService);

  protected readonly content = useIntlayer('compat-card');
  protected readonly calls = CALLS;
  /** `instant` reads the locale signal: the computed follows the switch. */
  protected readonly clicks = computed(() =>
    this.translate.instant('compat-demo.clicks', { count: this.count() })
  );
}
