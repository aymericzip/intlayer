import { useLayoutEffect, useRef, useState } from 'react';
import { interpolate } from './interpolate';

type ChangeListener<Value> = (value: Value) => void;

/** Value changing over time without rendering React. */
export type MotionValue<Value = number> = {
  get: () => Value;
  set: (value: Value) => void;
  /** Listens to the changes. Returns the function to stop. */
  on: (event: 'change', listener: ChangeListener<Value>) => () => void;
};

export const createMotionValue = <Value>(
  initialValue: Value
): MotionValue<Value> => {
  const listeners = new Set<ChangeListener<Value>>();
  let currentValue = initialValue;

  return {
    get: () => currentValue,
    set: (value) => {
      if (Object.is(value, currentValue)) return;

      currentValue = value;
      // Listeners may subscribe again while they are called
      const currentListeners = [...listeners];
      for (const listener of currentListeners) listener(value);
    },
    on: (_event, listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
};

export const isMotionValue = (value: unknown): value is MotionValue<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  'get' in value &&
  'on' in value;

export const useMotionValue = <Value>(
  initialValue: Value
): MotionValue<Value> => {
  const [motionValue] = useState(() => createMotionValue(initialValue));

  return motionValue;
};

/** Listens to a motion value for the lifetime of the component. */
export const useMotionValueEvent = <Value>(
  motionValue: MotionValue<Value>,
  event: 'change',
  listener: ChangeListener<Value>
): void => {
  const listenerRef = useRef(listener);

  useLayoutEffect(() => {
    listenerRef.current = listener;
  });

  useLayoutEffect(
    () => motionValue.on(event, (value) => listenerRef.current(value)),
    [motionValue, event]
  );
};

type UseTransform = {
  /** Computes the value from the source. */
  <Input, Output>(
    source: MotionValue<Input>,
    transform: (value: Input) => Output
  ): MotionValue<Output>;
  /** Maps the source from a range to another, without going past its ends. */
  <Output extends number | string>(
    source: MotionValue<number>,
    inputRange: readonly number[],
    outputRange: readonly Output[]
  ): MotionValue<Output extends number ? number : string>;
};

/** Motion value derived from another one. */
export const useTransform = (<Output extends number | string>(
  source: MotionValue<number>,
  transformOrRange: ((value: number) => Output) | readonly number[],
  outputRange: readonly Output[] = []
): MotionValue<number | string> => {
  const compute = (): number | string =>
    typeof transformOrRange === 'function'
      ? transformOrRange(source.get())
      : interpolate(source.get(), transformOrRange, outputRange);

  const [derivedValue] = useState(() => createMotionValue(compute()));

  // On every render, as the ranges and the function are often inline
  useLayoutEffect(() => {
    const update = () => derivedValue.set(compute());
    update();

    return source.on('change', update);
  });

  return derivedValue;
}) as UseTransform;
