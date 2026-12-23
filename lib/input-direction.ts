const LTR_INPUT_TYPES = new Set(["email", "tel", "url", "number"]);
const LTR_INPUT_MODES = new Set(["decimal", "email", "numeric", "tel", "url"]);

/** Aligns an LTR value to the page start in both RTL and LTR layouts. */
export const LTR_VALUE_INPUT_CLASS = "text-left [[dir=rtl]_&]:text-right";

export function isLtrValueInput(
 type?: string,
 inputMode?: string | number,
) {
 const normalizedType = (type ?? "text").toLowerCase();
 const normalizedMode = String(inputMode ?? "").toLowerCase();

 return (
 LTR_INPUT_TYPES.has(normalizedType) || LTR_INPUT_MODES.has(normalizedMode)
 );
}
