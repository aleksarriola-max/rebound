/* Workers AI models, checked by calling each one on Dec 23, 2026. Three of our old fallbacks had been retired, and the two small ones
   read "no dates" on the easiest sheet, so there is one strong fallback and then the rules on the device. */
export const TEXT = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/openai/gpt-oss-120b'];
/* gpt-oss thinks before it answers and needs room for it. */
export const room = (model, max) => (/gpt-oss/.test(model) ? { max_tokens: max + 1200, reasoning_effort: 'low' } : { max_tokens: max });
