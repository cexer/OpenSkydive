---
name: mars-computer-use
description: Operate desktop applications through the Mars MCP server, using accessibility first and fresh screenshots when controls are missing or ambiguous. Use for authorized GUI tasks, including canvas controls and window changes.
---

# Mars computer use

Use the configured `mars` MCP server. It exposes `observe`, `act`, and on-demand action guides; client prefixes differ, for example `mars_observe` or `mcp__mars__observe`. This skill supplies the workflow; the MCP performs desktop operations. Do not replace it with shell-based input injection or a different CU backend.

## Observe and choose a route

- Scope requests to the application the user intends to operate. First observe its accessibility tree with `screenshot:false, ocr:false`.
- For a uniquely identified target, act on a fresh UIA index or capture-bound reference. Do not infer button color or position from index order.
- If UIA lacks the target or cannot distinguish same-name controls, observe again with `screenshot:true`. Inspect the delivered application image, then use its pixel coordinates with `act`. The screenshot size is the coordinate space; do not use desktop offsets or guessed DPI corrections.
- If the target is absent from both sources, stop and report what is missing rather than clicking a substitute.

## Act and verify

- Batch only actions whose targets and intermediate states are already known. Re-observe after a window, layout, or focus change. Do not reuse stale coordinates or UIA indices.
- Verify the visible result after meaningful actions. A tool success flag, `partial`, `unverifiable`, `suspected_noop`, or a completed request is not proof that the user's task finished.
- Respect permission refusals and application approvals. Follow the user's authorized scope for sending, deleting, paying, publishing and accessing sensitive applications. Do not disable safeguards to make a test pass.
- Remain within the requested task. Do not launch speech, hosted planners, alternate vision models, or another resident service just to call these tools.
- Where an application needs a specialized action, use `search_actions` and `get_action_guide` to discover the supported native interface before inventing one.

The conversation model plans the task and can interpret returned screenshots. The server's optional `locate_click` uses its configured vision provider; installing this skill does not install a vision model or grant permission to control every app.
