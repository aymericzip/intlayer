// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import {
  buildFrontMatter,
  getFrontMatterYaml,
  joinFrontMatter,
  splitFrontMatter,
} from './frontMatter';

describe('splitFrontMatter', () => {
  it('separates the front matter block from the body', () => {
    const markdown = '---\nkey: doc\nlocale: en\n---\n# Title\n';
    const { frontMatter, body } = splitFrontMatter(markdown);

    expect(frontMatter).toBe('---\nkey: doc\nlocale: en\n---\n');
    expect(body).toBe('# Title\n');
    expect(frontMatter + body).toBe(markdown);
  });

  it('returns the whole text as body without front matter', () => {
    expect(splitFrontMatter('# Title')).toEqual({
      frontMatter: '',
      body: '# Title',
    });
  });
});

describe('getFrontMatterYaml', () => {
  it.each([
    ['---\nkey: doc\ntags:\n  - a\n---\n', 'key: doc\ntags:\n  - a'],
    ['---\r\nkey: doc\r\n---\r\n', 'key: doc'],
    ['---\nkey: doc\n---', 'key: doc'],
  ])('strips the delimiters of %j', (frontMatter, yaml) => {
    expect(getFrontMatterYaml(frontMatter)).toBe(yaml);
  });

  it.each(['key: doc', ''])('reads back the YAML %j it wrapped', (yaml) => {
    const { frontMatter, body } = splitFrontMatter(
      `${buildFrontMatter(yaml)}# Title`
    );

    expect(body).toBe('# Title');
    expect(getFrontMatterYaml(frontMatter).trim()).toBe(yaml);
  });
});

describe('joinFrontMatter', () => {
  it.each([
    ['---\nkey: doc\n---\n', '---\nkey: doc\n---\n# Title'],
    ['---\nkey: doc\n---', '---\nkey: doc\n---\n# Title'],
    ['', '# Title'],
  ])('puts %j back before the body', (frontMatter, markdown) => {
    expect(joinFrontMatter(frontMatter, '# Title')).toBe(markdown);
  });
});
