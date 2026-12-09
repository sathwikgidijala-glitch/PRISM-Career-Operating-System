# PRISM phone version

- [x] Preserve the PRISM visual style and full career workflow: skills, interests, education stage, weekly study bandwidth, target location and goals; ranked career paths; prioritized skill gaps; 30/60/90-day roadmap; Market Mirror citations; career card. Existing source reused.
- [x] Make the interface phone-friendly with usable touch controls, no fixed-width header clipping, and a compact scrollable settings dialog. Keep reports and roadmap progress locally for offline access.
- [x] Provide an installable PWA with a PRISM icon, application-owned manifest, standalone launch, service worker, and clear Android/iPhone home-screen instructions. Production manifest, service worker, and icon endpoints passed HTTP checks.
- [x] Keep Gemini requests server-side with user-configurable API-key settings, clear disclosure of local key storage, and useful API/quota/model/unexpected-response errors. Do not embed a secret in a downloadable package. Optional key remembering and live model selection implemented; TypeScript checking and six regression tests passed.
- [x] Prepare the server and web bundle together for container deployment and verify readiness and API/manifest paths. Live and production route checks passed. Clearly distinguish the PWA from a native APK/IPA in the installation guide.
- [ ] Save the verified version as a checkpoint and publish a phone-accessible link if authorized. Publication awaits the deferred user choice. No live Gemini generation was tested because no user key was provided; use Settings to supply it on the phone.
