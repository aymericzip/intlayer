import { CodeBlock } from '@intlayer/design-system/ide';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  getStepRange,
  SCHEMA_CODE,
  SCHEMA_STEPS,
  type SchemaStepKey,
} from './schemaExample';

/** Position of the lines of a step, over the code. */
const getLineStyle = (key: SchemaStepKey) => {
  const { firstLine, lineCount } = getStepRange(key);

  return {
    top: `calc(var(--line-height) * ${firstLine})`,
    height: `calc(var(--line-height) * ${lineCount})`,
  };
};

type SchemaCodeProps = {
  activeKey: SchemaStepKey;
  onSelect: (key: SchemaStepKey) => void;
};

/** Schema of the sample table, each field being a button. */
export const SchemaCode: FC<SchemaCodeProps> = ({ activeKey, onSelect }) => {
  const { schema } = useIntlayer('database-page');

  return (
    <div
      dir="ltr"
      className="relative [--line-height:1.25rem] lg:[--line-height:1.75rem]"
    >
      <span
        aria-hidden
        style={getLineStyle(activeKey)}
        className="absolute inset-x-0 border-s-2 border-text bg-text/5 transition-[top,height] duration-300 ease-out motion-reduce:transition-none"
      />
      <CodeBlock
        lang="typescript"
        className="px-4 text-xs md:px-6 lg:text-sm [&_code]:leading-(--line-height) [&_pre]:leading-(--line-height)"
      >
        {SCHEMA_CODE}
      </CodeBlock>
      {SCHEMA_STEPS.map(({ key }) => (
        <button
          key={key}
          type="button"
          aria-label={`${schema.highlight.value} ${key}`}
          aria-pressed={key === activeKey}
          onClick={() => onSelect(key)}
          style={getLineStyle(key)}
          className={cn(
            'absolute inset-x-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset',
            key !== activeKey && 'hover:bg-text/5'
          )}
        />
      ))}
    </div>
  );
};
