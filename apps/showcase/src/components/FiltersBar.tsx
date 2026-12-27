import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { ChevronDown, SlidersHorizontal } from '@intlayer/design-system/icons';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import { PopoverStatic } from '@intlayer/design-system/popover';
import type { ChangeEvent } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCasesList } from '#/data/useCases';

interface FiltersBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedUseCases: string[];
  onUseCasesChange: (useCases: string[]) => void;
  isOpenSource: boolean;
  onOpenSourceChange: (isOpenSource: boolean) => void;
}

export const FiltersBar = ({
  searchQuery,
  onSearchChange,
  selectedUseCases,
  onUseCasesChange,
  isOpenSource,
  onOpenSourceChange,
}: FiltersBarProps) => {
  const content = useIntlayer('showcase-index');

  return (
    <Container
      border
      borderColor="neutral"
      className="sticky top-20 z-10 mx-auto w-full max-w-7xl bg-background/80 backdrop-blur-xl"
      roundedSize="2xl"
      padding="sm"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-60 flex-1">
          <SearchInput
            color="text"
            placeholder={content.showcase.searchPlaceholder.value}
            defaultValue={searchQuery}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              onSearchChange(e.target.value)
            }
            type="text"
          />
        </div>

        <PopoverStatic identifier="use-case-filter">
          <Button
            variant="hoverable"
            size="sm"
            color="text"
            label={content.showcase.filters.useCase.value}
          >
            <span className="flex items-center gap-2 text-sm">
              <SlidersHorizontal aria-hidden className="size-3.5" />
              <span>{content.showcase.filters.useCase}</span>
              <ChevronDown aria-hidden className="size-3.5" />
            </span>
          </Button>

          <PopoverStatic.Detail
            identifier="use-case-filter"
            xAlign="start"
            isFocusable
            isOverable
            className="bg-background"
          >
            <div className="flex min-w-48 flex-col gap-3 p-4">
              {useCasesList.map((uc) => (
                <Checkbox
                  key={uc}
                  name={uc}
                  label={uc}
                  size="sm"
                  checked={selectedUseCases.includes(uc)}
                  onChange={() => {
                    const newSelected = selectedUseCases.includes(uc)
                      ? selectedUseCases.filter((item) => item !== uc)
                      : [...selectedUseCases, uc];

                    onUseCasesChange(newSelected);
                  }}
                />
              ))}
            </div>
          </PopoverStatic.Detail>
        </PopoverStatic>
        <div className="shrink-0">
          <Checkbox
            name="opensource"
            color="text"
            size="sm"
            labelClassName="text-sm"
            label={content.showcase.filters.openSource}
            checked={isOpenSource}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              onOpenSourceChange(e.target.checked)
            }
          />
        </div>
      </div>
    </Container>
  );
};
