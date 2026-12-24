import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { z } from 'zod';
import { findVisibleReviewer } from '#/server/reviewerAccess';

/** Whether a reviewer profile exists and can be shown to the visitor. */
export const getIsReviewerVisible = createServerFn({ method: 'GET' })
  .validator(z.object({ reviewerId: z.string() }))
  .handler(async ({ data }) =>
    Boolean(await findVisibleReviewer(getRequest(), data.reviewerId))
  );
