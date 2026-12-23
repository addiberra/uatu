/** Capability-scoped presentation; rows retain their existing action handlers. */
export function createDashboardGroups() {
  type Workspace = { id: string; displayName?: string; branch?: string; detached?: boolean; parentId?: string; repositoryId?: string; running: boolean; createWorktree?: boolean; availability?: "missing" | "replaced" };
  const expanded = new Map<string, boolean>();
  const make = (tag: string, text = "", className = "") => {
    const node = document.createElement(tag); node.textContent = text; node.className = className; return node;
  };
  // A worktree just created from here: its folds are opened, its row marked
  // and brought into view once. The mark outlasts the periodic repaints.
  let created: { id: string; until?: number } | null = null;
  const reveal = (nodes: Map<string, HTMLElement>) => {
    if (!created || (created.until && Date.now() > created.until)) return;
    const node = nodes.get(created.id);
    if (!node) return;
    node.classList.add("is-new");
    if (created.until) return;
    created.until = Date.now() + 15000;
    for (let fold = node.closest("details"); fold; fold = fold.parentElement!.closest("details")) fold.setAttribute("open", "");
    node.scrollIntoView?.({ block: "nearest" });
  };
  const render = (workspaces: Workspace[], nodes: Map<string, HTMLElement>) => {
    const sessions = document.getElementById("sessions")!;
    const stopped = document.getElementById("workspaces")!;
    sessions.parentElement!.querySelector("h2")!.textContent = "Active";
    stopped.parentElement!.querySelector("h2")!.textContent = "Inactive";
    sessions.replaceChildren(); stopped.replaceChildren();
    const details = (key: string, label: string) => {
      const node = document.createElement("details"); node.dataset.disclosure = key;
      node.open = expanded.get(key) ?? false;
      node.append(make("summary", label));
      node.addEventListener("toggle", () => { if (node.isConnected) expanded.set(key, node.open); });
      return node;
    };
    for (const parent of workspaces.filter(w => !w.parentId)) {
      const main = nodes.get(parent.id); if (!main) continue;
      const children = workspaces.filter(w => w.parentId === parent.id && w.repositoryId === parent.repositoryId);
      const active = [parent, ...children].some(w => w.running);
      const group = make("section", "", "dashboard-repository"); group.dataset.repository = parent.id;
      const heading = make("div", "", "row dashboard-group-heading");
      heading.append(make("h3", parent.displayName || parent.id, "row-title"));
      const actions = make("div", "", "row-actions");
      for (const button of main.querySelectorAll<HTMLButtonElement>(".row-actions button")) {
        if (button.getAttribute("aria-label")?.startsWith("Rename workspace") || button.getAttribute("aria-label")?.startsWith("Add worktree")) actions.append(button);
      }
      heading.append(actions); group.append(heading);
      // W10: "Main checkout" is a truthful claim about repository ownership
      // — the Hub only sets createWorktree when this row's .git is a real
      // repository directory, i.e. when a fork control exists at all. A
      // linked worktree registered on its own through Add workspace (a .git
      // FILE) has no fork control and is not this repository's main
      // checkout; label it for what it is instead of promising a fork it
      // does not have.
      //
      // #504: a main checkout whose folder was deleted outside Uatu has no
      // `.git` left, so createWorktree is gone with it. While linked
      // worktrees are still registered under it, it is still their main
      // checkout. With none left nothing says which kind of checkout (or
      // plain folder) it was, so it carries no chip rather than a false one.
      const missing = parent.availability === "missing";
      const isMain = parent.createWorktree === true || (missing && children.length > 0);
      // Bug 2: this used to `replaceChildren(textNode, chip)` directly on
      // `.row-title` (the wrapping div), which discarded the `<a>` the row
      // itself renders for a RUNNING checkout (row(), pages.ts) — silently
      // turning a running main checkout's only navigation affordance into
      // plain unlinked text. Re-label the existing title element in place
      // (an `<a>` keeps its href; a `<strong>` stays a `<strong>`) instead
      // of replacing it, so a running repository's title is still the link
      // it is everywhere else in the dashboard.
      const titleRow = main.querySelector<HTMLElement>(".row-title")!;
      const titleEl = titleRow.querySelector<HTMLElement>("a, strong") ?? titleRow;
      titleEl.textContent = parent.detached ? "Detached HEAD" : parent.branch || "Branch unknown";
      if (isMain || !missing) titleRow.replaceChildren(titleEl, make("span", isMain ? "Main checkout" : "Linked worktree", "chip"));
      else titleRow.replaceChildren(titleEl);
      group.append(main);
      const count = children.filter(w => !w.running).length;
      const hidden = count ? details(`${parent.id}-stopped`, `${count} stopped worktree${count === 1 ? "" : "s"}`) : null;
      for (const child of children) {
        const row = nodes.get(child.id); if (row) (hidden && !child.running ? hidden : group).append(row);
      }
      if (hidden) group.append(hidden);
      if (!active) {
        // A missing checkout can neither start nor fork; the row says why.
        const summary = `${parent.displayName || parent.id} · ${missing ? "folder missing" : "all stopped"}`;
        const folded = details(`${parent.id}-inactive`, summary);
        folded.append(group);
        // Start stays in reach while the repository is folded. It unfolds the
        // group first, so the row's own progress and errors are in view.
        const start = missing ? null : main.querySelector<HTMLButtonElement>('.row-actions button[aria-label^="Start "]');
        const wrapper = make("div", "", "dashboard-inactive");
        wrapper.append(folded);
        if (start) {
          const quick = make("button", "Start", "primary") as HTMLButtonElement;
          quick.type = "button";
          quick.setAttribute("aria-label", start.getAttribute("aria-label")!);
          quick.onclick = () => { folded.setAttribute("open", ""); start.click(); };
          wrapper.append(quick);
        }
        stopped.append(wrapper);
      } else sessions.append(group);
    }
    if (!sessions.childElementCount) sessions.append(make("p", "No workspaces running. Start an inactive one below.", "empty"));
    if (!stopped.childElementCount) stopped.append(make("p", "No inactive workspaces.", "empty"));
    reveal(nodes);
  };
  return Object.assign(render, { reveal: (id: string) => { created = { id }; } });
}

