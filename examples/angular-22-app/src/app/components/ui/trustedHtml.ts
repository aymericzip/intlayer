import { inject, Pipe, type PipeTransform } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

/**
 * Marks HTML as safe for `[innerHTML]`. Only for HTML already filtered, such
 * as the output of `renderHTMLWithComponents`: never for raw user input. The
 * nodes of our dictionaries go through `useTrustedHTML` instead.
 */
@Pipe({ name: 'trustedHtml' })
export class TrustedHtmlPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform = (html: unknown): SafeHtml =>
    this.sanitizer.bypassSecurityTrustHtml(String(html));
}
