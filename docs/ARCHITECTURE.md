# Architecture

This project should keep Angular responsible for rendering and Rust responsible for compute-heavy or correctness-critical logic.

## Core flow

```text
Rust crate
  -> wasm-bindgen exports
  -> wasm-pack npm package
  -> TypeScript module
  -> Angular service
  -> Signals/RxJS/forms
```

## Design principles

- Do not manipulate the DOM from Rust for Angular apps.
- Keep Rust APIs small, typed, and explicit.
- Prefer primitives and typed DTOs at the WASM boundary.
- Use workers for expensive long-running calls.
- Generate Angular wrappers, but let Angular own templates and routing.

## Short-term roadmap

1. Build Rust WASM packages with `wasm-pack`.
2. Generate Angular services from generated WASM package metadata.
3. Add Angular Signal wrappers for sync and async Rust reads.
4. Add RxJS helpers for stream-like workflows.
5. Add form validation helpers powered by Rust functions.
6. Add worker loading to keep the UI thread responsive.

## Longer-term roadmap

Rust-driven UI metadata can come later, but it should initially generate declarative schemas consumed by Angular components rather than trying to compile arbitrary Rust into Angular templates.

