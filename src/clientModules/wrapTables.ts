// Wraps markdown tables in a horizontal scroll container so wide tables
// do not cause page-level overflow on mobile.

function wrapTables(): void {
  document.querySelectorAll('.theme-doc-markdown table').forEach((table) => {
    const parent = table.parentElement;
    if (!parent || parent.classList.contains('vyx-table-scroll')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'vyx-table-scroll';
    parent.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });
}

export default {
  onRouteUpdate() {
    if (typeof window !== 'undefined') {
      window.setTimeout(wrapTables, 0);
    }
  },
  onRouteDidUpdate() {
    if (typeof window !== 'undefined') {
      window.setTimeout(wrapTables, 0);
    }
  },
};
