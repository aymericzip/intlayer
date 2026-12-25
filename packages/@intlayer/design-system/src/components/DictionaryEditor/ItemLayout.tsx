import { cn } from '@utils/cn';
import type { FC, HTMLAttributes, ReactNode } from 'react';
import { Accordion } from '../Accordion';

interface ItemWrapperProps extends HTMLAttributes<HTMLDivElement> {
  level: number;
  children: ReactNode;
  title: string;
  description: string;
  rightParam?: ReactNode;
  isSelected: boolean;
}

export const ItemLayout: FC<ItemWrapperProps> = ({
  level,
  title,
  description,
  children,
  rightParam,
  isSelected,
  ...props
}) => (
  <div
    className={cn(
      'rounded-md p-2 transition',
      'hover:bg-card/30 [&:has(.section:hover)]:bg-transparent',
      level === 2 && 'hover:bg-card/30',
      level >= 3 && '',
      isSelected === true && 'bg-card/40'
    )}
    {...props}
  >
    <Accordion
      isOpen={isSelected}
      label={title}
      header={
        <div className="flex w-full min-w-0 flex-col gap-0.5 text-start">
          <div className="flex w-full items-center justify-between">
            <span
              className={cn(
                'font-medium',
                level === 0 ? 'text-base' : 'text-sm'
              )}
            >
              {title}
            </span>
            {rightParam && (
              <div className="flex w-auto items-center justify-between p-3">
                {rightParam}
              </div>
            )}
          </div>
          {description && (
            <p dir="auto" className="truncate text-sm font-normal text-neutral">
              {description}
            </p>
          )}
        </div>
      }
    >
      <div className="size-full px-2">{children}</div>
    </Accordion>
  </div>
);
