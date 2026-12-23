import { describe, expect, it } from 'bun:test';
import {
  getFeatureSection,
  getPlayback,
  getStudioScene,
} from './studioPlayback';

describe('getFeatureSection', () => {
  it('changes halfway between two sections', () => {
    expect(getFeatureSection(1.4)).toBe('compiler');
    expect(getFeatureSection(1.6)).toBe('visual-editor');
    expect(getFeatureSection(5)).toBe('studio');
  });
});

describe('getStudioScene', () => {
  it('keeps the scene behind the terminals', () => {
    expect(getStudioScene('translate')).toBe(getStudioScene('visual-editor'));
    expect(getStudioScene('test')).toBe(getStudioScene('visual-editor'));
  });
});

describe('getPlayback', () => {
  it('opens on the visual editor', () => {
    expect(getPlayback(0, 2).start).toBeCloseTo(0.6);
    expect(getPlayback(0, 2).isPlayed).toBe(true);
  });

  it('skips the scenes long before the one to play', () => {
    expect(getPlayback(0, 3).start).toBeCloseTo(1.6);
    expect(getPlayback(0, 0).start).toBe(0);
  });

  it('goes on from where the visitor stopped it', () => {
    expect(getPlayback(1.4, 3)).toEqual({ start: 1.4, isPlayed: true });
  });

  it('is not played backwards', () => {
    expect(getPlayback(3, 2).isPlayed).toBe(false);
  });
});
