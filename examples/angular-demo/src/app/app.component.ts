import { CurrencyPipe, JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PricingEngineService } from './pricing-engine.service';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, JsonPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly pricing = inject(PricingEngineService);

  readonly amount = this.pricing.amountValue;
  readonly validation = computed(() => this.pricing.validation.value());
  readonly breakdown = computed(() => this.pricing.breakdown.value());
  readonly error = computed(() => this.pricing.breakdown.error() ?? this.pricing.validation.error());
  readonly loading = computed(() => this.pricing.breakdown.loading() || this.pricing.validation.loading());

  onAmountInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.pricing.setAmount(Number(input.value));
  }
}
