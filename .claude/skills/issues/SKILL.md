---
name: issues
description: Create, start and finish ticket issues for this repo. Use when the user pastes a ticket ("Ticket N: ... Done when ...") and wants it as a GitHub issue and/or a local file in issues/, when they want to start working on a ticket (branch from main), when they want to open a PR that closes a ticket's issue, or when a PR was merged and they want to switch to main and start the next ticket.
---

# Ticket issues

Tickets live in two places that must stay in sync:

- **Local:** `issues/ticket-<N>-<slug>.md` (e.g. `issues/ticket-3-add-card.md`). The file content is exactly the issue body.
- **GitHub:** an issue titled `Ticket <N>: <Title>` in this repo (`gh` is authenticated; get the repo with `gh repo view --json nameWithOwner`).

**Ticket number ≠ issue number.** GitHub numbers issues and PRs together (e.g. Ticket 2 is issue #3 because PR #2 took that number). Always look the issue number up with `gh issue list --state all --search "Ticket <N>:" --json number,title`, never assume it.

## 1. Create an issue from a pasted ticket

Input: the ticket text, usually `Ticket N: Title` followed by an intro line and a "Done when" list. One paste may contain several tickets: handle each one.

1. Check for duplicates first: `gh issue list --state all --json number,title` and `ls issues/`. If `Ticket <N>:` already exists, do not create it again; tell the user and offer to update it instead (`gh issue edit <num> --body-file ...`).
2. Write the body to `issues/ticket-<N>-<slug>.md` (slug: short kebab-case of the title):
   - First line: the ticket's one-sentence intro (or a short summary if it has none).
   - `## Done when` followed by **every** criterion as a `- [ ]` checkbox. Keep the original wording; split sentences that contain several checks into separate boxes. Group under `###` headings (e.g. Frontend / Backend / Tests) when the ticket mixes areas.
   - Put routes, files, commands and env vars in backticks; bold status codes (**400**, **404**).
   - If the ticket says "as described above" or similar, it refers to README.md: replace it with "as described in the README (API Contract → Rules)" and copy the relevant rules into a `## Rules (from README)` section so the issue stands alone.
   - Don't add requirements that are not in the ticket.
3. Create the issue from that same file so both copies match:
   ```bash
   gh issue create --title "Ticket <N>: <Title>" --body-file issues/ticket-<N>-<slug>.md
   ```
4. Report a table of ticket → issue number → URL, and point out if issue numbers are offset from ticket numbers.

If the user asks for only one location (only GitHub, or only local), do only that.

## 2. Start a ticket

1. `git status --short`. If there are uncommitted changes, show them and ask whether to bring them along, stash, or discard them. Never discard without asking.
2. `git switch main && git pull --ff-only`
3. `git switch -c ticket-<N>-<slug>` (e.g. `ticket-2-login`). One branch per ticket.
4. Show the ticket's checklist (from `issues/ticket-<N>-*.md` or `gh issue view <num>`) as the plan.

## 3. Finish a ticket (PR)

1. Run the checks for every project the ticket touched: `npm test` in `backend/` and/or `frontend/`, plus `npm run lint` and `npm run build` in `frontend/`. Report failures instead of opening the PR.
2. Walk through the issue's checklist and say which items are verified and which are not.
3. Commit and push only when the user asks, then open the PR with `Closes #<issue number>` in the body so merging closes the issue:
   ```bash
   gh pr create --base main --title "Ticket <N>: <Title>" --body "Closes #<num>
   ..."
   ```
   In the PR's checklist, tick only what was actually verified (tests you ran, checks the user confirmed). Leave the rest unticked, e.g. browser checks the user has not confirmed yet.
4. If an older PR was merged without `Closes #...`, close the issue by hand: `gh issue close <num> --comment "Done in #<pr> (merged)."`

## 4. After merging: move on to the next ticket

The user merges PRs themselves. Never merge a PR yourself. When the user says the PR is merged (or asks to go to the next ticket):

1. Confirm the merge: `gh pr view <pr> --json state,mergedAt`. If the state is not `MERGED`, stop and tell the user.
2. Confirm the ticket's issue is closed: `gh issue view <num> --json state`. If it is still open, close it by hand (see section 3, step 4).
3. `git status --short`. If there are uncommitted changes, show them and ask what to do (bring along, stash, or discard) before switching. Never discard without asking.
4. Update main:
   ```bash
   git switch main && git pull --ff-only
   ```
5. Find the next ticket: the open issue with the lowest ticket number:
   ```bash
   gh issue list --state open --search "Ticket in:title" --json number,title
   ```
   Sort by the number in `Ticket <N>:` (not by the issue number). If none are open, say all tickets are done and mention the Bonus list in README.md.
6. Create its branch and show the plan, as in section 2:
   ```bash
   git switch -c ticket-<N>-<slug>
   ```
   e.g. `ticket-3-add-card`. Then show that ticket's checklist from `issues/ticket-<N>-*.md` or `gh issue view <num>`.
7. Optionally offer to delete the merged branch locally: `git branch -d ticket-<old>-<slug>`. `-d` refuses unmerged branches, so it is safe. Delete it only if the user says yes.
