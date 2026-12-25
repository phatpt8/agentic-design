# Motion

## Purpose

Motion should explain a state change, preserve spatial continuity, provide feedback, or direct attention. It should be short, purposeful, and performant.

## Token model

Define intent and duration classes, not one-off millisecond values:

- `motion.feedback`: immediate control feedback
- `motion.transition`: local content or state change
- `motion.navigation`: change between views or destinations
- `motion.emphasis`: optional attention cue, used sparingly

Each motion definition includes duration, easing, property, direction/relationship, and reduced-motion behavior. Use transform and opacity where suitable; avoid layout-triggering animation for large regions.

## Accessibility and behavior

- Respect platform reduced-motion settings. Replace nonessential movement with a simple state change or fade; preserve the information conveyed.
- Avoid autoplaying large, looping, or peripheral motion.
- Keep exits concise and avoid delaying a user's next action.
- Never make animation the only indication that an action succeeded or failed.
- Provide deterministic behavior for keyboard, pointer, touch, and assistive technology.

## References

Material treats motion as part of its design-token system. Ant Design's motion guidance emphasizes meaningful, concise, performant transitions. Apple recommends using motion to communicate status and relationships and adapting to accessibility settings. Use those principles while implementing platform-native animation behavior.
