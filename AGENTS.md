# Toolbox principles

1. **Build for one user.** Solve the requested workflow with the simplest reliable approach. Skip speculative features, migrations and compatibility layers unless requested.
2. **Design for repeated use.** Make each tool easy to use one-handed on a phone. Give it a direct URL, sensible defaults and instant feedback. Minimize taps and remember inputs.
3. **Keep the interface calm.** Use warm neutrals, transparent watercolor illustrations, regular-weight sans-serif type and balanced spacing. Use pastel accents to distinguish actions and states.
4. **Keep tools independent.** Prefer native web technologies and static hosting. Start with the closest example in [README.md](README.md). Reuse shared controls, keep domain logic local and extract common code when repetition becomes clear.
5. **Keep data local.** Calculate on the device. Store inputs under unversioned `toolbox.<slug>` localStorage keys. Keep working when storage is unavailable.
6. **Preserve numerical intent.** Calculate from the original input at full precision. Round only for display, choosing precision per unit. In converters, show a limit for tiny nonzero results so they cannot be mistaken for zero.
7. **Understand intent and challenge complexity.** Recommend simpler approaches, explain meaningful trade-offs and respect the user's final decision.

## What to document

Record decisions a future agent cannot reliably infer from the code, especially
why they were made. Keep lasting preferences here and practical steps in
[README.md](README.md). Leave self-explanatory implementation details in the code.
