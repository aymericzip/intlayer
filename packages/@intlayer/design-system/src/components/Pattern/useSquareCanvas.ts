'use client';

import { useTheme } from '@providers/ThemeProvider';
import { type RefObject, useEffect, useRef } from 'react';
import {
  createSquareCanvas,
  type SquareCanvas,
  type SquareCanvasOptions,
  type SquareSeed,
} from './squareCanvas';

/** Duration of the first appearance of the squares, in ms. */
const APPEARANCE_DURATION = 400;

/**
 * Draws interactive squares in a canvas, in its text color.
 *
 * @param options - Must be memoized: a new object restarts the drawing.
 */
export const useSquareCanvas = <Seed extends SquareSeed>(
  options: SquareCanvasOptions<Seed>
): RefObject<HTMLCanvasElement | null> => {
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const squareCanvasRef = useRef<SquareCanvas>(null);

  useEffect(() => {
    // The canvas is blank until hydration: the squares must not pop in.
    canvasRef.current?.animate?.([{ opacity: 0 }, {}], {
      duration: APPEARANCE_DURATION,
      easing: 'ease-out',
    });
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const squareCanvas = createSquareCanvas(canvasRef.current, options);
    squareCanvasRef.current = squareCanvas;

    return () => {
      squareCanvasRef.current = null;
      squareCanvas.destroy();
    };
  }, [options]);

  // The text color follows the theme, but a canvas does not repaint by itself.
  useEffect(() => {
    squareCanvasRef.current?.repaint();
  }, [resolvedTheme]);

  return canvasRef;
};
