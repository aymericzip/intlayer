import { describe, expect, it } from 'bun:test';
import { buildCallbackPage } from './callbackPage';

describe('buildCallbackPage', () => {
  it('closes the tab when there is nothing to copy', () => {
    const page = buildCallbackPage({ title: 'Done', message: 'Go back.' });

    expect(page).toStartWith('<!DOCTYPE html>');
    expect(page).toContain('<h1>Done</h1>');
    expect(page).toContain('window.close()');
    expect(page).not.toContain('id="copy-button"');
  });

  it('keeps the tab open to copy the .env content', () => {
    const page = buildCallbackPage({
      title: 'Done',
      message: 'Copy.',
      envFileContent: 'CLIENT_ID=id\nCLIENT_SECRET=a=b',
    });

    expect(page).toContain('<span class="name">CLIENT_ID=</span>id');
    expect(page).toContain('<span class="name">CLIENT_SECRET=</span>a=b');
    expect(page).toContain('id="copy-button"');
    expect(page).not.toContain('window.close()');
  });

  it('escapes the inserted texts', () => {
    const page = buildCallbackPage({
      title: '<img>',
      message: '"quoted"',
      envFileContent: 'ID=<script>alert(1)</script>',
    });

    expect(page).not.toContain('<img>');
    expect(page).not.toContain('<script>alert(1)');
    expect(page).toContain('&quot;quoted&quot;');
  });

  it('loads nothing from the network but the favicon', () => {
    const favicon = 'href="https://intlayer.org/favicon.ico"';
    const page = buildCallbackPage({ title: 'Done', message: 'Go back.' });

    expect(page).toContain(favicon);
    expect(page.replace(favicon, '')).not.toMatch(/https?:|src=|@import/);
  });
});
