import { Injectable, computed, signal } from '@angular/core';
import { RustRuntimeClient, wasmResource } from '@rust-angular/runtime';
import init, {
  PricingEngine,
  validateAmount,
  type PriceBreakdown,
  type ValidationResult,
} from 'example-engine';

type ExampleEngineModule = {
  PricingEngine: typeof PricingEngine;
  validateAmount: typeof validateAmount;
};

@Injectable({ providedIn: 'root' })
export class PricingEngineService {
  private readonly amount = signal(100);
  private readonly runtime = new RustRuntimeClient<ExampleEngineModule>(async () => {
    await init({ module_or_path: '/example_engine_bg.wasm' });
    return { PricingEngine, validateAmount };
  });

  readonly amountValue = computed(() => this.amount());
  readonly validation = wasmResource(this.runtime, (module): ValidationResult => {
    return module.validateAmount(this.amount());
  });
  readonly breakdown = wasmResource(this.runtime, async (module): Promise<PriceBreakdown> => {
    const engine = new module.PricingEngine(0.2);
    return engine.breakdown(this.amount());
  });

  constructor() {
    void this.validation.reload();
    void this.breakdown.reload();
  }

  setAmount(amount: number): void {
    this.amount.set(amount);
    void this.validation.reload();
    void this.breakdown.reload();
  }
}
