import { Icon } from "../parts/Icon";

export function NotFound() {
  return (
    <main className="sheet lost" tabIndex={-1}>
      <Icon name="pets" />
      <h1>Nothing here</h1>
      <p>This page doesn’t exist, or it moved when I rebuilt the site.</p>
      <p>
        <a className="button main" href="/">
          <Icon name="home" />
          Back home
        </a>
      </p>
    </main>
  );
}
