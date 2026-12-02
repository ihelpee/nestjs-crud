<!-- prumo:begin -->
## Prumo

This repository is governed by Prumo, whose manifesto is `.prumo/MANIFEST.md`. Start each session with the MCP tool `prumo_status` (or `npx prumo status --json`), and run `prumo gate` (MCP `prumo_gate`) before reporting work as done.
Start agent sessions with `npx prumo session start --host <codex|claude-code|cursor|gemini> --task <task-name>`; resume with `npx prumo session resume` using the same host and task. Each session uses an isolated worktree and a pinned branch `host/task` (created from the remote default). Do not share `node_modules` via symlink; do not switch the session branch casually. Outside an isolated worktree the session guard still allows read-only inspection and `prumo session start` / `resume` from the main checkout; repo mutations require the worktree . Set `PRUMO_SESSION_ALLOW_BRANCH_SWITCH=1` on resume only to deliberately re-pin after a branch change.
When work is ready, run `npx prumo pr create`; it runs the gate, shows a diff preview, and asks before push and pull request creation.
Prumo skills are installed in `.claude/skills`.
- pipeline: foreman — .agents/prumo/pipeline/
- speckit: spec-interviewer, speckit-foreman — .agents/prumo/speckit/
Work rule for the AI (PRUMO-WORK-RULE v1): broad consent does not approve text the person did not see. Ask one question at a time, with a full briefing, through the question tool. If the question tool returns while the question is still pending, keep the turn active and wait for the person to respond. A seal and a freeze need an explicit yes for that item, with the decision recorded in the idea. The warning of the gaps hook is an order: run `prumo gaps` and interview the person before you change code.
<!-- prumo:end -->
