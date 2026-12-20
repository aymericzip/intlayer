import { MarkdownRenderer } from '@intlayer/design-system/mark-down-render';
import { cn } from '@intlayer/design-system/utils';
import type { ComponentProps, FC, HTMLAttributes } from 'react';

export enum ChatBumbleType {
  QUESTION = 'question',
  ANSWER = 'answer',
}

/**
 * Stacks the answer's markdown blocks. Without it, paragraphs and code blocks
 * carry no margin and touch each other.
 */
const AnswerMarkdownWrapper: FC<ComponentProps<'div'>> = ({
  className,
  ...props
}) => <div className={cn('flex flex-col gap-4', className)} {...props} />;

type ChatBumbleProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  type: ChatBumbleType;
  children: string;
};

export const ChatBumble: FC<ChatBumbleProps> = ({
  children,
  type,
  ...props
}) => {
  return (
    <div
      className={cn(
        type === ChatBumbleType.QUESTION &&
          'ms-auto me-4 w-auto max-w-[90%] rounded-xl rounded-se-none bg-text/95 px-8 py-2 whitespace-pre-wrap text-text-opposite',
        type === ChatBumbleType.ANSWER &&
          'w-full px-4 text-text/65 dark:text-text/50'
      )}
      {...props}
    >
      {type === ChatBumbleType.ANSWER ? (
        <MarkdownRenderer wrapper={AnswerMarkdownWrapper}>
          {children}
        </MarkdownRenderer>
      ) : (
        children
      )}
    </div>
  );
};
