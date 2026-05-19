export type WasmInit<TModule> = () => Promise<TModule>;

export class RustRuntimeClient<TModule extends object> {
  private modulePromise?: Promise<TModule>;

  constructor(private readonly init: WasmInit<TModule>) {}

  ready(): Promise<TModule> {
    this.modulePromise ??= this.init();
    return this.modulePromise;
  }

  reset(): void {
    this.modulePromise = undefined;
  }
}

export function createRustRuntime<TModule extends object>(
  init: WasmInit<TModule>,
): RustRuntimeClient<TModule> {
  return new RustRuntimeClient(init);
}

