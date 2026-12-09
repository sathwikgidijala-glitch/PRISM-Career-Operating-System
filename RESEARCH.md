# Integration references

Google's Model API lists available models and supportedGenerationMethods through GET /v1beta/models. Use the user's key server-side to obtain generateContent-compatible Gemini text models rather than assuming historical names remain accessible. Listing does not prove generation quota or availability.
Source: https://ai.google.dev/api/models (read 2026-12-04)

Gemini uses dynamic thinking by default; supported thinking levels vary by model. Avoid unconditionally specifying a model-specific thinking setting when users switch models.
Source: https://ai.google.dev/gemini-api/docs/thinking (read 2026-12-04)

Google identifies HTTP 503 as temporary service overload; it is distinct from 429 quota/rate limits. Preserve the upstream status and do not label invalid generated report data as Google high demand.
Source: https://discuss.ai.google.dev/t/repeated-503-unavailable-on-gemini-3-8-flash-free-tier-including-minimal-text-only-requests/189051 (read 2026-12-04)

Use the existing user-supplied PRISM icon images and visual style. No new decorative imagery is needed for this career dashboard.
