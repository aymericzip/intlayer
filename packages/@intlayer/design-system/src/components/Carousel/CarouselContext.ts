'use client';

import { createContext, useContext } from 'react';

type CarouselContextValue = {
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  totalItems: number;
  handlePrev: () => void;
  handleNext: () => void;
};

export const CarouselContext = createContext<CarouselContextValue | null>(null);

/** Reads the state of the closest `Carousel`. */
export const useCarousel = (): CarouselContextValue => {
  const context = useContext(CarouselContext);
  if (!context) {
    throw new Error('useCarousel must be used within a Carousel');
  }
  return context;
};
