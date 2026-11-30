import { createFormatMessage } from './createFormatMessage';

/**
 * `use-intl/format-message/format-only`: upstream formats messages
 * precompiled by icu-minify. intlayer converts dictionaries at build time
 * instead, so string messages are formatted and precompiled arrays rejected.
 * `t.raw()` is not supported, as upstream.
 */
const formatMessage = createFormatMessage(false);

export default formatMessage;
