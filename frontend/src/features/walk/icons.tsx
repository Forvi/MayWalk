/** Иконки движка дизайнера (iconPaths): JSX-обёртка с тем же атрибутами. */

const ICON_PATHS: Record<string, string> = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  dashboard: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m5 9v-2a5 5 0 0 0-3-4.6"/>',
  hash: '<path d="M5 9h15M4 15h15M11 3L7 21m10-18-4 18"/>',
  scan: '<path d="M4 9V5a1 1 0 0 1 1-1h4m6 0h4a1 1 0 0 1 1 1v4M4 15v4a1 1 0 0 0 1 1h4m6 0h4a1 1 0 0 0 1-1v-4M7 12h10"/>',
  chart: '<path d="M4 4v16h16M8 16v-3m4 3V9m4 7V6"/>',
  form: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 9h6m-6 4h6m-6 4h4"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zm6-3v15m6-12v15"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  print: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7zm10-3h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  search: '<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>',
  route: '<circle cx="5" cy="17" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 17h5a3 3 0 1 0 0-6H9a2.5 2.5 0 0 1 0-5h8"/>',
  upload: '<path d="M6 17a4 4 0 0 1-.7-7.9 6.5 6.5 0 0 1 12.4.5 3.8 3.8 0 1 1 .5 7.4H6zm6-7v10m-3-7 3-3 3 3"/>',
};

export function WalkIcon({ name }: { name: string }) {
  const path = ICON_PATHS[name];
  if (!path) return null;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={22}
      height={22}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}
