// Commit-message preview renderer — writes the per-commit detail card
// (author, sha, full message) into the preview body when a commit link in
// the git-log pane is activated. Extracted from `app.ts` so the preview/
// feature folder owns this body writer alongside the other preview
// renderers.

import { previewSettled } from "./busy";
import { appUrl } from "../shared/app-url";
import { escapeHtml } from "../shared/html";
import type { RepositorySnapshot } from "../shared/types";
import { clearPreviewType, setPreviewHeading } from "./header";
import { releasePreviewZoom } from "./media-zoom";
import { hideViewToggle } from "./view-mode";
import { commitAgesRendered, commitBylineHtml } from "../shell/commit-ages";
import { releaseMediaPreview } from "../media/preview";
import { setReloadNotice } from "./presented-render";
import { leaveShownDocument } from "./scroll-memory";

const previewBaseElementMaybe = document.querySelector<HTMLBaseElement>("#preview-base");
const previewElementMaybe = document.querySelector<HTMLElement>("#preview");

if (
  !previewBaseElementMaybe ||
  !previewElementMaybe
) {
  throw new Error("uatu UI failed to initialize (preview/commit-message)");
}

// Locally-scoped non-null aliases. TypeScript's narrowing from the
// throw-if-null guard above doesn't survive into function bodies (the
// hoisted function declarations sit outside the if-block's control-flow
// scope), so we re-alias to `T` here.
const previewBaseElement: HTMLBaseElement = previewBaseElementMaybe;
const previewElement: HTMLElement = previewElementMaybe;

export function renderCommitMessage(
  repository: RepositorySnapshot,
  commit: RepositorySnapshot["commitLog"][number],
) {
  leaveShownDocument();
  releaseMediaPreview();
  releasePreviewZoom();
  setReloadNotice("hidden");
  setPreviewHeading(commit.subject, `${repository.label} · ${commit.sha}`, commit.subject);
  clearPreviewType();
  hideViewToggle();
  previewBaseElement.href = new URL(appUrl("/"), window.location.origin).toString();
  previewSettled();
  previewElement.classList.remove("empty");
  previewElement.innerHTML = `
    <section class="commit-preview">
      <header>
        <p>${commitBylineHtml(commit)}</p>
        <code>${escapeHtml(commit.sha)}</code>
      </header>
      <pre>${escapeHtml(commit.message)}</pre>
    </section>
  `;
  commitAgesRendered();
}
