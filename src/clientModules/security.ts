// Client-side security hardening for the static docs site.
// Note: these measures are deterrence only. Anything shipped to the browser
// is public and can still be inspected by a determined user.

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], .cm-editor, .DocSearch-Input',
    ),
  );
}

function hardenLinks(): void {
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (link instanceof HTMLAnchorElement) {
      link.rel = 'noopener noreferrer';
    }
  });
}

function setupShortcutBlocking(): void {
  if (typeof window === 'undefined') return;
  const blocked = (event: KeyboardEvent): boolean => {
    const key = event.key.toLowerCase();
    const ctrl = event.ctrlKey || event.metaKey;

    // F12: open devtools
    if (event.key === 'F12') return true;
    // Ctrl/Cmd + Shift + I/J/C/K: devtools / console / inspect / network
    if (ctrl && event.shiftKey && ['i', 'j', 'c', 'k'].includes(key)) return true;
    // Ctrl/Cmd + U: view source
    if (ctrl && !event.shiftKey && key === 'u') return true;
    // Ctrl/Cmd + S: save page
    if (ctrl && !event.shiftKey && key === 's') return true;
    // macOS Cmd + Option + I/J/C/U
    if (event.metaKey && event.altKey && ['i', 'j', 'c', 'u'].includes(key)) return true;
    return false;
  };

  window.addEventListener(
    'keydown',
    (event) => {
      if (blocked(event)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );

  // Disable right-click outside editable fields (keeps Playground usable).
  window.addEventListener(
    'contextmenu',
    (event) => {
      if (!isEditableTarget(event.target)) {
        event.preventDefault();
      }
    },
    true,
  );

  // Prevent dragging images/links out of the page.
  window.addEventListener(
    'dragstart',
    (event) => {
      if (event.target instanceof Element && event.target.closest('img, a')) {
        event.preventDefault();
      }
    },
    true,
  );

  // Hide the page if it is embedded somewhere else (basic clickjacking guard).
  if (window.top && window.top !== window.self) {
    try {
      window.top.location.href = window.location.href;
    } catch {
      document.documentElement.style.visibility = 'hidden';
    }
  }
}

function runHardening(): void {
  hardenLinks();
}

export default {
  onRouteUpdate() {
    if (typeof window !== 'undefined') {
      window.setTimeout(runHardening, 0);
    }
  },
  onRouteDidUpdate() {
    if (typeof window !== 'undefined') {
      window.setTimeout(runHardening, 0);
    }
  },
};

if (typeof window !== 'undefined') {
  setupShortcutBlocking();
}
