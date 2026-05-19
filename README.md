# Rust Angular Runtime

High-performance Rust runtime primitives for Angular applications.

This project is an MVP scaffold for a library that lets Angular apps consume Rust code compiled to WebAssembly without treating Rust as the DOM renderer.

The intended architecture is:

```text
Rust core logic
  -> WebAssembly package
  -> typed TypeScript bindings
  -> Angular services, signals, and RxJS bridges
```

## Repository layout

```text
crates/
  runtime-core/      Shared Rust helpers for WASM APIs
  example-engine/    Example Rust business engine compiled to WASM
packages/
  angular-runtime/   Angular-facing TypeScript runtime helpers
  cli/               CLI scaffold for building and generating wrappers
examples/
  angular-demo/      Minimal Angular integration example files
docs/
  ARCHITECTURE.md    Design notes and growth path
```

## First MVP flow

Build the Rust WASM package:

```powershell
cargo test --workspace
wasm-pack build crates/example-engine --target web --out-dir ../../pkg/example-engine
```

Use the generated package from Angular:

```ts
import init, { PricingEngine } from '../../../../pkg/example-engine/example_engine';
import { RustRuntimeClient } from '@rust-angular/runtime';

const runtime = new RustRuntimeClient(() => init().then(() => ({ PricingEngine })));
const wasm = await runtime.ready();
const engine = new wasm.PricingEngine(0.2);
console.log(engine.total(100));
```

## What this project should become

The first useful product is not "Rust to Angular component conversion". It is an Angular-native runtime layer for Rust WASM:

- typed WASM loading
- Angular DI integration
- Angular Signals wrappers
- RxJS wrappers
- shared validation/business logic
- optional worker execution for heavy workloads
- later, Rust-driven UI metadata/code generation

