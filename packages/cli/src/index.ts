#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

const [, , command, ...args] = process.argv;

switch (command) {
  case 'build-wasm':
    buildWasm(args);
    break;
  case 'generate-service':
    generateService(args);
    break;
  default:
    printHelp();
    process.exit(command ? 1 : 0);
}

function buildWasm(args: string[]): void {
  const cratePath = args[0];
  const outDir = args[1] ?? 'pkg';

  if (!cratePath) {
    fail('Usage: rust-angular build-wasm <crate-path> [out-dir]');
  }

  const result = spawnSync(
    'wasm-pack',
    ['build', cratePath, '--target', 'web', '--out-dir', outDir],
    { stdio: 'inherit', shell: true },
  );

  process.exit(result.status ?? 1);
}

function generateService(args: string[]): void {
  const wasmImport = args[0];
  const className = args[1] ?? 'RustEngineService';
  const output = resolve(args[2] ?? `${className}.ts`);

  if (!wasmImport) {
    fail('Usage: rust-angular generate-service <wasm-import> [class-name] [output]');
  }

  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, serviceTemplate(wasmImport, className), 'utf8');
  console.log(`Generated ${basename(output)}`);
}

function serviceTemplate(wasmImport: string, className: string): string {
  return `import { Injectable } from '@angular/core';
import init, * as wasmModule from '${wasmImport}';
import { RustRuntimeClient } from '@rust-angular/runtime';

@Injectable({ providedIn: 'root' })
export class ${className} {
  private readonly runtime = new RustRuntimeClient(async () => {
    await init();
    return wasmModule;
  });

  ready() {
    return this.runtime.ready();
  }
}
`;
}

function printHelp(): void {
  console.log(`rust-angular

Commands:
  build-wasm <crate-path> [out-dir]
  generate-service <wasm-import> [class-name] [output]
`);
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

