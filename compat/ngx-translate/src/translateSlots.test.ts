// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, it, vi } from 'bun:test';
import { Component, signal, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import * as upstream from '@ngx-translate/core';
import { TranslateDefaultParser } from './handlers';
import { TranslateService } from './translateService';
import {
  TranslateSlotDirective,
  TranslateSlotsComponent,
} from './translateSlots';
// The real built config loads esbuild, which breaks under jsdom.
vi.mock('@intlayer/config/built', () => ({
  internationalization: { defaultLocale: 'en', locales: ['en'] },
  log: { mode: 'disabled' },
}));
vi.mock('angular-intlayer', () => ({ createIntlayerClient: vi.fn() }));
vi.mock('./registryLookup', () => ({ lookupRegistryTranslation: vi.fn() }));
const compat = {
  TranslateSlotDirective,
  TranslateSlotsComponent,
  TranslateService,
  TranslateDefaultParser,
};

type SlotsApi = {
  TranslateSlotDirective: Type<unknown>;
  TranslateSlotsComponent: Type<unknown>;
  TranslateService: Type<unknown>;
  TranslateDefaultParser:
    | typeof TranslateDefaultParser
    | typeof upstream.TranslateDefaultParser;
};

/** Renders both implementations with the same translations and projected templates. */
const render = (api: SlotsApi, template: string, messages: string[]) => {
  class Host {
    parameters = { name: 'Ada' };
  }
  Component({
    standalone: true,
    imports: [api.TranslateSlotDirective, api.TranslateSlotsComponent],
    template,
  })(Host);
  const message = signal('');
  const parser = new api.TranslateDefaultParser();
  TestBed.configureTestingModule({
    imports: [Host],
    providers: [
      {
        provide: api.TranslateService,
        useValue: {
          instant: (_key: string, parameters: Record<string, unknown>) =>
            parser.interpolate(message(), parameters),
        },
      },
    ],
  });
  try {
    const fixture = TestBed.createComponent(Host);
    return messages.map((value) => {
      message.set(value);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement.querySelector('p');
      return {
        text: host.textContent,
        links: [...host.querySelectorAll('a')].map((link) => link.outerHTML),
      };
    });
  } finally {
    TestBed.resetTestingModule();
  }
};

describe('rich translation slots', () => {
  beforeAll(() =>
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting())
  );
  afterAll(() => TestBed.resetTestEnvironment());

  it('updates projected content across repeated, reordered and absent placeholders', () => {
    const template =
      '<p translateSlots="message" [translateParams]="parameters"><ng-template translateSlot="link"><a href="/terms">Terms</a></ng-template><ng-template translateSlot="label">Label</ng-template></p>';
    const messages = [
      '{{name}}: {{link}} + {{label}} + {{link}}',
      '{{label}} then {{link}}',
      'Plain text',
    ];
    const expected = render(upstream, template, messages);
    expect(expected[0]?.text).toBe('Ada: Terms + Label + Terms');
    expect(render(compat, template, messages)).toEqual(expected);
  });

  it.each([
    [
      '<ng-template translateSlot="link"></ng-template><ng-template translateSlot="link"></ng-template>',
      'duplicate translateSlot "link"',
    ],
    [
      '<ng-template translateSlot="name"></ng-template>',
      'translateSlot "name" is also passed in translateParams',
    ],
  ])('matches invalid slot diagnostics %#', (slots, diagnostic) => {
    for (const api of [upstream, compat]) {
      expect(() =>
        render(
          api,
          `<p translateSlots="message" [translateParams]="parameters">${slots}</p>`,
          ['Hello']
        )
      ).toThrow(diagnostic);
    }
  });
});
