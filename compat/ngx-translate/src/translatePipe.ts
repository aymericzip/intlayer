import * as i0 from '@angular/core';
import { inject, type PipeTransform, type Signal } from '@angular/core';
import type {
  FactoryDeclaration,
  PipeDeclaration,
} from './partialDeclarations';
import { TranslateService } from './translateService';
import type { InterpolationParameters, Translation } from './types';
import { equals, isDict, isString } from './util';

/**
 * Quoted strings and unquoted keys of an object literal. Reading strings as a
 * whole keeps the colons and braces they contain.
 */
const LITERAL_TOKEN = /"(?:[^"\\]|\\.)*"|'((?:[^'\\]|\\.)*)'|([\w$]+)(?=\s*:)/g;

/** Rewrites an object literal (`{ name: 'Ada' }`) as JSON. */
const toJson = (literal: string): string =>
  literal.replace(
    LITERAL_TOKEN,
    (token, singleQuoted: string | undefined, key: string | undefined) => {
      if (key !== undefined) return `"${key}"`;
      if (singleQuoted === undefined) return token;

      const content = singleQuoted.replace(/\\.|"/g, (character) => {
        if (character === "\\'") return "'";
        return character === '"' ? '\\"' : character;
      });
      return `"${content}"`;
    }
  );

/** Parameters given to the pipe: an object, or its literal as a string. */
const readParams = (argument: unknown): InterpolationParameters | undefined => {
  if (isDict(argument)) return argument;
  if (!isString(argument) || !argument) return undefined;

  try {
    return JSON.parse(toJson(argument)) as InterpolationParameters;
  } catch {
    throw new SyntaxError(
      `@intlayer/ngx-translate: the translate pipe cannot read its parameters, "${argument}" is not an object literal.`
    );
  }
};

/** The last translation requested by a pipe instance. */
type PipeRequest = {
  query: string;
  params: InterpolationParameters | undefined;
  translation: Signal<Translation>;
};

/**
 * `{{ 'home.title' | translate: { name } }}` — impure pipe reading a
 * translation signal, so the view refreshes on language change.
 */
export class TranslatePipe implements PipeTransform {
  private readonly translateService = inject(TranslateService);
  private lastRequest: PipeRequest | undefined;

  transform(
    query: string | undefined | null,
    ...args: unknown[]
  ): Translation | undefined | null {
    if (!query) return query;

    const params = readParams(args[0]);
    let request = this.lastRequest;

    // The pipe is impure: only a new request creates a signal.
    if (request?.query !== query || !equals(request.params, params)) {
      request = {
        query,
        params,
        translation: this.translateService.translate(query, params),
      };
      this.lastRequest = request;
    }

    return request.translation();
  }

  static ɵfac: i0.ɵɵFactoryDeclaration<TranslatePipe, never> =
    i0.ɵɵngDeclareFactory({
      minVersion: '12.0.0',
      version: '17.0.0',
      ngImport: i0,
      type: TranslatePipe,
      deps: [],
      target: i0.ɵɵFactoryTarget.Pipe,
    } as FactoryDeclaration) as never;
  static ɵpipe: i0.ɵɵPipeDeclaration<TranslatePipe, 'translate', true> =
    i0.ɵɵngDeclarePipe({
      minVersion: '14.0.0',
      version: '17.0.0',
      ngImport: i0,
      type: TranslatePipe,
      isStandalone: true,
      name: 'translate',
      pure: false,
    } as PipeDeclaration) as never;
}
