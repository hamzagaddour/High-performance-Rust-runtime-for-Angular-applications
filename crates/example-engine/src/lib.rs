use rust_angular_runtime_core::to_js;
use serde::{Deserialize, Serialize};
use tsify::Tsify;
use wasm_bindgen::prelude::*;

#[derive(Debug, Clone, Serialize, Deserialize, Tsify, PartialEq)]
#[tsify(into_wasm_abi, from_wasm_abi)]
pub struct PriceBreakdown {
    pub subtotal: f64,
    pub tax: f64,
    pub total: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, Tsify, PartialEq)]
#[tsify(into_wasm_abi, from_wasm_abi)]
pub struct ValidationResult {
    pub valid: bool,
    pub message: Option<String>,
}

#[wasm_bindgen]
pub struct PricingEngine {
    tax_rate: f64,
}

#[wasm_bindgen]
impl PricingEngine {
    #[wasm_bindgen(constructor)]
    pub fn new(tax_rate: f64) -> Result<PricingEngine, JsValue> {
        if !(0.0..=1.0).contains(&tax_rate) {
            return Err(JsValue::from_str("tax_rate must be between 0 and 1"));
        }

        Ok(PricingEngine { tax_rate })
    }

    pub fn tax_rate(&self) -> f64 {
        self.tax_rate
    }

    pub fn total(&self, amount: f64) -> Result<f64, JsValue> {
        self.total_native(amount)
            .map_err(|message| JsValue::from_str(&message))
    }

    pub fn breakdown(&self, amount: f64) -> Result<PriceBreakdown, JsValue> {
        self.breakdown_native(amount)
            .map_err(|message| JsValue::from_str(&message))
    }

    #[wasm_bindgen(js_name = breakdownJs)]
    pub fn breakdown_js(&self, amount: f64) -> Result<JsValue, JsValue> {
        let breakdown = self.breakdown(amount)?;
        to_js(&breakdown)
    }
}

impl PricingEngine {
    pub fn total_native(&self, amount: f64) -> Result<f64, String> {
        validate_amount(amount)?;
        Ok(amount * (1.0 + self.tax_rate))
    }

    pub fn breakdown_native(&self, amount: f64) -> Result<PriceBreakdown, String> {
        validate_amount(amount)?;

        let tax = amount * self.tax_rate;
        Ok(PriceBreakdown {
            subtotal: amount,
            tax,
            total: amount + tax,
        })
    }
}

#[wasm_bindgen(js_name = validateAmount)]
pub fn validate_amount_for_js(amount: f64) -> ValidationResult {
    match validate_amount(amount) {
        Ok(()) => ValidationResult {
            valid: true,
            message: None,
        },
        Err(error) => ValidationResult {
            valid: false,
            message: Some(error),
        },
    }
}

fn validate_amount(amount: f64) -> Result<(), String> {
    if !amount.is_finite() {
        return Err("amount must be finite".to_string());
    }

    if amount < 0.0 {
        return Err("amount must be greater than or equal to 0".to_string());
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_price_breakdown() {
        let engine = PricingEngine::new(0.2).unwrap();
        let result = engine.breakdown_native(100.0).unwrap();

        assert_eq!(
            result,
            PriceBreakdown {
                subtotal: 100.0,
                tax: 20.0,
                total: 120.0
            }
        );
    }

    #[test]
    fn rejects_negative_amounts() {
        let engine = PricingEngine::new(0.2).unwrap();
        assert_eq!(
            engine.total_native(-1.0),
            Err("amount must be greater than or equal to 0".to_string())
        );
    }
}
