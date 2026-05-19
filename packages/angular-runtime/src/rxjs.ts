import { defer, from, type Observable } from 'rxjs';
import { RustRuntimeClient } from './runtime-client';

export function fromWasm<TModule extends object, TValue>(
  runtime: RustRuntimeClient<TModule>,
  read: (module: TModule) => TValue | Promise<TValue>,
): Observable<TValue> {
  return defer(() => from(runtime.ready().then(read)));
}

