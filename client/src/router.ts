type View = (root: HTMLElement, ...params: string[]) => void | Promise<void>;

const routes: [RegExp, View][] = [];
let notFound: View = () => {};
let before: (() => void) | undefined;

export function route(pattern: string, view: View) {
  // "/v/:slug" becomes ^/v/([^/]+)$
  const regex = new RegExp(`^${pattern.replace(/:\w+/g, "([^/]+)")}$`);
  routes.push([regex, view]);
}

export function fallback(view: View) {
  notFound = view;
}

/** Runs before every page change (for example to leave a game view). */
export function beforeEach(fn: () => void) {
  before = fn;
}

export function currentPath(): string {
  return location.hash.replace(/^#/, "").split("?")[0] || "/";
}

export function query(): URLSearchParams {
  return new URLSearchParams(location.hash.split("?")[1] ?? "");
}

export function navigate(hash: string) {
  if (location.hash === hash) void render();
  else location.hash = hash;
}

export async function render() {
  const root = document.getElementById("app")!;
  before?.();
  const path = currentPath();
  for (const [regex, view] of routes) {
    const match = regex.exec(path);
    if (match) {
      await view(root, ...match.slice(1).map(decodeURIComponent));
      return;
    }
  }
  await notFound(root);
}

window.addEventListener("hashchange", () => void render());
