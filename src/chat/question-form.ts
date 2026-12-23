function customControls(panel: HTMLElement): { toggle: HTMLInputElement | null; input: HTMLInputElement | null; editor: HTMLElement | null } {
  return {
    toggle: panel.querySelector<HTMLInputElement>("[data-question-custom-toggle]"),
    input: panel.querySelector<HTMLInputElement>("[data-question-custom-input]"),
    editor: panel.querySelector<HTMLElement>("[data-question-custom-editor]"),
  };
}

function panelAnswers(panel: HTMLElement): string[] {
  const answers = [...panel.querySelectorAll<HTMLInputElement>("[data-question-provider-option]")]
    .filter(input => input.checked)
    .map(input => input.value);
  const { toggle, input } = customControls(panel);
  const custom = toggle?.checked ? input?.value.trim() : "";
  if (custom) answers.push(custom);
  return answers;
}

function syncCustomEditor(panel: HTMLElement, focus: boolean): void {
  const { toggle, input, editor } = customControls(panel);
  if (!toggle || !input || !editor) return;
  editor.hidden = !toggle.checked;
  toggle.setAttribute("aria-expanded", String(toggle.checked));
  // `preventScroll` because the reveal is not ours to leave to the platform:
  // on touch the coordinated scroll owner brings this field — and the row
  // holding Answer and Reject with it — to the bottom of the band above the
  // keyboard. WebKit's own focus scroll only lands it somewhere else first,
  // which the owner then has to correct in view of the reader.
  if (toggle.checked && focus) input.focus({ preventScroll: true });
}

export function syncQuestionControl(input: HTMLInputElement, focusCustom = false): void {
  const panel = input.closest<HTMLElement>("[data-question-panel]");
  const form = input.form ?? input.closest<HTMLFormElement>("form");
  if (!panel || !form) return;

  if (input.matches("[data-question-provider-option][type=radio]")) {
    const { toggle } = customControls(panel);
    if (toggle) toggle.checked = false;
  } else if (input.matches("[data-question-custom-toggle][type=radio]") && input.checked) {
    panel.querySelectorAll<HTMLInputElement>("[data-question-provider-option][type=radio]").forEach(option => { option.checked = false; });
  }
  syncCustomEditor(panel, focusCustom && input.matches("[data-question-custom-toggle]"));
  syncQuestionForm(form);
}

export function collectQuestionAnswers(form: HTMLFormElement): string[][] {
  return [...form.querySelectorAll<HTMLElement>("[data-question-panel]")].map(panelAnswers);
}

/**
 * Says at the options themselves that this question still owes an answer, and
 * returns the control to answer it with. The mark goes as soon as there is one.
 */
export function markQuestionMissing(form: HTMLFormElement, index: number): HTMLElement | null {
  const panel = form.querySelectorAll<HTMLElement>("[data-question-panel]")[index];
  if (!panel) return null;
  if (!panel.querySelector("[data-question-missing]")) {
    const note = form.ownerDocument.createElement("p");
    note.className = "chat-question-missing";
    note.setAttribute("data-question-missing", "");
    note.id = `${panel.id}-missing`;
    note.textContent = "This question needs an answer.";
    panel.querySelector("legend")?.after(note);
    panel.classList.add("is-missing");
    panel.setAttribute("aria-describedby", note.id);
  }
  const { toggle, input } = customControls(panel);
  return toggle?.checked && input ? input : panel.querySelector<HTMLElement>("input");
}

function clearQuestionMissing(panel: HTMLElement): void {
  const note = panel.querySelector("[data-question-missing]");
  if (!note) return;
  note.remove();
  panel.classList.remove("is-missing");
  panel.removeAttribute("aria-describedby");
}

export function syncQuestionForm(form: HTMLFormElement): void {
  const panels = [...form.querySelectorAll<HTMLElement>("[data-question-panel]")];
  if (panels.length === 0) return;
  const activeIndex = Math.max(0, panels.findIndex(panel => !panel.hidden));
  // A tab's tick states a real choice: an optional question left empty is
  // answerable as-is, but a tick for having made no selection would read as
  // if the form had been answered for you (GitHub #520 — every step of an
  // all-optional form wore a tick from the start).
  const selections = panels.map(panel => panelAnswers(panel).length > 0);
  panels.forEach((panel, index) => { if (selections[index]) clearQuestionMissing(panel); });
  form.querySelectorAll<HTMLButtonElement>("[data-question-tab]").forEach((tab, index) => {
    tab.setAttribute("aria-selected", String(index === activeIndex));
    tab.classList.toggle("is-active", index === activeIndex);
    tab.classList.toggle("is-answered", selections[index] === true);
  });
  const primary = form.querySelector<HTMLButtonElement>("[data-question-primary]");
  if (!primary) return;
  const last = activeIndex === panels.length - 1;
  primary.textContent = last ? "Answer" : "Next";
  // Unavailable until the step has its answer, and says why. It is marked, not
  // disabled: pressed anyway, by Enter or a tap, the submit path still points
  // at the options and says what is owed.
  const step = panels[activeIndex]!;
  const owed = !selections[activeIndex] && step.dataset.questionOptional !== "true";
  primary.setAttribute("aria-disabled", String(owed));
  const needs = form.querySelector<HTMLElement>("[data-question-needs]");
  if (!needs) return;
  const { toggle } = customControls(step);
  const reason = toggle?.checked ? "Type your answer" : step.querySelector("[data-question-provider-option]") ? toggle ? "Choose or type an answer" : "Choose an answer" : "Type an answer";
  if (needs.textContent !== reason) needs.textContent = reason;
  needs.toggleAttribute("data-met", !owed);
  if (owed) primary.setAttribute("aria-describedby", needs.id);
  else primary.removeAttribute("aria-describedby");
}

export function showQuestionPanel(form: HTMLFormElement, index: number): void {
  form.querySelectorAll<HTMLElement>("[data-question-panel]").forEach((panel, at) => { panel.hidden = at !== index; });
  syncQuestionForm(form);
}
