import katsu from "../../assets/pictures/katsu.webp";
import { Icon } from "../parts/Icon";

export function NotFound() {
  return (
    <main className="sheet lost" tabIndex={-1}>
      <figure className="polaroid">
        <img src={katsu} width={900} height={600} alt="The silhouette of a cat sitting on a wall at sunset" />
        <figcaption>Katsu hasn’t seen it either.</figcaption>
      </figure>
      <h1>Nothing here</h1>
      <p>This page doesn’t exist, or it moved when I rebuilt the site.</p>
      <ul className="buttons">
        <li>
          <a className="button main" href="/">
            <Icon name="home" />
            Back home
          </a>
        </li>
        <li>
          <a className="button" href="/projects">
            <Icon name="grid_view" />
            Projects
          </a>
        </li>
      </ul>
    </main>
  );
}
