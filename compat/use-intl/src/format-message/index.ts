import { createFormatMessage } from './createFormatMessage';

/**
 * `use-intl/format-message`: formats an ICU message at runtime. `t.raw()` is
 * supported.
 */
const formatMessage = createFormatMessage(true);

export default formatMessage;
