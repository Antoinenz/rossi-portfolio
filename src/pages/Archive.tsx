import { homepages, type Old, small } from "../archive";
import { Icon } from "../parts/Icon";
import { Rise } from "../parts/Rise";

const soon = { once: true, amount: 0 };

function Small({ old }: { old: Old }) {
  return (
    <a className="old-row" href={old.path}>
      <img src={old.picture} width={660} height={413} alt="" loading="lazy" />
      <span>
        <span className="old-top">
          <strong>{old.name}</strong>
          <span>{old.date}</span>
        </span>
        <span>{old.text}</span>
      </span>
    </a>
  );
}

export function Archive() {
  return (
    <main className="sheet archive" tabIndex={-1}>
      <header className="projects-top">
        <h1>
          <Icon name="archive" />
          Archive
        </h1>
        <p>Older versions of this site, and small pages I made while learning. They still open.</p>
      </header>
      <section aria-labelledby="homepages">
        <h2 id="homepages">Homepages</h2>
        <ul className="homepages">
          {homepages.map((old, i) => (
            <Rise key={old.path} order={i % 2} viewport={soon}>
              <a className="homepage" href={old.path}>
                <img src={old.picture} width={1120} height={700} alt="" loading={i < 2 ? undefined : "lazy"} />
                <span>
                  <strong>{old.name}</strong>
                  <span>{old.text}</span>
                </span>
              </a>
            </Rise>
          ))}
        </ul>
      </section>
      <section aria-labelledby="small">
        <h2 id="small">Small pages</h2>
        <ul className="old-rows">
          {small.map((old) => (
            <Rise key={old.path} viewport={soon}>
              <Small old={old} />
            </Rise>
          ))}
        </ul>
      </section>
    </main>
  );
}
