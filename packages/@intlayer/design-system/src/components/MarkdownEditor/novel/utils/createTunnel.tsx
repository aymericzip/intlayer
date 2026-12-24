import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useLayoutEffect,
  useSyncExternalStore,
} from 'react';
import { createExternalStore } from './atoms';

export type Tunnel = {
  /** Sends its children to `Out`, and renders nothing in place. */
  In: FC<PropsWithChildren>;
  /** Renders the children of `In`, even from another React root. */
  Out: FC;
};

/** Links one `In` to its `Out`, wherever both are mounted. */
export const createTunnel = (): Tunnel => {
  const contentStore = createExternalStore<ReactNode>(null);

  const In: Tunnel['In'] = ({ children }) => {
    useLayoutEffect(() => {
      contentStore.setValue(children);
    }, [children]);

    useLayoutEffect(() => () => contentStore.setValue(null), []);

    return null;
  };

  const Out: Tunnel['Out'] = () =>
    useSyncExternalStore(
      contentStore.subscribe,
      contentStore.getSnapshot,
      contentStore.getSnapshot
    );

  return { In, Out };
};
