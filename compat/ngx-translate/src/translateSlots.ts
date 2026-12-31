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

/** A piece of the translated message: plain text, or a projected template. */
type MessagePart = {
  id: string;
  text?: string;
  template?: TemplateRef<unknown>;
};

/** Placeholder value standing for the slot at `index` in the message. */
const toSlotMarker = (index: number): string => `\uE000${index}\uE001`;

/** Splits a message on its slot markers, keeping their indexes. */
const SLOT_MARKER = /\uE000(\d+)\uE001/;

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

  /** Translation parameters, with a marker in place of each slot. */
  private readonly markedParams = computed<InterpolationParameters>(() => {
    const params = this.translateParams();
    const markers: Record<string, string> = {};

    this.slots().forEach((slot, index) => {
      const name = slot.name();

      if (Object.hasOwn(markers, name)) {
        throw new Error(
          `@intlayer/ngx-translate: several templates use translateSlot "${name}", give each one its own name.`
        );
      }
      if (getValue(params, name) !== undefined) {
        throw new Error(
          `@intlayer/ngx-translate: "${name}" is both a translateSlot and a translateParams entry.`
        );
      }
      markers[name] = toSlotMarker(index);
    });

    return { ...params, ...markers };
  });

  protected readonly parts = computed(() => {
    const key = this.key();
    const translation = this.translate.instant(key, this.markedParams());
    const message = typeof translation === 'string' ? translation : key;
    const slots = this.slots();
    const useCounts = slots.map(() => 0);
    const parts: MessagePart[] = [];

    // Texts are at even positions, slot indexes at odd ones.
    message.split(SLOT_MARKER).forEach((segment, position) => {
      if (position % 2 === 0) {
        if (segment) parts.push({ id: `${position}`, text: segment });
        return;
      }

      const slotIndex = Number(segment);
      const slot = slots[slotIndex];
      if (!slot) return;

      // Stable across reordering, so Angular moves the template's nodes.
      const useIndex = useCounts[slotIndex]!++;
      parts.push({
        id: `${slot.name()}#${useIndex}`,
        template: slot.template,
      });
    });

    return parts;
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
      '@for (part of parts(); track part.id) {@if (part.template; as template) {<ng-container [ngTemplateOutlet]="template" />} @else {{{ part.text }}}}',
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
