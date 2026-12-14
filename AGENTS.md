# Toolbox principles

1. **Simplicity first.** Build small tools that solve everyday problems. Choose the simplest reliable design and implementation.
2. **Design for repeated use.** Minimize taps on mobile, calculate instantly, remember inputs and give every tool a direct URL.
3. **Keep the interface calm and consistent.** Use warm neutrals, muted pastels, watercolor illustrations, light sans-serif type and balanced spacing. Adapt controls to each task.
4. **Make changes easy.** Keep tools independent. Put expandable lists in configuration and share code where it makes things simpler. Prefer native web technologies and static hosting.
5. **Keep data local.** Calculate on the device. Save inputs in localStorage under unversioned `toolbox.<slug>` keys. Derive results at full precision and round only for display.
6. **Build for one user.** Breaking changes are welcome. Skip migrations, compatibility layers and speculative features unless requested.
7. **Understand intent and challenge implementation.** Recommend a simpler or more suitable approach when one exists. Explain meaningful trade-offs and respect the user's final decision.
