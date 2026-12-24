import {
  type ComponentPropsWithRef,
  createElement,
  type ReactElement,
  type Ref,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { animateStyle, type Transition } from './enterAnimation';
import {
  type MotionStyle,
  resolveMotionStyle,
  scheduleStyleWrite,
  type TargetStyle,
} from './motionStyle';
import { isMotionValue } from './motionValue';
import { observeInView, type ViewportOptions } from './useInView';

type MotionTag = 'div' | 'span';

type MotionProps = {
  /** May hold motion values: they are written without rendering React. */
  style?: MotionStyle;
  /**
   * Style before the animation. False starts from the end. Only the first one
   * is used.
   */
  initial?: TargetStyle | false;
  /** Style reached once mounted, or as soon as it is defined. */
  animate?: TargetStyle;
  /** Style reached on screen, and left off screen without `viewport.once`. */
  whileInView?: TargetStyle;
  viewport?: ViewportOptions;
  transition?: Transition;
};

type MotionElementProps<Tag extends MotionTag> = MotionProps &
  Omit<ComponentPropsWithRef<Tag>, keyof MotionProps>;

const setRef = (ref: Ref<HTMLElement> | undefined, element: HTMLElement) => {
  if (typeof ref === 'function') return ref(element);
  if (ref) ref.current = element;
};

/** Writes the motion values of a style each time one of them changes. */
const followMotionStyle = (
  element: HTMLElement,
  style: MotionStyle
): (() => void) => {
  const write = () => {
    // Removed from the page since the change
    if (!element.isConnected) return;

    Object.assign(element.style, resolveMotionStyle(style));
  };

  const unsubscribes = Object.values<unknown>(style)
    .filter((value) => isMotionValue(value))
    .map((value) => value.on('change', () => scheduleStyleWrite(write)));

  return () => {
    for (const unsubscribe of unsubscribes) unsubscribe();
  };
};

const createMotionElement =
  <Tag extends MotionTag>(tag: Tag) =>
  ({
    ref,
    style = {},
    initial,
    animate,
    whileInView,
    viewport = {},
    transition,
    ...props
  }: MotionElementProps<Tag>): ReactElement => {
    const elementRef = useRef<HTMLElement>(null);
    const [firstStyle] = useState(() =>
      initial === false ? (animate ?? whileInView) : initial
    );
    const hasTarget = animate !== undefined;
    const hasInViewTarget = whileInView !== undefined;

    // On every render, as the style is often inline
    useLayoutEffect(() => {
      if (elementRef.current) {
        return followMotionStyle(elementRef.current, style);
      }
    });

    useLayoutEffect(() => {
      const element = elementRef.current;
      if (!element || !animate || initial === false) return;

      return animateStyle(element, animate, transition);
      // oxlint-disable-next-line react-hooks/exhaustive-deps -- Played once
    }, [hasTarget]);

    useLayoutEffect(() => {
      const element = elementRef.current;
      if (!element || !whileInView || initial === false) return;

      let stop: (() => void) | undefined;
      const stopObserving = observeInView(
        element,
        (isInView) => {
          const target = isInView ? whileInView : initial;

          stop?.();
          if (target) stop = animateStyle(element, target, transition);
        },
        viewport
      );

      return () => {
        stopObserving();
        stop?.();
      };
      // oxlint-disable-next-line react-hooks/exhaustive-deps -- Set up once
    }, [hasInViewTarget]);

    return createElement(tag, {
      ...props,
      style: resolveMotionStyle({ ...style, ...firstStyle }),
      ref: (element: HTMLElement | null) => {
        elementRef.current = element;
        if (element) return setRef(ref as Ref<HTMLElement>, element);
      },
    });
  };

/** HTML elements moved by motion values and played on mount or on screen. */
export const m = {
  div: createMotionElement('div'),
  span: createMotionElement('span'),
};
