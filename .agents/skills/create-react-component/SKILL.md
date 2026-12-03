---
name: create-react-component
description: Create, update, or refactor React UI components in Frame.
---

# Create or Update a React Component

Follow the architecture and UI goals in the root `AGENTS.md`.

1. **Trace the feature.** Read the relevant component, its callers, and nearby
   hooks and styles. Identify the required behavior, existing state ownership,
   and affected interactions before choosing the component's location and props.
2. **Design the interface.** Type the data and callbacks the component needs.
   Keep UI state near its consumers and derive values instead of duplicating
   state. Reuse existing hooks and services; extract substantial or reusable
   logic when doing so improves clarity or testability. Preserve existing
   callers unless the requested change requires updating them.
3. **Implement the experience.** Handle applicable loading, error, and empty
   states. Use semantic controls with accessible names and keyboard behavior;
   design the layout for narrow and wide viewport sizes.
4. **Verify the change.** Run `npm run build`, `npm run lint`, and relevant
   tests if available; add or update tests for changed behavior when practical.
   Exercise the affected interactions and states when a suitable environment is
   available. Report failures and any checks or interactions not verified.
