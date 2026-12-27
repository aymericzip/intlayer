import { useSession, useUploadUserAvatar } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { ArrowRight, Plus, Trash2 } from '@intlayer/design-system/icons';
import { Checkbox, Input } from '@intlayer/design-system/input';
import { MarkdownRenderer } from '@intlayer/design-system/mark-down-render';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { AutoSizedTextArea } from '@intlayer/design-system/text-area';
import {
  type ChangeEvent,
  type FC,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  REVIEWER_CATEGORIES,
  type ReviewerCategory,
  type ReviewerProfileAPI,
} from '#/types/reviewer';
import { LocalePicker } from '#components/LocalePicker';
import {
  useRegisterAsReviewer,
  useUpdateReviewerProfile,
  useUploadReviewerCoverPicture,
  useUploadReviewerMainPicture,
} from '#hooks/useReviewerAPI';
import { ACCEPTED_PICTURE_TYPES, PicturePicker } from './PicturePicker';

type ReviewerOnboardingProps = {
  existingProfile?: ReviewerProfileAPI;
};

type LangPair = { from: string; to: string };

const Field: FC<{
  label: ReactNode;
  /** Field the label belongs to, when there is a single one. */
  htmlFor?: string;
  /** Shown at the end of the label line. */
  action?: ReactNode;
  children: ReactNode;
}> = ({ label, htmlFor, action, children }) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center justify-between gap-4">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
      ) : (
        <span className="text-sm font-medium">{label}</span>
      )}
      {action}
    </div>
    {children}
  </div>
);

