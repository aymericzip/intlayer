import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { TechLogo, type TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import { type Framework, useFramework } from './FrameworkContext';

type FrameworkChoice = {
  content: React.ReactNode;
  value: Framework;
};

type FrameworkSelectorProps = {
  frameworks?: Framework[];
  /** Framework shown as picked, when it is not the one of the context. */
  value?: Framework;
  /** Called when the visitor picks a framework. */
  onSelect?: (framework: Framework) => void;
};

const allFrameworks: { value: Framework; logo: TechLogoName }[] = [
  { value: 'next', logo: 'nextjs' },
  { value: 'react', logo: 'react' },
  { value: 'vue', logo: 'vue' },
  { value: 'svelte', logo: 'svelte' },
  { value: 'lit', logo: 'lit' },
  { value: 'angular', logo: 'angular' },
  { value: 'preact', logo: 'preact' },
  { value: 'solid', logo: 'solid' },
  { value: 'vanilla', logo: 'vanilla' },
];

export const FrameworkSelector = ({
  frameworks,
  value: shownFramework,
  onSelect,
}: FrameworkSelectorProps) => {
  const { framework: pickedFramework, setFramework } = useFramework();
  const framework = shownFramework ?? pickedFramework;

  const filtered = frameworks
    ? allFrameworks.filter((f) => frameworks.includes(f.value))
    : allFrameworks;

  const choices: FrameworkChoice[] = filtered.map(({ value, logo }) => ({
    value,
    content: (
      <TechLogo
        name={logo}
        aria-label={logo}
        className={cn(
          'size-4',
          value === 'next' &&
            (framework === value ? 'text-text-opposite' : 'text-foreground'),
          framework !== value && 'opacity-60 grayscale-60'
        )}
      />
    ),
  }));

  return (
    <SwitchSelector
      choices={choices}
      value={framework}
      onChange={(selectedFramework: Framework) => {
        setFramework(selectedFramework);
        onSelect?.(selectedFramework);
      }}
      size="sm"
      color="neutral"
    />
  );
};
