## Context

Findings came from three independent evaluators using a sandboxed test Hub, and each was reproduced before being fixed.

## Decisions

- **Improve within the existing design.** Layout, features, shortcuts and visual identity stay. Specified behaviour changes only where a finding requires it, and the affected requirement is amended in this change.
- **Explicit actions always have a visible result.** When space is short, opening a panel makes room or overlays another panel; it never leaves the control without effect.
- **One implementation per pattern.** Separators, filterable lists, dialogs, focus indicators and hit areas each share one rule or helper.
- **Deterministic checks.** Contrast, target size, reachability and focus are held by tests that measure the rendered result.

## Risks

Shared CSS affects many surfaces. The existing end-to-end suite and measured checks at desktop, narrow, tablet and phone sizes guard against regressions.
