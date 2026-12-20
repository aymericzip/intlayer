import { NgTemplateOutlet } from '@angular/common';
import * as i0 from '@angular/core';
import {
  computed,
  contentChildren,
  inject,
  input,
  TemplateRef,
} from '@angular/core';
import type {
  ComponentDeclaration,
  DirectiveDeclaration,
  FactoryDeclaration,
} from './partialDeclarations';
import { TranslateService } from './translateService';
import type { InterpolationParameters } from './types';
import { getValue } from './util';

type SlotPart = { id: string; text?: string; template?: TemplateRef<unknown> };

/** Names a template for interpolation into a translated message. */
export class TranslateSlotDirective {
  readonly name = input.required<string>({ alias: 'translateSlot' });
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
  static ɵfac: i0.ɵɵFactoryDeclaration<TranslateSlotDirective, never> =
    i0.ɵɵngDeclareFactory({
      minVersion: '12.0.0',
      version: '22.2.3',
      ngImport: i0,
      type: TranslateSlotDirective,
      deps: [],
      target: i0.ɵɵFactoryTarget.Directive,
    } as FactoryDeclaration) as never;
  static ɵdir: i0.ɵɵDirectiveDeclaration<
    TranslateSlotDirective,
    'ng-template[translateSlot]',
    never,
    {
      name: {
        alias: 'translateSlot';
        required: true;
        isSignal: true;
      };
    },
    {},
    never,
    never,
    true,
    never
  > = i0.ɵɵngDeclareDirective({
    minVersion: '17.1.0',
    version: '22.2.3',
    type: TranslateSlotDirective,
    isStandalone: true,
    selector: 'ng-template[translateSlot]',
    inputs: {
      name: {
        classPropertyName: 'name',
        publicName: 'translateSlot',
        isSignal: true,
        isRequired: true,
        transformFunction: null,
      },
    },
    ngImport: i0,
  } as DirectiveDeclaration) as never;
}

/** Projects named templates at each occurrence of a translation placeholder. */
export class TranslateSlotsComponent {
  readonly key = input.required<string>({ alias: 'translateSlots' });
  readonly translateParams = input<InterpolationParameters>();
  private readonly translate = inject(TranslateService);
  private readonly slots = contentChildren(TranslateSlotDirective);
  private readonly marker = `\uE000${Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)}\uE000`;

  protected readonly parts = computed(() => {
    const slots = this.slots();
    const parameters = { ...this.translateParams() };
    const names = new Set<string>();
    for (const [index, slot] of slots.entries()) {
      const name = slot.name();
      if (names.has(name))
        throw new Error(
          `@ngx-translate/core: duplicate translateSlot "${name}".`
        );
      if (getValue(this.translateParams(), name) !== undefined)
        throw new Error(
          `@ngx-translate/core: translateSlot "${name}" is also passed in translateParams.`
        );
      names.add(name);
      parameters[name] = `${this.marker}${index}${this.marker}`;
    }

    const translation = this.translate.instant(this.key(), parameters);
    const occurrences = new Map<string, number>();
    return (typeof translation === 'string' ? translation : this.key())
      .split(this.marker)
      .flatMap<SlotPart>((chunk, index) => {
        if (index % 2 === 0)
          return chunk ? [{ id: `text:${index}`, text: chunk }] : [];
        const slot = slots[Number(chunk)]!;
        const name = slot.name();
        const occurrence = occurrences.get(name) ?? 0;
        occurrences.set(name, occurrence + 1);
        return [{ id: `slot:${name}:${occurrence}`, template: slot.template }];
      });
  });
  static ɵfac: i0.ɵɵFactoryDeclaration<TranslateSlotsComponent, never> =
    i0.ɵɵngDeclareFactory({
      minVersion: '12.0.0',
      version: '22.2.3',
      ngImport: i0,
      type: TranslateSlotsComponent,
      deps: [],
      target: i0.ɵɵFactoryTarget.Component,
    } as FactoryDeclaration) as never;
  static ɵcmp: i0.ɵɵComponentDeclaration<
    TranslateSlotsComponent,
    '[translateSlots]',
    never,
    {
      key: {
        alias: 'translateSlots';
        required: true;
        isSignal: true;
      };
      translateParams: {
        alias: 'translateParams';
        required: false;
        isSignal: true;
      };
    },
    {},
    ['slots'],
    never,
    true,
    never
  > = i0.ɵɵngDeclareComponent({
    minVersion: '17.0.0',
    version: '22.2.3',
    type: TranslateSlotsComponent,
    isStandalone: true,
    selector: '[translateSlots]',
    inputs: {
      key: {
        classPropertyName: 'key',
        publicName: 'translateSlots',
        isSignal: true,
        isRequired: true,
        transformFunction: null,
      },
      translateParams: {
        classPropertyName: 'translateParams',
        publicName: 'translateParams',
        isSignal: true,
        isRequired: false,
        transformFunction: null,
      },
    },
    queries: [
      {
        propertyName: 'slots',
        predicate: TranslateSlotDirective,
        isSignal: true,
      },
    ],
    ngImport: i0,
    template:
      '@for (part of parts(); track part.id) {\n    @if (part.template) {\n        <ng-container [ngTemplateOutlet]="part.template" />\n    } @else {\n        <ng-container>{{ part.text }}</ng-container>\n    }\n}\n',
    dependencies: [
      {
        kind: 'directive',
        type: NgTemplateOutlet,
        selector: '[ngTemplateOutlet]',
        inputs: [
          'ngTemplateOutletContext',
          'ngTemplateOutlet',
          'ngTemplateOutletInjector',
        ],
      },
    ],
    changeDetection: i0.ChangeDetectionStrategy.OnPush,
  } as ComponentDeclaration) as never;
}
