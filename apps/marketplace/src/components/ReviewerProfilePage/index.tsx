import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useTrackedClick } from '@intlayer/design-system/hooks';
import { Loader } from '@intlayer/design-system/loader';
import type { FC } from 'react';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { NotFoundComponent } from '#components/NotFoundComponent';
import { HourlyPrice } from '#components/Reviewer/HourlyPrice';
import { useGetReviewerById } from '#hooks/useReviewerAPI';
import { BookingModal } from './BookingModal';
import { ContactChat } from './ContactChat';
import { ReviewerProfile } from './ReviewerProfile';
import { ReviewerReviews } from './ReviewerReviews';

type ReviewerProfilePageProps = {
  reviewerId: string;
};

export const ReviewerProfilePage: FC<ReviewerProfilePageProps> = ({
  reviewerId,
}) => {
  const { priceInfo, bookButtonPrefix, bookReviewerButton, fallbackName } =
    useIntlayer('reviewer-profile-page');
  const { data, isLoading } = useGetReviewerById(reviewerId);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const handleBookingClick = useTrackedClick<HTMLButtonElement>(
    'booking_click',
    () => setIsBookingOpen(true)
  );

  const reviewer = data?.data ?? null;

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader />
      </div>
    );
  }

  // Any unknown single segment (`/foo`) reaches this page as a reviewer id.
  if (!reviewer) return <NotFoundComponent />;

  return (
    <>
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-x-16 gap-y-12 px-4 py-12 md:px-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <ReviewerProfile reviewer={reviewer} />

        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:row-span-2">
          <Container
            border
            borderColor="neutral"
            roundedSize="3xl"
            className="gap-5 bg-background p-6"
          >
            <div className="flex flex-col gap-1">
              <HourlyPrice
                pricePerHour={reviewer.pricePerHour}
                className="text-2xl"
              />
              <p className="text-sm text-muted-foreground">{priceInfo}</p>
            </div>

            <Button
              type="button"
              color="text"
              roundedSize="full"
              onClick={handleBookingClick}
              isFullWidth
              label={`${bookButtonPrefix.value} ${reviewer.name ?? fallbackName.value}`}
            >
              {bookReviewerButton}
            </Button>
          </Container>
          <ContactChat reviewer={reviewer} />
        </aside>

        <ReviewerReviews reviewerId={reviewer.id} />
      </div>

      <BookingModal
        reviewer={reviewer}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </>
  );
};
