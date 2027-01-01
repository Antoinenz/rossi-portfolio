import { address, links } from "../content";
import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="sheet footer">
      <h2>
        Up for a chat over a <span className="together">flat white</span> or a <strong>pain au chocolat</strong>?
      </h2>
      <ul className="footer-links">
        <li>
          <a href={links.email}>
            <Icon name="mail" />
            {address}
          </a>
        </li>
        <li>
          <a href={links.cv}>
            <Icon name="description" />
            My CV (PDF)
          </a>
        </li>
        <li>
          <a href={links.linkedin}>
            <Icon name="linkedin" />
            LinkedIn
          </a>
        </li>
        <li>
          <a href={links.github}>
            <Icon name="github" />
            GitHub
          </a>
        </li>
        <li>
          <a href={links.instagram}>
            <Icon name="instagram" />
            Instagram
          </a>
        </li>
      </ul>
      <p className="legal">
        © 2027 Antoine Rossi. Photos by me.
        <br />
        The look comes from <a href="https://vincelinise.com">vincelinise.com</a>, built again from scratch.
      </p>
      <p className="wordmark" aria-hidden="true">
        Antoine Rossi
      </p>
    </footer>
  );
}
