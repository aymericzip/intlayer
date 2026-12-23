import { describe, expect, it } from 'bun:test';
import { canUpdateMissionStatus, estimateMission } from './missions';

describe('canUpdateMissionStatus', () => {
  describe('reviewer transitions', () => {
    it('lets a reviewer accept or decline a pending mission', () => {
      expect(canUpdateMissionStatus('reviewer', 'pending', 'accepted')).toBe(
        true
      );
      expect(canUpdateMissionStatus('reviewer', 'pending', 'canceled')).toBe(
        true
      );
    });

    it('lets a reviewer progress an accepted mission through the workflow', () => {
      expect(
        canUpdateMissionStatus('reviewer', 'accepted', 'in_progress')
      ).toBe(true);
      expect(
        canUpdateMissionStatus('reviewer', 'in_progress', 'reviewer_review')
      ).toBe(true);
      expect(
        canUpdateMissionStatus('reviewer', 'reviewer_review', 'client_review')
      ).toBe(true);
    });

    it('forbids a reviewer from completing a mission themselves', () => {
      expect(
        canUpdateMissionStatus('reviewer', 'client_review', 'completed')
      ).toBe(false);
    });

    it('forbids a reviewer from re-opening a completed mission (stat inflation)', () => {
      expect(
        canUpdateMissionStatus('reviewer', 'completed', 'in_progress')
      ).toBe(false);
      expect(
        canUpdateMissionStatus('reviewer', 'completed', 'reviewer_review')
      ).toBe(false);
    });

    it('forbids skipping steps', () => {
      expect(canUpdateMissionStatus('reviewer', 'pending', 'completed')).toBe(
        false
      );
      expect(
        canUpdateMissionStatus('reviewer', 'accepted', 'reviewer_review')
      ).toBe(false);
    });
  });

  describe('client transitions', () => {
    it('lets a client approve or request changes during client review', () => {
      expect(
        canUpdateMissionStatus('client', 'client_review', 'completed')
      ).toBe(true);
      expect(
        canUpdateMissionStatus('client', 'client_review', 'reviewer_review')
      ).toBe(true);
    });

    it('lets a client cancel a not-yet-started mission', () => {
      expect(canUpdateMissionStatus('client', 'pending', 'canceled')).toBe(
        true
      );
      expect(canUpdateMissionStatus('client', 'accepted', 'canceled')).toBe(
        true
      );
    });

    it('forbids a client from driving the reviewer-side workflow', () => {
      expect(canUpdateMissionStatus('client', 'accepted', 'in_progress')).toBe(
        false
      );
      expect(canUpdateMissionStatus('client', 'pending', 'accepted')).toBe(
        false
      );
      expect(
        canUpdateMissionStatus('client', 'in_progress', 'reviewer_review')
      ).toBe(false);
    });

    it('forbids a client from completing a mission before client review', () => {
      expect(canUpdateMissionStatus('client', 'in_progress', 'completed')).toBe(
        false
      );
    });
  });

  it('rejects transitions from terminal states', () => {
    expect(canUpdateMissionStatus('client', 'completed', 'in_progress')).toBe(
      false
    );
    expect(canUpdateMissionStatus('reviewer', 'canceled', 'accepted')).toBe(
      false
    );
  });
});

describe('estimateMission', () => {
  it('prices the hours of a word count at 300 words an hour', () => {
    expect(estimateMission(600, 5_000)).toEqual({
      wordCount: 600,
      estimatedHours: 2,
      totalPrice: 10_000,
      currency: 'usd',
    });
  });

  it('rounds the hours to the hundredth and the price up to the cent', () => {
    expect(estimateMission(100, 5_000)).toEqual({
      wordCount: 100,
      estimatedHours: 0.33,
      totalPrice: 1_667,
      currency: 'usd',
    });
  });

  it('yields a zero estimate without words (non-translation missions)', () => {
    expect(estimateMission(0, 5_000).totalPrice).toBe(0);
  });
});
