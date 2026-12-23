/** Capability-scoped presentation; rows retain their existing action handlers. */
export function createDashboardGroups(openMenu?: (options: { label: string; items: { label: string; danger?: boolean; choose: () => void }[] }, anchor: HTMLElement) => unknown) {
  type Workspace = { id: string; displayName?: string; branch?: string; detached?: boolean; parentId?: string; repositoryId?: string; running: boolean; createWorktree?: boolean; availability?: "missing" | "replaced" };
  const expanded = new Map<string, boolean>();
  const make = (tag: string, text = "", className = "") => {
    const node = document.createElement(tag); node.textContent = text; node.className = className; return node;
  };
  // Rare administration, folded into one labelled menu. The row's own buttons
  // keep their handlers and leave the page; `standIn` is what those handlers
  // show progress on, put errors beside and give focus back to.
  type Folded = HTMLButtonElement & { standIn?: HTMLElement };
  const labelOf = (button: HTMLElement) => button.getAttribute("aria-label") || button.textContent || "";
  const isRename = (button: HTMLElement) => labelOf(button).startsWith("Rename workspace");
  const isRare = (button: HTMLElement) => isRename(button) || /^(Remove |Delete worktree|Copy path|Assign credentials)/.test(labelOf(button));
  // `tucks` stay in the row, where they have their own place while it is wide;
  // a narrow row hides them (the stylesheet's rule), and the menu, which asks
  // as it opens, leads with them.
  const fold = (buttons: Folded[], name: string, tucks: Folded[] = []) => {
    const more = make("button", "More") as HTMLButtonElement;
    more.type = "button";
    more.dataset.control = "more";
    more.setAttribute("aria-label", `More actions for ${name}`);
    more.setAttribute("aria-haspopup", "menu");
    more.setAttribute("aria-expanded", "false");
    for (const button of buttons) { button.remove(); button.standIn = more; }
    for (const button of tucks) button.classList.add("tucks");
    more.onclick = () => openMenu?.({
      label: `Actions for ${name}`,
      items: [...tucks.filter(button => getComputedStyle(button).display === "none").map(button => ({
        label: button.classList.contains("danger") ? `${button.textContent} workspace` : button.textContent!,
        danger: button.classList.contains("danger"),
        choose: () => { more.focus({ preventScroll: true }); button.standIn = more; button.click(); delete button.standIn; },
      })), ...buttons.map(button => ({
        label: button.textContent!,
        danger: button.classList.contains("danger"),
        // Focused first, so a dialog the action opens hands focus back here.
        choose: () => { more.focus({ preventScroll: true }); button.click(); },
      }))],
    }, more);
    return more;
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
    // The middle, clear of the confirmation at the bottom and the bar at the top.
    node.scrollIntoView?.({ block: "center" });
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
      const name = parent.displayName || parent.id;
      const buttons = [...main.querySelectorAll<HTMLButtonElement>(".row-actions button")];
      const fork = buttons.find(button => labelOf(button).startsWith("New worktree"));
      if (fork) actions.append(fork);
      // A missing or replaced checkout keeps its removal in the row, beside
      // the warning that offers it.
      const rare = buttons.filter(button => parent.availability ? isRename(button) : isRare(button));
      // One checkout is one row: the repository's name leads it, and the
      // heading's actions join its own. A second checkout brings the heading
      // back, over a row for each.
      const single = children.length === 0;
      const stop = buttons.find(button => labelOf(button).startsWith("Stop "));
      const tucks = single && !parent.availability ? [fork, stop].filter(button => button !== undefined) : [];
      if (rare.length) actions.append(fold(rare, name, tucks));
      if (!single) { heading.append(actions); group.append(heading); }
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
      // An ordinary folder has no branch and is no kind of checkout.
      const checkout = isMain || Boolean(parent.branch || parent.detached || parent.repositoryId);
      titleEl.textContent = parent.detached ? "Detached HEAD" : parent.branch || (checkout || missing ? "Branch unknown" : "Folder");
      const kind = isMain ? (single ? "" : "Main checkout") : checkout && !missing ? "Linked worktree" : "";
      if (kind) (main.querySelector(".row-place") ?? titleRow).prepend(make("span", kind, "chip"));
      // Every repository has a "main": out of context the link says whose.
      const nameLink = (link: HTMLElement | null, text: string) => { if (link?.tagName === "A") link.setAttribute("aria-label", text); };
      nameLink(titleEl, `${name}: ${titleEl.textContent}${isMain ? " (main checkout)" : ""}`);
      if (single && titleEl !== titleRow) {
        const branch = make("span", titleEl.textContent!, "row-branch");
        titleEl.textContent = name;
        const named = make("h3");
        named.setAttribute("aria-label", name);
        titleEl.replaceWith(named);
        named.append(titleEl);
        (main.querySelector(".row-place") ?? named.parentElement!).prepend(branch);
        const below = make("div", "", "row-below");
        const about = main.querySelector(".row-main");
        below.append(actions);
        if (about) below.append(about);
        main.append(below);
        main.classList.add("single-checkout");
      }
      group.append(main);
      const count = children.filter(w => !w.running).length;
      const hidden = count ? details(`${parent.id}-stopped`, `${count} stopped worktree${count === 1 ? "" : "s"}`) : null;
      for (const child of children) {
        const row = nodes.get(child.id); if (!row) continue;
        const link = row.querySelector<HTMLElement>(".row-title a");
        nameLink(link, `${name}: ${link?.textContent} (worktree)`);
        const own = child.availability ? [] : [...row.querySelectorAll<HTMLButtonElement>(".row-actions button")].filter(isRare);
        const stopChild = [...row.querySelectorAll<HTMLButtonElement>(".row-actions button")].filter(button => labelOf(button).startsWith("Stop "));
        if (own.length) row.querySelector(".row-actions")!.append(fold(own, link?.textContent || row.querySelector(".row-title")?.textContent || child.id, stopChild));
        (hidden && !child.running ? hidden : group).append(row);
      }
      if (hidden) group.append(hidden);
      if (!active) {
        // A missing checkout can neither start nor fork; the row says why.
        const summary = `${parent.displayName || parent.id} · ${missing ? "folder missing" : single ? "stopped" : "all stopped"}`;
        const folded = details(`${parent.id}-inactive`, summary);
        folded.append(group);
        // Start stays in reach while the repository is folded. It unfolds the
        // group first, so the row's own progress and errors are in view.
        const start = missing ? null : main.querySelector<HTMLButtonElement>('.row-actions button[aria-label^="Start "]');
        const wrapper = make("div", "", "dashboard-inactive");
        wrapper.append(folded);
        if (start) {
          const quick = make("button", "Start and open", "primary") as HTMLButtonElement;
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
export const dashboardGroupsStyle = `.dashboard-repository{container-type:inline-size;border-bottom:1px solid var(--border-soft)}.dashboard-repository:last-child,.dashboard-inactive:last-child .dashboard-repository{border-bottom:0}.dashboard-inactive{display:flex;align-items:center;border-bottom:1px solid var(--border-soft)}.dashboard-inactive:last-child{border-bottom:0}.dashboard-inactive>details{flex:1;min-width:0}.dashboard-inactive>button{margin:6px 1rem 6px 0}.dashboard-inactive>details[open]+button{display:none}.dashboard-group-heading{background:var(--surface-muted)}.dashboard-group-heading h3{margin:0;font-size:1.02rem}.dashboard-group-heading .row-title{flex:1 1 auto;min-width:0}.dashboard-group-heading .row-actions{margin-inline-start:auto}.dashboard-repository summary,.dashboard-inactive>details>summary{padding:12px 1rem;cursor:pointer;min-height:44px;box-sizing:border-box}.dashboard-repository summary:focus-visible,.dashboard-inactive>details>summary:focus-visible{outline-offset:-2px}.dashboard-group-heading{flex-wrap:wrap}.row-title>h3{margin:0;min-width:0;font:inherit}.row-branch{min-width:0;color:var(--text-strong);font-size:.78rem;overflow-wrap:anywhere}@media(max-width:600px){.dashboard-group-heading{column-gap:.5rem}.dashboard-group-heading .row-actions{gap:.5rem}.dashboard-repository .row-actions button{padding-inline:.6rem}.dashboard-group-heading .add-worktree svg{display:none}}@container(min-width:44rem){.dashboard-repository .add-worktree,.dashboard-repository [data-control=more]{border-color:transparent;background:transparent;color:var(--text-subtle)}.dashboard-repository .add-worktree:hover,.dashboard-repository [data-control=more]:hover{background:var(--surface-muted);color:var(--text-strong)}.workspace-row .row-main{flex-flow:row wrap;align-items:center;gap:.1rem 1rem}.workspace-row .row-main>p{flex:1 0 100%}.workspace-row .row-place,.workspace-row .row-path{flex:0 1 auto;max-width:100%}.single-checkout{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto;gap:.1rem .75rem}.single-checkout>*{grid-row:1}.single-checkout>.indicator-dot{grid-column:1}.single-checkout>.row-title{grid-column:2;max-width:none}.single-checkout>.row-state{grid-column:3}.single-checkout>.row-actions{grid-column:4}.single-checkout .row-below{display:contents}.single-checkout .row-below>.row-actions{grid-area:1/5}.single-checkout .row-below>.row-main{grid-area:2/2/auto/-1}}@container(max-width:43.99rem){.dashboard-repository button.tucks{display:none}.workspace-row{justify-content:flex-start;gap:.1rem .75rem;padding-left:2.05rem}.workspace-row>.indicator-dot{order:-1}.workspace-row>.indicator-dot:not(#_){margin-inline:-1.05rem -.25rem}.workspace-row>.indicator-dot.is-working:not(#_){margin-inline:calc(-1.05rem - 1px) calc(-.25rem - 1px)}.workspace-row>.row-title{order:-1;flex:1 1 max(5rem,100% - 11.5rem);max-width:none}.workspace-row>.row-title a,.workspace-row>.row-title strong{display:inline-flex;align-items:center;line-height:1.3}.workspace-row .row-below,.workspace-row .row-main{display:contents}.workspace-row>.row-state{order:1}.workspace-row .row-place{order:1;flex:1 1 9rem}.workspace-row .row-path{flex-basis:5rem}.workspace-row .row-main>:not(.row-place){order:2;flex:1 0 100%}.workspace-row .row-main>.row-detail:last-child:has(a){margin-block:-.5rem}}`;
