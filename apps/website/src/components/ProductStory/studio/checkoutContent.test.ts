import { describe, expect, it } from 'bun:test';
import {
  type CheckoutProgress,
  getCell,
  MISSING_CELL_COUNT,
} from './checkoutContent';

const START: CheckoutProgress = {
  filledCount: 0,
  reviewedLength: 0,
  isDeliveryRewritten: false,
  isSubmitRenamed: false,
  previewLocale: 'fr',
};

describe('getCell', () => {
  it('starts with empty cells', () => {
    expect(getCell('title', 'ja', START)).toEqual({
      text: '',
      status: 'missing',
    });
    expect(getCell('title', 'fr', START).status).toBe('done');
  });

  it('marks the values filled by the AI', () => {
    const progress = { ...START, filledCount: MISSING_CELL_COUNT };
    expect(getCell('title', 'ja', progress)).toEqual({
      text: 'カート',
      status: 'ai',
    });
  });

  it('shows the button label while it is typed', () => {
    const progress = { ...START, reviewedLength: 6 };
    expect(getCell('payment.submit', 'fr', progress).text).toBe('Passer');
    expect(getCell('payment.submit', 'en', progress).text).toBe('Check out');
  });

  it('rewrites the delivery text in the previewed language only', () => {
    const progress = { ...START, isDeliveryRewritten: true };
    expect(getCell('delivery', 'fr', progress).status).toBe('edited');
    expect(getCell('delivery', 'en', progress).status).toBe('done');
  });

  it('renames the button in every language', () => {
    const progress = { ...START, isSubmitRenamed: true };
    expect(getCell('payment.submit', 'ja', progress).text).toBe('支払う');
  });
});
