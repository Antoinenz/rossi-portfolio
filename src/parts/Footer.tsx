import { address, links } from "../content";
import { Icon } from "./Icon";
import { Out } from "./Out";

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
          <Out href={links.cv}>
            <Icon name="description" />
            My CV (PDF)
          </Out>
        </li>
        <li>
          <Out href={links.linkedin}>
            <Icon name="linkedin" />
            LinkedIn
          </Out>
        </li>
        <li>
          <Out href={links.github}>
            <Icon name="github" />
            GitHub
          </Out>
        </li>
        <li>
          <Out href={links.instagram}>
            <Icon name="instagram" />
            Instagram
          </Out>
        </li>
      </ul>
      <p className="legal">
        © 2027 Antoine Rossi. Photos by me.
        <br />
        The look comes from <Out href="https://vincelinise.com">vincelinise.com</Out>, built again from scratch.
      </p>
      <p className="wordmark" aria-hidden="true">
        Antoine Rossi
      </p>
    </footer>
  );
}
