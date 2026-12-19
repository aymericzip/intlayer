import { transform } from '@solidjs/compiler';
import { file, plugin } from 'bun';

/** Compile Solid JSX for the DOM. */
plugin({
  name: 'solid-test',
  setup: (builder) => {
    builder.onLoad({ filter: /\.tsx$/ }, async ({ path }) => ({
      contents: transform(await file(path).text(), {
        filename: path,
        generate: 'dom',
      }).code,
      loader: 'ts',
    }));
  },
});
