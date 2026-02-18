# Changelog

## [1.0.1] - 2026-02-18

### Added
- Jest test infrastructure with `jest-expo` preset and AsyncStorage mock
- Content helper tests — module/lesson lookup, cross-module navigation, bidirectional traversal consistency
- Progress store tests — lesson completion, quiz scoring, module progress %, idempotency, reset
- Content integrity tests — validates all 7 modules for correct IDs, ordering, quiz correctIndex bounds, and type contract compliance
- `npm test` script in package.json

## [1.0.0] - 2026-02-17

### Added
- Initial release with 7 learning modules and Duolingo-style UI
- Interactive quizzes with shake/pulse animations
- Zigzag game path with 3D raised buttons
- Zustand-powered progress tracking with AsyncStorage persistence
- Budget calculator, permit checklist, timeline estimator tools