export const ReviewerOnboarding: FC<ReviewerOnboardingProps> = ({
  existingProfile,
}) => {
  const content = useIntlayer('reviewer-onboarding');
  const { session } = useSession();
  const user = session?.user;

  const [bio, setBio] = useState(existingProfile?.bio ?? '');
  const [isBioPreviewed, setIsBioPreviewed] = useState(false);
  const [pricePerHour, setPricePerHour] = useState(
    existingProfile ? existingProfile.pricePerHour / 100 : 50
  );
  const [categories, setCategories] = useState<ReviewerCategory[]>(
    existingProfile?.categories ?? []
  );
  const [languagePairs, setLanguagePairs] = useState<
    (LangPair & { id: string })[]
  >(
    (existingProfile?.languagePairs ?? [{ from: 'en', to: 'fr' }]).map((p) => ({
      ...p,
      id: Math.random().toString(),
    }))
  );
  const [socialLinks, _setSocialLinks] = useState({
    github: existingProfile?.socialLinks?.github ?? '',
    linkedin: existingProfile?.socialLinks?.linkedin ?? '',
    portfolio: existingProfile?.socialLinks?.portfolio ?? '',
  });
  const [saved, setSaved] = useState(false);

  const { mutate: register, isPending: registering } = useRegisterAsReviewer();
  const { mutate: update, isPending: updating } = useUpdateReviewerProfile();
  const { mutate: uploadProfile, isPending: uploadingProfile } =
    useUploadUserAvatar();
  const { mutate: uploadMain, isPending: uploadingMain } =
    useUploadReviewerMainPicture();
  const { mutate: uploadCover, isPending: uploadingCover } =
    useUploadReviewerCoverPicture();

  const profilePicInputRef = useRef<HTMLInputElement>(null);

  const handleProfilePicChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Allows to choose the same file again
    event.target.value = '';
    if (file) uploadProfile(file);
  };

  const addPair = () =>
    setLanguagePairs((prev) => [
      ...prev,
      { from: '', to: '', id: Math.random().toString() },
    ]);
  const removePair = (i: number) =>
    setLanguagePairs((prev) => prev.filter((_, idx) => idx !== i));
  const updatePair = (index: number, field: 'from' | 'to', locale: string) =>
    setLanguagePairs((prev) =>
      prev.map((pair, pairIndex) =>
        pairIndex === index ? { ...pair, [field]: locale } : pair
      )
    );

  const toggleCategory = (cat: ReviewerCategory) =>
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );

  const handleSubmit = () => {
    const payload = {
      bio,
      pricePerHour: Math.round(pricePerHour * 100),
      categories,
      languagePairs: languagePairs
        .filter((pair) => pair.from && pair.to)
        .map(({ from, to }) => ({ from, to })),
      socialLinks: {
        ...(socialLinks.github ? { github: socialLinks.github } : {}),
        ...(socialLinks.linkedin ? { linkedin: socialLinks.linkedin } : {}),
        ...(socialLinks.portfolio ? { portfolio: socialLinks.portfolio } : {}),
      },
    };
    if (existingProfile) {
      update(payload, { onSuccess: () => setSaved(true) });
    } else {
      register(payload, { onSuccess: () => setSaved(true) });
    }
  };

  const isPending = registering || updating;
  const submitLabel = existingProfile ? content.saveChanges : content.register;

  return (
    <Container
      roundedSize="3xl"
      border
      borderColor="neutral"
      className="w-full bg-background p-6 md:p-8"
    >
      <div className="flex flex-col gap-8">
        <h2 className="text-xl font-medium">
          {existingProfile
            ? content.editYourProfile
            : content.registerAsReviewer}
        </h2>

        <Field
          label={content.bio}
          htmlFor={isBioPreviewed ? undefined : 'bio'}
          action={
            <ChoiceTabs<'edit' | 'preview'>
              label={content.bio.value}
              choices={[
                { value: 'edit', label: content.edit },
                { value: 'preview', label: content.preview },
              ]}
              selected={isBioPreviewed ? 'preview' : 'edit'}
              onSelect={(mode) => setIsBioPreviewed(mode === 'preview')}
            />
          }
        >
          {isBioPreviewed ? (
            <div className="min-h-20 text-sm leading-relaxed">
              {bio ? (
                <MarkdownRenderer
                  wrapper={(props) => (
                    <div className="flex flex-col gap-3" {...props} />
                  )}
                >
                  {bio}
                </MarkdownRenderer>
              ) : (
                <span className="text-muted-foreground">
                  {content.tellClientsAboutYourExperience}
                </span>
              )}
            </div>
          ) : (
            <AutoSizedTextArea
              id="bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={3}
              placeholder={content.tellClientsAboutYourExperience.value}
            />
          )}
        </Field>

        <Field label={content.categories}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {REVIEWER_CATEGORIES.map((category) => (
              <Checkbox
                key={category}
                id={`category-${category}`}
                name={`category-${category}`}
                color="text"
                size="sm"
                checked={categories.includes(category)}
                onChange={() => toggleCategory(category)}
                label={content.categoryLabels[category]}
              />
            ))}
          </div>
        </Field>

        {existingProfile && (
          <>
            <input
              ref={profilePicInputRef}
              type="file"
              accept={ACCEPTED_PICTURE_TYPES}
              className="hidden"
              onChange={handleProfilePicChange}
            />
            <Field label={content.profilePicture}>
              <Avatar
                size="2xl"
                src={user?.image ?? undefined}
                isLoading={uploadingProfile}
                onClick={() => profilePicInputRef.current?.click()}
                hoverable
                alt={content.uploadProfilePicture.value}
              />
            </Field>

            <Field label={content.mainPicture}>
              <PicturePicker
                label={content.uploadMainPicture.value}
                src={existingProfile.mainPicture}
                isLoading={uploadingMain}
                onSelect={uploadMain}
                className="aspect-video w-full max-w-sm"
              />
            </Field>

            <Field label={content.coverPicture}>
              <PicturePicker
                label={content.uploadCoverPicture.value}
                src={existingProfile.coverPicture}
                isLoading={uploadingCover}
                onSelect={uploadCover}
                className="aspect-16/5 w-full"
              />
            </Field>
          </>
        )}

        <Field label={content.pricePerHour} htmlFor="pricePerHour">
          <Input
            id="pricePerHour"
            type="number"
            min={1}
            value={pricePerHour}
            onChange={(event) => setPricePerHour(Number(event.target.value))}
            className="w-32"
          />
        </Field>

        <Field label={content.languagePairs}>
          <div className="flex flex-col gap-3">
            {languagePairs.map((pair, i) => (
              <div key={pair.id} className="flex items-center gap-2">
                <LocalePicker
                  identifier={`lang-from-${i}`}
                  value={pair.from}
                  onChange={(val) => updatePair(i, 'from', val)}
                  placeholder={content.fromEgEn.value}
                />
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
                />
                <LocalePicker
                  identifier={`lang-to-${i}`}
                  value={pair.to}
                  onChange={(val) => updatePair(i, 'to', val)}
                  placeholder={content.toEgFr.value}
                />
                {languagePairs.length > 1 && (
                  <Button
                    type="button"
                    variant="hoverable"
                    color="text"
                    size="icon-sm"
                    onClick={() => removePair(i)}
                    label={content.removeLanguagePair.value}
                    Icon={Trash2}
                  />
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="hoverable"
              color="text"
              size="sm"
              onClick={addPair}
              label={content.add.value}
              Icon={Plus}
              className="self-start"
            >
              {content.add}
            </Button>
          </div>
        </Field>

        <div className="flex items-center gap-4">
          <Button
            type="button"
            color="text"
            roundedSize="full"
            onClick={handleSubmit}
            isLoading={isPending}
            disabled={isPending}
            label={submitLabel.value}
          >
            {isPending ? content.saving : submitLabel}
          </Button>

          {saved && (
            <p role="status" className="text-sm text-muted-foreground">
              {content.profileSavedSuccessfully}
            </p>
          )}
        </div>
      </div>
    </Container>
  );
};
