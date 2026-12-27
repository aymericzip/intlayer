import { Button } from '@intlayer/design-system/button';
import { ArrowUp } from '@intlayer/design-system/icons';
import { AutoSizedTextArea } from '@intlayer/design-system/text-area';
import { playSound } from '@intlayer/design-system/utils';
import type { FC, KeyboardEvent } from 'react';
import { useIntlayer } from 'react-intlayer';

type ChatComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isSending?: boolean;
};

/** Message field of a chat. Enter sends, Shift + Enter adds a line. */
export const ChatComposer: FC<ChatComposerProps> = ({
  value,
  onChange,
  onSend,
  isSending = false,
}) => {
  const { writeAMessage, sendMessage } = useIntlayer('contact-chat');

  const handleSend = () => {
    onSend();
    if (value.trim()) playSound('send');
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // The Enter that validates a word of an input method does not send
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    event.preventDefault();
    if (!isSending) handleSend();
  };

  return (
    <div className="flex items-end gap-2 border-t border-text/10 p-3">
      <AutoSizedTextArea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        aria-label={writeAMessage.value}
        placeholder={writeAMessage.value}
        className="flex-1"
      />
      <Button
        type="button"
        size="icon-md"
        color="text"
        roundedSize="full"
        Icon={ArrowUp}
        onClick={handleSend}
        isLoading={isSending}
        disabled={!value.trim()}
        label={sendMessage.value}
      />
    </div>
  );
};
