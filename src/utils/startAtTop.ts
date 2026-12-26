const watched = new WeakSet<HTMLElement>();

// Use as the ref of a .modal-box. Opening a dialog focuses its first button, which scrolls
// short phone modals to wherever that button is, so focus the box itself and start at the top.
export function startAtTop(box: HTMLDivElement | null) {
  const dialog = box?.closest('dialog');
  if (!box || !dialog || watched.has(box)) return;
  watched.add(box);

  // React's autoFocus only focuses on mount, so set the attribute showModal() looks for
  box.setAttribute('autofocus', '');
  // the box keeps its scroll position between openings
  new MutationObserver(() => dialog.open && box.scrollTo(0, 0)).observe(dialog, { attributeFilter: ['open'] });
}
