'use client';

import { Button } from '@components/Button';
import { Container } from '@components/Container';
import { DropDown, type PanelProps } from '@components/DropDown';
import { MoveVertical } from '@components/Icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useVersionSwitcher } from './VersionSwitcherContext';

export type VersionSwitcherProps = {
  panelProps?: Omit<PanelProps, 'identifier'>;
};

const DROPDOWN_IDENTIFIER = 'version-switcher';

export const VersionSwitcher: FC<VersionSwitcherProps> = ({ panelProps }) => {
  const { switchTo, versionSwitcherLabel, versionListLabel } =
    useIntlayer('version-switcher');
  const { selectedVersion, versions, setSelectedVersion } =
    useVersionSwitcher();

  if (versions.length === 0) {
    return <></>;
  }

  return (
    <div
      className="rounded-xl border border-text text-foreground transition-colors [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl"
      aria-label={versionListLabel.value}
    >
      <DropDown identifier={DROPDOWN_IDENTIFIER}>
        <DropDown.Trigger identifier={DROPDOWN_IDENTIFIER}>
          <div className="flex w-full items-center justify-between">
            <div className="px-2">{selectedVersion ?? 'LTS'}</div>
            <MoveVertical className="w-5 self-center" />
          </div>
        </DropDown.Trigger>

        <DropDown.Panel
          identifier={DROPDOWN_IDENTIFIER}
          isOverable
          isFocusable
          className="inset-s-auto inset-e-0"
          {...panelProps}
        >
          <Container
            className="max-h-[80vh] min-w-28"
            separator="y"
            role="listbox"
            transparency="xs"
            border
            roundedSize="2xl"
            borderColor="text"
            aria-label={versionSwitcherLabel.value}
            isScrollable
          >
            <ol className="divide-y divide-dashed divide-text/20 p-1">
              {versions.reverse().map((version) => (
                <li className="px-1.5 py-1" key={version}>
                  <Button
                    onClick={() => setSelectedVersion(version)}
                    label={`${switchTo} v${version}`}
                    isActive={selectedVersion === version}
                    variant="hoverable"
                    color="text"
                    isFullWidth
                    textAlign="left"
                    size="sm"
                  >
                    <div className="flex flex-1 flex-row items-center justify-between gap-3 px-2 py-1 text-sm text-muted-foreground">
                      {version}
                    </div>
                  </Button>
                </li>
              ))}
            </ol>
          </Container>
        </DropDown.Panel>
      </DropDown>
    </div>
  );
};
