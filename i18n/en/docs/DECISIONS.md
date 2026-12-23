# Decisions

A record of what has been agreed, so it isn't discussed again. One row per decision, newest at the bottom. **A decision is never edited:** if it changes, add a row that says `replaces D-0xx` and mark the old one `replaced`.

States: `active`, `replaced`, `pending` (proposed, not agreed).

| ID    | Date       | Topic    | Decision                                                                              | Why                                             | Origin                | State  |
| ----- | ---------- | -------- | ------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------- | ------ |
| D-001 | YYYY-MM-DD | Workflow | Issue → short branch → Conventional Commits → PR with `Closes #n` → green CI → squash | Traceability between requirement, code and test | Professional template | active |
| D-002 | YYYY-MM-DD | Branches | Nobody pushes straight to `main`; everything goes through a pull request              | Every change goes through CI and review         | Professional template | active |
