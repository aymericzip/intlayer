'use client';

import {
  useAuditContentDeclarationMetadata,
  useGetDictionaries,
  useGetProjects,
  useGetTags,
} from '@api/index';
import { useSession } from '@api/useAuth';
import { Button } from '@components/Button';
import { Container } from '@components/Container';
import {
  Form,
  FormButton,
  FormEditableFieldInput,
  FormEditableFieldTextArea,
  FormInput,
  FormMultiSelect,
  useForm,
  useFormState,
  useWatch,
} from '@components/Form';
import { Input } from '@components/Input';
import { Loader } from '@components/Loader';
import { PopoverStatic } from '@components/Popover';
import { MultiSelect } from '@components/Select';
import { useDictionariesRecord, useEditedContent } from '@editor/index';
import { parseItemId } from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  ImportMode,
  LocalDictionaryId,
} from '@intlayer/types/dictionary';
import { cn } from '@utils/cn';
import { AnimatePresence, m } from 'framer-motion';
import {
  Book,
  Boxes,
  ChevronDown,
  Cloud,
  Database,
  Laptop,
  Layers,
  Package,
  RefreshCw,
  Settings,
  Shapes,
  WandSparkles,
  Zap,
} from 'lucide-react';
import { type FC, useEffect, useId, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DictionaryMetadataForm } from '../DictionaryMetadata/DictionaryMetadataForm';
import {
  formatDictionaryVariant,
  parseDictionaryVariant,
} from '../dictionaryVariant';
import {
  compareOptionalItemIds,
  isSameDictionary,
} from '../SiblingSwitcher/siblingSelection';
import { LinkedDictionariesTable } from './LinkedDictionariesTable';
import { type LinkedTag, LinkedTagsTable } from './LinkedTagsTable';
import { OptionField, type OptionFieldOption } from './OptionField';
import { StructuredVariantFieldsEditor } from './StructuredVariantFieldsEditor';
import { useDictionaryDetailsSchema } from './useDictionaryDetailsSchema';

type DictionaryDetailsProps = {
  dictionary: Dictionary;
  mode: ('local' | 'remote')[];
  onSelectSibling?: (dictionary: Dictionary) => void;
  /** Dictionaries sharing the key; fetched by key when omitted. */
  siblings?: Dictionary[];
  /** Opens a dictionary of another key (same-tags table). */
  onOpenDictionary?: (dictionary: Dictionary) => void;
  /** Opens the page of a tag of the dictionary. */
  onOpenTag?: (tagKey: string) => void;
};

type QualifierType = 'collection' | 'variant';

/** Options of the type select; a dictionary can be both an item and a variant. */
const DICTIONARY_TYPES = {
  standard: [],
  collection: ['collection'],
  variant: ['variant'],
  'collection-variant': ['collection', 'variant'],
} as const satisfies Record<string, readonly QualifierType[]>;

type DictionaryType = keyof typeof DICTIONARY_TYPES;

/** Select option matching the active qualifiers. */
const toDictionaryType = (qualifierTypes: QualifierType[]): DictionaryType => {
  if (qualifierTypes.length > 1) return 'collection-variant';

  return qualifierTypes[0] ?? 'standard';
};

/** Derive active qualifier types from dictionary qualifier fields. */
const deriveQualifierTypes = (dict: Dictionary): QualifierType[] => {
  const types: QualifierType[] = [];
  if (dict.item !== undefined) types.push('collection');
  if (dict.variant !== undefined) types.push('variant');
  return types;
};

/** Option for no import mode of its own: the configuration decides. */
const PROJECT_IMPORT_MODE = 'project';

/** Locations the form toggles between. */
const FORM_LOCATIONS = ['remote', 'local', 'hybrid', 'plugin'] as const;
type FormLocation = (typeof FORM_LOCATIONS)[number];
/** `plugin` is set by the plugins only. */
type EditableLocation = Exclude<FormLocation, 'plugin'>;