// W8: --surface-hover was never defined for the Hub's own pages (only the
// client SPA's stylesheet has it), so the heading band had no background at
// all, in either color scheme. --surface-muted is defined in pages.ts's
// SHARED_STYLE for both schemes and reads distinctly from .row:hover's
// --surface-subtle.
export const dashboardGroupsStyle = `.dashboard-repository{border-bottom:1px solid var(--border-soft)}.dashboard-repository:last-child,.dashboard-inactive:last-child .dashboard-repository{border-bottom:0}.dashboard-inactive{display:flex;align-items:flex-start;border-bottom:1px solid var(--border-soft)}.dashboard-inactive:last-child{border-bottom:0}.dashboard-inactive>details{flex:1;min-width:0}.dashboard-inactive>button{margin:6px 1rem 0 0;min-height:32px}.dashboard-inactive>details[open]+button{display:none}.dashboard-group-heading{background:var(--surface-muted)}.dashboard-group-heading h3{margin:0}.dashboard-group-heading .row-title{flex:1 1 auto;min-width:0}.dashboard-group-heading .row-actions{margin-inline-start:auto}.dashboard-repository summary,.dashboard-inactive>details>summary{padding:12px 1rem;cursor:pointer;min-height:44px;box-sizing:border-box}.dashboard-repository summary:focus-visible,.dashboard-inactive>details>summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}@media(max-width:600px){.dashboard-group-heading{flex-wrap:wrap}.dashboard-group-heading .row-actions{flex:1 0 100%;flex-wrap:nowrap;justify-content:space-between}.dashboard-group-heading .row-actions button{padding-inline:.6rem}.dashboard-group-heading .row-actions button.quiet{margin-inline-start:-.6rem}}`;
