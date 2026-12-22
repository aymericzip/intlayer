import { type Handle, unsafeHTML } from 'remix/component';

/** HTML rendered by an Intlayer renderer, inserted as is. */
export const HTMLFragment = (handle: Handle<{ html: string }>) => () => (
  <div innerHTML={unsafeHTML(handle.props.html)} />
);
