# Angular Demo

Runnable Angular demo for the Rust Angular Runtime MVP.

From the repository root:

```powershell
wasm-pack build crates/example-engine --target web --out-dir ../../pkg/example-engine
pnpm install
pnpm --filter angular-demo start
```

Then open:

```text
http://localhost:4200
```

