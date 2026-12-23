import { describe, expect, it, vi } from 'bun:test';
import { createFlagStore } from './createFlagStore';

describe('createFlagStore', () => {
  it('serves the initial values until values are received', () => {
    const initialValues = { beta: false };
    const store = createFlagStore({ readInitialValues: () => initialValues });

    expect(store.getValues()).toBe(initialValues);
    expect(store.getValue('beta')).toBe(false);
    expect(store.getValue('unknown')).toBeUndefined();

    store.setValues({ beta: true });

    expect(store.getValues()).toEqual({ beta: true });
  });

  it('notifies the listeners on change only', () => {
    const store = createFlagStore({
      readInitialValues: () => ({ beta: false }),
    });
    const listener = vi.fn();

    store.subscribe(listener);
    store.setValues({ beta: false });

    expect(listener).not.toHaveBeenCalled();

    store.setValues({ beta: true });

    expect(listener).toHaveBeenCalledExactlyOnceWith({ beta: true });
  });

  it('keeps the snapshot identity between two changes', () => {
    const store = createFlagStore({
      readInitialValues: () => ({ beta: false }),
    });

    store.setValues({ beta: true });
    const snapshot = store.getValues();
    store.setValues({ beta: true });

    expect(store.getValues()).toBe(snapshot);
  });

  it('opens the connection with the first listener and closes it with the last', () => {
    const stopConnection = vi.fn();
    const onFirstSubscriber = vi.fn(() => stopConnection);
    const store = createFlagStore({
      readInitialValues: () => ({}),
      onFirstSubscriber,
    });

    const unsubscribeFirst = store.subscribe(() => {});
    const unsubscribeSecond = store.subscribe(() => {});

    expect(onFirstSubscriber).toHaveBeenCalledOnce();

    unsubscribeFirst();
    unsubscribeFirst();

    expect(stopConnection).not.toHaveBeenCalled();

    unsubscribeSecond();

    expect(stopConnection).toHaveBeenCalledOnce();

    store.subscribe(() => {});

    expect(onFirstSubscriber).toHaveBeenCalledTimes(2);
  });

  it('runs onRead before each read, not when values are set', () => {
    const onRead = vi.fn();
    const store = createFlagStore({
      readInitialValues: () => ({ beta: false }),
      onRead,
    });

    store.getValue('beta');
    store.getValues();
    store.setValues({ beta: true });

    expect(onRead).toHaveBeenCalledTimes(2);
    expect(onRead).toHaveBeenCalledWith(store);
    expect(store.getValue('beta')).toBe(true);
  });

  it('keeps one connection for a listener subscribed twice', () => {
    const onFirstSubscriber = vi.fn(() => () => {});
    const store = createFlagStore({
      readInitialValues: () => ({ beta: false }),
      onFirstSubscriber,
    });
    const listener = vi.fn();

    const unsubscribeFirst = store.subscribe(listener);
    store.subscribe(listener);

    expect(onFirstSubscriber).toHaveBeenCalledOnce();

    unsubscribeFirst();
    store.setValues({ beta: true });

    expect(listener).toHaveBeenCalledOnce();
  });
});
