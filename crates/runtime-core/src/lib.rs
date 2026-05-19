use serde::{de::DeserializeOwned, Serialize};
use wasm_bindgen::JsValue;

pub type RuntimeResult<T> = Result<T, RuntimeError>;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RuntimeError {
    message: String,
}

impl RuntimeError {
    pub fn new(message: impl Into<String>) -> Self {
        Self {
            message: message.into(),
        }
    }

    pub fn message(&self) -> &str {
        &self.message
    }
}

impl From<RuntimeError> for JsValue {
    fn from(error: RuntimeError) -> Self {
        JsValue::from_str(error.message())
    }
}

pub fn to_js<T>(value: &T) -> Result<JsValue, JsValue>
where
    T: Serialize,
{
    serde_wasm_bindgen::to_value(value).map_err(|error| JsValue::from_str(&error.to_string()))
}

pub fn from_js<T>(value: JsValue) -> Result<T, JsValue>
where
    T: DeserializeOwned,
{
    serde_wasm_bindgen::from_value(value).map_err(|error| JsValue::from_str(&error.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn runtime_error_preserves_message() {
        let error = RuntimeError::new("invalid amount");
        assert_eq!(error.message(), "invalid amount");
    }
}
