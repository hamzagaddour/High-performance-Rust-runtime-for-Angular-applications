import { computed, signal, type Signal, type WritableSignal } from '@angular/core';
import { RustRuntimeClient } from './runtime-client';

export interface RustSignalState<T> {
  readonly loading: Signal<boolean>;
  readonly error: Signal<unknown>;
  readonly value: Signal<T | undefined>;
  readonly reload: () => Promise<T>;
}

export function wasmResource<TModule extends object, TValue>(
  runtime: RustRuntimeClient<TModule>,
  read: (module: TModule) => TValue | Promise<TValue>,
): RustSignalState<TValue> {
  const loading = signal(false);
  const error: WritableSignal<unknown> = signal(undefined);
  const value: WritableSignal<TValue | undefined> = signal(undefined);

  async function reload(): Promise<TValue> {
    loading.set(true);
    error.set(undefined);

    try {
      const module = await runtime.ready();
      const nextValue = await read(module);
      value.set(nextValue);
      return nextValue;
    } catch (caught) {
      error.set(caught);
      throw caught;
    } finally {
      loading.set(false);
    }
  }

  return {
    loading: computed(() => loading()),
    error: computed(() => error()),
    value: computed(() => value()),
    reload,
  };
}