const isFormLocation = (location: string): location is FormLocation =>
  (FORM_LOCATIONS as readonly string[]).includes(location);

/**
 * Location shown by the form. Custom sources are plugin-managed (see
 * `DictionaryLocation`); the stored value only changes when a toggle does.
 */
const toFormLocation = (
  location: Dictionary['location'] | undefined
): FormLocation => {
  if (location === undefined) return 'remote';

  return isFormLocation(location) ? location : 'plugin';
};

export const DictionaryDetailsForm: FC<DictionaryDetailsProps> = ({
  dictionary,
  mode,
  onSelectSibling,
  siblings: siblingsProp,
  onOpenDictionary,
  onOpenTag,
}) => {
  const { session } = useSession();
  const { project } = session ?? {};
  const { data: projectsData, isLoading: isLoadingProjects } =
    useGetProjects() as any;
  const { data: tagsData } = useGetTags() as any;

  const projects = (projectsData?.data ?? []) as any[];
  const allTags = (tagsData?.data ?? []) as any[];

  const DictionaryDetailsSchema = useDictionaryDetailsSchema(
    String(project?.id)
  );
  const form = useForm(DictionaryDetailsSchema, {
    defaultValues: {
      ...dictionary,
      location: toFormLocation(dictionary.location),
    },
  });
  const { isSubmitting } = useFormState(form);
  const { editedContent, setEditedDictionary } = useEditedContent();
  const {
    titleInput,
    keyInput,
    descriptionInput,
    projectInput,
    tagsSelect,
    locationSelect,
    importModeSelect,
    filePathInput,
    componentFilePathField,
    auditButton,
    qualifierSection,
    siblingDictionaries: siblingContent,
    typeSwitch,
    advancedOptions,
    metadataSection,
    editOption,
  } = useIntlayer('dictionary-details');
  const { mutate: auditContentDeclaration, isPending: isAuditing } =
    useAuditContentDeclarationMetadata();
  const updatedDictionary =
    editedContent?.[dictionary.localId as LocalDictionaryId];

  const { data: siblingsData } = useGetDictionaries(
    { keys: [dictionary.key] },
    { enabled: !siblingsProp && Boolean(dictionary.key) }
  );

  const siblings = useMemo<Dictionary[]>(
    () =>
      (
        siblingsProp ?? ((siblingsData?.data ?? []) as unknown as Dictionary[])
      ).filter(
        (sibling) =>
          sibling.key === dictionary.key &&
          !isSameDictionary(sibling, dictionary)
      ),
    [siblingsProp, siblingsData, dictionary]
  );

  /** The dictionary and its same-key siblings: by variant, item, locale. */
  const linkedDictionaries = useMemo<Dictionary[]>(
    () =>
      [dictionary, ...siblings].sort(
        (firstDictionary, secondDictionary) =>
          formatDictionaryVariant(firstDictionary.variant).localeCompare(
            formatDictionaryVariant(secondDictionary.variant)
          ) ||
          compareOptionalItemIds(firstDictionary.item, secondDictionary.item) ||
          String(firstDictionary.locale ?? '').localeCompare(
            String(secondDictionary.locale ?? '')
          )
      ),
    [dictionary, siblings]
  );
  const dictionaryTags = dictionary.tags ?? [];

  /** Tags of the dictionary, with their name / description when known. */
  const linkedTags = useMemo<LinkedTag[]>(
    () =>
      dictionaryTags.map((tagKey) => {
        const tagRecord = (allTags as LinkedTag[]).find(
          (tag) => tag.key === tagKey
        );

        return {
          key: tagKey,
          name: tagRecord?.name,
          description: tagRecord?.description,
        };
      }),
    [dictionaryTags, allTags]
  );
  const { data: taggedDictionariesData } = useGetDictionaries(
    { tags: dictionaryTags, pageSize: 100 },
    { enabled: dictionaryTags.length > 0 }
  );
  const { localeDictionaries } = useDictionariesRecord();

  /** Other keys sharing at least one tag (backend + local-only). */
  const sameTagDictionaries = useMemo<Dictionary[]>(() => {
    if (dictionaryTags.length === 0) return [];

    const localeOnlyDictionaries = Object.values(
      localeDictionaries ?? {}
    ).filter((localeDictionary) => !localeDictionary.id);

    return [
      ...((taggedDictionariesData?.data ?? []) as unknown as Dictionary[]),
      ...localeOnlyDictionaries,
    ]
      .filter(
        (taggedDictionary) =>
          taggedDictionary.key !== dictionary.key &&
          taggedDictionary.tags?.some((tag) => dictionaryTags.includes(tag))
      )
      .sort((firstDictionary, secondDictionary) =>
        firstDictionary.key.localeCompare(secondDictionary.key)
      );
  }, [
    taggedDictionariesData,
    localeDictionaries,
    dictionary.key,
    dictionaryTags,
  ]);

  /** Only useful as links: the tags are already listed by the selector. */
  const isLinkedTagsVisible = Boolean(onOpenTag) && linkedTags.length > 0;
  const hasRelatedEntities =
    siblings.length > 0 ||
    sameTagDictionaries.length > 0 ||
    isLinkedTagsVisible;

  const linkedDictionaryLabels = {
    key: siblingContent.keyColumn,
    locale: siblingContent.localeColumn,
    variant: siblingContent.variants,
    item: siblingContent.itemIndex,
    tags: siblingContent.tagsColumn,
    title: siblingContent.titleColumn,
    current: siblingContent.currentTag,
  };

  const itemSiblings = useMemo(
    () =>
      siblings
        .filter((d) => d.item !== undefined)
        .sort((a, b) => compareOptionalItemIds(a.item, b.item)),
    [siblings]
  );

  const variantSiblings = useMemo(
    () => siblings.filter((d) => d.variant !== undefined),
    [siblings]
  );

  const allItemDicts = useMemo<Dictionary[]>(() => {
    if (dictionary.item !== undefined) {
      const combined = [dictionary, ...itemSiblings].sort((a, b) =>
        compareOptionalItemIds(a.item, b.item)
      );
      return combined;
    }
    return itemSiblings;
  }, [dictionary, itemSiblings]);

  useEffect(() => {
    form.reset({
      ...dictionary,
      tags: dictionary.tags ?? [],
      location: toFormLocation(dictionary.location),
    });
    setSelectedTypes(deriveQualifierTypes(dictionary));
    setItemValue(String(dictionary.item ?? 1));
    setVariantValue(formatDictionaryVariant(dictionary.variant));
    setVariantJsonError(false);
    setShowSiblingPicker(false);
  }, [dictionary, form?.reset]);

  useEffect(() => {
    if (typeof updatedDictionary === 'undefined') {
      form.reset({
        ...dictionary,
        tags: dictionary.tags ?? [],
        location: toFormLocation(dictionary.location),
      });
      setSelectedTypes(deriveQualifierTypes(dictionary));
      setItemValue(String(dictionary.item ?? 1));
      setVariantValue(formatDictionaryVariant(dictionary.variant));
      setVariantJsonError(false);
    }
  }, [updatedDictionary]);

  const handleOnAuditFile = () => {
    const dictionaryToAudit = {
      ...dictionary,
      ...updatedDictionary,
    };

    auditContentDeclaration(
      {
        fileContent: JSON.stringify(dictionaryToAudit),
      },
      {
        onSuccess: (response) => {
          if (!response?.data) return;

          const auditedDictionary = response.data.fileContent;

          const merged = {
            ...dictionaryToAudit,
            ...auditedDictionary,
            tags: auditedDictionary.tags ?? dictionaryToAudit.tags ?? [],
          };

          setEditedDictionary(merged as Dictionary);
          form.reset({ ...merged, location: toFormLocation(merged.location) });
        },
      }
    );
  };

  const watchedLocation = useWatch({
    form,
    name: 'location',
  });
  const watchedTags = useWatch({ form, name: 'tags' });
  /** Nothing to pick from, nor to remove: the selector would be empty. */
  const isTagsVisible = allTags.length > 0 || (watchedTags?.length ?? 0) > 0;
  const isProjectsVisible = projects.length > 1;

  const advancedSectionId = useId();
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  /**
   * The type identifies a saved collection item or variant: shown with the
   * key. Read from the saved dictionary, so the fields never move while edited.
   */
  const isQualified = deriveQualifierTypes(dictionary).length > 0;

  const isLocalChecked =
    watchedLocation === 'local' || watchedLocation === 'hybrid';

  const [selectedTypes, setSelectedTypes] = useState<QualifierType[]>(() =>
    deriveQualifierTypes(dictionary)
  );
  /** Raw text of the item id field (a position or a string id). */
  const [itemValue, setItemValue] = useState<string>(
    String(dictionary.item ?? 1)
  );
  const [variantValue, setVariantValue] = useState<string>(
    formatDictionaryVariant(dictionary.variant)
  );
  const [variantJsonError, setVariantJsonError] = useState(false);
  const parsedVariant = parseDictionaryVariant(variantValue);
  const structuredVariantFields =
    !parsedVariant.error &&
    typeof parsedVariant.variant === 'object' &&
    !Array.isArray(parsedVariant.variant)
      ? parsedVariant.variant
      : undefined;
  const [showSiblingPicker, setShowSiblingPicker] = useState(false);

  const allQualifiedSiblings = useMemo<Dictionary[]>(
    () => [...itemSiblings, ...variantSiblings],
    [itemSiblings, variantSiblings]
  );

  const handleTypeChange = (nextType: DictionaryType) => {
    const nextTypes: QualifierType[] = [...DICTIONARY_TYPES[nextType]];
    const added = nextTypes.filter((t) => !selectedTypes.includes(t));
    const removed = selectedTypes.filter((t) => !nextTypes.includes(t));

    let base = { ...dictionary, ...(updatedDictionary ?? {}) };

    for (const qualifier of removed) {
      if (qualifier === 'collection') base = { ...base, item: undefined };
      if (qualifier === 'variant') base = { ...base, variant: undefined };
    }

    for (const qualifier of added) {
      if (qualifier === 'collection') {
        // Next position after the numeric items (string ids have no order
        // to continue)
        const numericItems = allItemDicts
          .map((d) => d.item)
          .filter((item): item is number => typeof item === 'number');
        const nextItem =
          numericItems.length > 0 ? Math.max(...numericItems) + 1 : 1;
        setItemValue(String(nextItem));
        base = { ...base, item: nextItem };
      } else if (qualifier === 'variant') {
        const newVariant = variantValue || 'default';
        setVariantValue(newVariant);
        base = { ...base, variant: parseDictionaryVariant(newVariant).variant };
      }
    }

    setSelectedTypes(nextTypes);
    setEditedDictionary(base);
    setVariantJsonError(false);

    if (nextTypes.length === 0 && allQualifiedSiblings.length > 0) {
      setShowSiblingPicker(true);
    } else {
      setShowSiblingPicker(false);
    }
  };

  const typeOptions: OptionFieldOption<DictionaryType>[] = [
    { value: 'standard', label: typeSwitch.standard.value, Icon: Book },
    {
      value: 'collection',
      label: typeSwitch.collection.value,
      Icon: Layers,
      explanation: typeSwitch.collectionExplanation,
    },
    {
      value: 'variant',
      label: typeSwitch.variant.value,
      Icon: Shapes,
      explanation: typeSwitch.variantExplanation,
    },
    {
      value: 'collection-variant',
      label: `${typeSwitch.collection.value} + ${typeSwitch.variant.value}`,
      Icon: Boxes,
    },
  ];

  const importMode = useWatch({ form, name: 'importMode' });
  const importModeOptions: OptionFieldOption<
    ImportMode | typeof PROJECT_IMPORT_MODE
  >[] = [
    {
      value: PROJECT_IMPORT_MODE,
      label: importModeSelect.definedByProject.value,
      Icon: Settings,
    },
    {
      value: 'static',
      label: importModeSelect.static.value,
      Icon: Package,
      explanation: importModeSelect.staticExplanation,
    },
    {
      value: 'dynamic',
      label: importModeSelect.dynamic.value,
      Icon: Zap,
      explanation: importModeSelect.dynamicExplanation,
    },
    {
      value: 'fetch',
      label: importModeSelect.fetch.value,
      Icon: RefreshCw,
      explanation: importModeSelect.fetchExplanation,
    },
  ];

  const handleImportModeChange = (
    nextMode: ImportMode | typeof PROJECT_IMPORT_MODE
  ) => {
    const nextImportMode =
      nextMode === PROJECT_IMPORT_MODE ? undefined : nextMode;

    form.setValue('importMode', nextImportMode);
    setEditedDictionary({
      ...dictionary,
      ...(updatedDictionary ?? {}),
      importMode: nextImportMode,
    });
  };

  const isRemoteUnavailable =
    !mode.includes('remote') &&
    dictionary.location !== 'remote' &&
    dictionary.location !== 'hybrid';
  // Same icons as the list of dictionaries of the Studio
  const locationOptions: OptionFieldOption<EditableLocation>[] = [
    {
      value: 'remote',
      label: locationSelect.remote.value,
      Icon: Cloud,
      explanation: locationSelect.remoteExplanation,
      isDisabled: isRemoteUnavailable,
    },
    {
      value: 'local',
      label: locationSelect.local.value,
      Icon: Laptop,
      explanation: locationSelect.localExplanation,
      // Leaving the CMS means deleting the dictionary from it
      isDisabled: Boolean(dictionary.id) && dictionary.location !== 'local',
    },
    {
      value: 'hybrid',
      label: locationSelect.hybrid.value,
      Icon: Database,
      explanation: locationSelect.bothExplanation,
      isDisabled: isRemoteUnavailable,
    },
  ];

  const handleLocationChange = (nextLocation: EditableLocation) => {
    const nextFilePath =
      nextLocation === 'remote'
        ? undefined
        : (form.getValues('filePath') ?? dictionary.filePath);

    form.setValue('location', nextLocation);
    form.setValue('filePath', nextFilePath);
    setEditedDictionary({
      ...dictionary,
      ...(updatedDictionary ?? {}),
      location: nextLocation,
      filePath: nextFilePath,
    });
  };

  const typeField = (
    <OptionField
      label={typeSwitch.label.value}
      description={typeSwitch.description}
      options={typeOptions}
      note={typeSwitch.moveNote}
      value={toDictionaryType(selectedTypes)}
      onValueChange={handleTypeChange}
      editLabel={editOption.value}
    />
  );

  /** Item id and variant of the type, or the siblings to update without one. */
  const qualifierFields = (
    <AnimatePresence>
      {selectedTypes.includes('collection') && (
        <m.div
          key="item-input"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex max-w-xs flex-col gap-2">
            <label
              htmlFor="qualifier-item-value"
              className="text-sm font-medium"
            >
              {typeSwitch.itemValueLabel}
            </label>
            <Input
              id="qualifier-item-value"
              value={itemValue}
              placeholder={typeSwitch.itemValuePlaceholder.value}
              onChange={(e) => {
                const rawItem = e.target.value;
                setItemValue(rawItem);

                const trimmedItem = rawItem.trim();
                if (trimmedItem === '') return;

                setEditedDictionary({
                  ...dictionary,
                  ...(updatedDictionary ?? {}),
                  item: parseItemId(trimmedItem),
                });
              }}
            />
          </div>
        </m.div>
      )}

      {selectedTypes.includes('variant') && (
        <m.div
          key="variant-input"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className={cn(
              'flex flex-col gap-2',
              structuredVariantFields ? 'max-w-xl' : 'max-w-xs'
            )}
          >
            {structuredVariantFields ? (
              <StructuredVariantFieldsEditor
                key={dictionary.localId}
                fields={structuredVariantFields}
                labels={{
                  title: typeSwitch.variantFieldsLabel.value,
                  fieldName: typeSwitch.variantFieldName.value,
                  fieldValue: typeSwitch.variantFieldValue.value,
                  addField: typeSwitch.addVariantField.value,
                  removeField: typeSwitch.removeVariantField.value,
                }}
                onChange={(fields) => {
                  setVariantValue(JSON.stringify(fields));
                  setEditedDictionary({
                    ...dictionary,
                    ...(updatedDictionary ?? {}),
                    variant: fields,
                  });
                }}
              />
            ) : (
              <>
                <label
                  htmlFor="qualifier-variant-value"
                  className="text-sm font-medium"
                >
                  {typeSwitch.variantValueLabel}
                </label>
                <Input
                  id="qualifier-variant-value"
                  type="text"
                  value={variantValue}
                  placeholder={typeSwitch.variantValuePlaceholder.value}
                  onChange={(e) => {
                    const value = e.target.value;
                    setVariantValue(value);
                    const { variant, error } = parseDictionaryVariant(value);
                    setVariantJsonError(error);
                    if (!error) {
                      setEditedDictionary({
                        ...dictionary,
                        ...(updatedDictionary ?? {}),
                        variant,
                      });
                    }
                  }}
                />
              </>
            )}
            {variantJsonError && (
              <p className="text-destructive text-xs">
                {typeSwitch.variantJsonError}
              </p>
            )}
          </div>
        </m.div>
      )}

      {selectedTypes.length === 0 && showSiblingPicker && (
        <m.div
          key="sibling-picker"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Container
            background="none"
            border
            borderColor="neutral"
            roundedSize="xl"
            padding="md"
            className="gap-3"
          >
            <p className="text-sm font-medium">
              {typeSwitch.disablePickerTitle}
            </p>
            <p className="text-xs text-muted">
              {typeSwitch.disablePickerDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              {allQualifiedSiblings.map((sibling) => (
                <button
                  key={sibling.localId}
                  type="button"
                  onClick={() => {
                    onSelectSibling?.(sibling);
                    setShowSiblingPicker(false);
                  }}
                  className="cursor-pointer rounded-lg border border-border px-3 py-1 text-xs transition-colors hover:bg-text/10"
                >
                  {sibling.variant !== undefined && (
                    <span>
                      {qualifierSection.variant}:{' '}
                      {formatDictionaryVariant(sibling.variant)}
                    </span>
                  )}
                  {sibling.item !== undefined && (
                    <span>
                      {qualifierSection.item}: {sibling.item}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </Container>
        </m.div>
      )}
    </AnimatePresence>
  );

  return (
    <Form className="relative flex w-full flex-col gap-8" form={form}>
      {/* The end padding leaves room for the AI button */}
      <div className="grid grid-cols-2 gap-8 pe-12 max-md:grid-cols-1">
        <FormEditableFieldInput
          name="key"
          label={keyInput.label}
          placeholder={keyInput.label.value}
          disabled={isSubmitting}
          isRequired
          onSave={(value) => {
            form.setValue('key', value);
            setEditedDictionary({
              ...dictionary,
              ...(updatedDictionary ?? {}),
              key: value,
            });
          }}
        />
        <FormEditableFieldInput
          name="title"
          label={titleInput.label}
          placeholder={titleInput.placeholder.value}
          disabled={isSubmitting}
          onSave={(value) => {
            form.setValue('title', value);
            setEditedDictionary({
              ...dictionary,
              ...(updatedDictionary ?? {}),
              title: value,
            });
          }}
        />
      </div>
      {isQualified && (
        <div className="grid grid-cols-2 gap-8 max-md:grid-cols-1">
          {typeField}
          <div className="flex flex-col gap-4">{qualifierFields}</div>
        </div>
      )}
      <FormEditableFieldTextArea
        name="description"
        label={descriptionInput.label}
        placeholder={descriptionInput.placeholder.value}
        description={descriptionInput.description}
        disabled={isSubmitting}
        onSave={(value) => {
          form.setValue('description', value);
          setEditedDictionary({
            ...dictionary,
            ...(updatedDictionary ?? {}),
            description: value,
          });
        }}
      />
      {isTagsVisible && (
        <FormMultiSelect
          name="tags"
          label={tagsSelect.label.value}
          description={tagsSelect.description}
          onValueChange={(value) => {
            const valueArray = [value].flat();
            form.setValue('tags', valueArray);
            setEditedDictionary({
              ...dictionary,
              ...(updatedDictionary ?? {}),
              tags: valueArray,
            });
          }}
        >
          <MultiSelect.Trigger
            getBadgeValue={(value) =>
              allTags?.find((tag: any) => String(tag.key) === value)?.name ??
              value
            }
          >
            <MultiSelect.Input placeholder={tagsSelect.placeholder.value} />
          </MultiSelect.Trigger>
          <MultiSelect.Content>
            <Loader isLoading={isLoadingProjects}>
              <MultiSelect.List>
                {allTags?.map((tag: any) => (
                  <MultiSelect.Item
                    key={String(tag.key)}
                    value={String(tag.key)}
                  >
                    {tag.name ?? tag.key}
                  </MultiSelect.Item>
                ))}
              </MultiSelect.List>
            </Loader>
          </MultiSelect.Content>
        </FormMultiSelect>
      )}

      <section className="flex flex-col gap-1.5">
        <h3 className="text-sm leading-tight font-medium">{metadataSection}</h3>
        <DictionaryMetadataForm
          key={dictionary.localId}
          dictionary={dictionary}
        />
      </section>

      <div className="flex flex-col gap-6">
        <Button
          variant="hoverable"
          color="text"
          label={advancedOptions.value}
          IconRight={ChevronDown}
          iconClassName={cn(
            'transition-transform duration-300',
            isAdvancedOpen && 'rotate-180'
          )}
          className="self-start"
          aria-expanded={isAdvancedOpen}
          aria-controls={advancedSectionId}
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
        >
          {advancedOptions}
        </Button>

        {isAdvancedOpen && (
          <div id={advancedSectionId} className="flex flex-col gap-8">
            <div className="grid grid-cols-2 gap-8 max-md:grid-cols-1">
              {!isQualified && typeField}
              <OptionField
                label={importModeSelect.label.value}
                description={importModeSelect.description}
                options={importModeOptions}
                value={importMode ?? PROJECT_IMPORT_MODE}
                onValueChange={handleImportModeChange}
                editLabel={editOption.value}
              />
              {!isQualified && (
                <div className="col-span-full flex flex-col gap-4 empty:hidden">
                  {qualifierFields}
                </div>
              )}
              <OptionField
                label={locationSelect.label.value}
                description={locationSelect.testDescription}
                options={locationOptions}
                value={
                  watchedLocation === 'local' || watchedLocation === 'hybrid'
                    ? watchedLocation
                    : 'remote'
                }
                onValueChange={handleLocationChange}
                editLabel={editOption.value}
              />

              <AnimatePresence mode="wait">
                {isLocalChecked && (
                  <m.div
                    key="filePath-input"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FormInput
                      name="filePath"
                      label={filePathInput.label.value}
                      placeholder={filePathInput.placeholder.value}
                      description={filePathInput.description.value}
                      disabled={isSubmitting || !isLocalChecked}
                      onChange={(e) => {
                        const value = e.target.value;
                        setEditedDictionary({
                          ...dictionary,
                          ...(updatedDictionary ?? {}),
                          filePath: value,
                        });
                      }}
                    />
                  </m.div>
                )}
              </AnimatePresence>

              {dictionary.componentFilePath && (
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="component-file-path"
                    className="text-sm font-medium"
                  >
                    {componentFilePathField.label}
                  </label>
                  <Input
                    id="component-file-path"
                    type="text"
                    dir="ltr"
                    value={dictionary.componentFilePath}
                    readOnly
                  />
                  <p className="text-sm text-neutral">
                    {componentFilePathField.description}
                  </p>
                </div>
              )}
            </div>
            {isProjectsVisible && (
              <FormMultiSelect
                name="projectIds"
                label={projectInput.label.value}
                description={projectInput.description}
                onValueChange={(value) => {
                  const valueArray = [value].flat();
                  form.setValue('projectIds', valueArray);
                  setEditedDictionary({
                    ...dictionary,
                    ...(updatedDictionary ?? {}),
                    projectIds: valueArray,
                  });
                }}
              >
                <MultiSelect.Trigger
                  getBadgeValue={(value) =>
                    projects?.find(
                      (project: any) => String(project.id) === value
                    )?.name ?? value
                  }
                >
                  <MultiSelect.Input
                    placeholder={projectInput.placeholder.value}
                  />
                </MultiSelect.Trigger>
                <MultiSelect.Content>
                  <Loader isLoading={isLoadingProjects}>
                    <MultiSelect.List>
                      {projects?.map((project: any) => (
                        <MultiSelect.Item
                          key={String(project.id)}
                          value={String(project.id)}
                        >
                          {project.name}
                        </MultiSelect.Item>
                      ))}
                    </MultiSelect.List>
                  </Loader>
                </MultiSelect.Content>
              </FormMultiSelect>
            )}
          </div>
        )}
      </div>

      {hasRelatedEntities && (
        <Container
          className="gap-4"
          padding="md"
          roundedSize="2xl"
          background="none"
          border
          borderColor="neutral"
        >
          <p className="text-sm font-semibold">{siblingContent.title}</p>
          {siblings.length > 0 && (
            <LinkedDictionariesTable
              title={siblingContent.sameKeyTitle}
              dictionaries={linkedDictionaries}
              currentDictionary={dictionary}
              onSelectDictionary={onSelectSibling}
              labels={linkedDictionaryLabels}
            />
          )}
          {sameTagDictionaries.length > 0 && (
            <LinkedDictionariesTable
              title={siblingContent.sameTagsTitle}
              dictionaries={sameTagDictionaries}
              currentDictionary={dictionary}
              onSelectDictionary={onOpenDictionary}
              labels={linkedDictionaryLabels}
            />
          )}
          {isLinkedTagsVisible && (
            <LinkedTagsTable
              title={siblingContent.tagsColumn}
              tags={linkedTags}
              onSelectTag={onOpenTag}
              labels={{
                key: siblingContent.keyColumn,
                name: siblingContent.nameColumn,
                description: siblingContent.descriptionColumn,
              }}
            />
          )}
        </Container>
      )}

      <PopoverStatic
        identifier="audit-dictionary-details"
        className="absolute inset-e-0 top-0"
      >
        <FormButton
          type="button"
          size="icon-lg"
          className="p-2"
          label={auditButton.label.value}
          Icon={WandSparkles}
          variant="outline"
          color="text"
          onClick={handleOnAuditFile}
          disabled={isSubmitting || isAuditing}
          isLoading={isAuditing}
        />
        <PopoverStatic.Detail
          identifier="audit-dictionary-details"
          xAlign="end"
        >
          <Container padding="sm" roundedSize="xl">
            <span className="text-nowrap">{auditButton.popover}</span>
          </Container>
        </PopoverStatic.Detail>
      </PopoverStatic>
    </Form>
  );
};
