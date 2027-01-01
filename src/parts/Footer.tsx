import { address, links } from "../content";
import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="sheet footer">
      <h2>
        up for a chat over a flat white or a <strong>pain au chocolat</strong>?
      </h2>
      <ul className="footer-links">
        <li>
          <a href={links.email}>
            <Icon name="mail" />
            {address}
          </a>
        </li>
        <li>
          <a href={links.askForCv}>
            <Icon name="description" />
            ask for my cv
          </a>
        </li>
        <li>
          <a href={links.linkedin}>
            <Icon name="linkedin" />
            linkedin
          </a>
        </li>
        <li>
          <a href={links.github}>
            <Icon name="github" />
            github
          </a>
        </li>
        <li>
          <a href={links.instagram}>
            <Icon name="instagram" />
            instagram
          </a>
        </li>
      </ul>
      <p className="legal">
        © 2027 Antoine Rossi. photos by me.
        <br />
        the look comes from <a href="https://vincelinise.com">vincelinise.com</a>, built again from scratch.
      </p>
      <p className="wordmark" aria-hidden="true">
        antoine rossi
      </p>
    </footer>
  );
}
