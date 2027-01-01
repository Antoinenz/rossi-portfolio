import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./notes.css";

/**
 * Review notes for the mock-up. Only built with `--mode mockup`, and it needs
 * server/mockup.mjs to keep the notes.
 */
type Note = {
  id: string;
  at: string;
  text: string;
  where: string;
  about: string;
  x: number;
  y: number;
  sky: string;
  screen: string;
  /** Notes from before this was kept don't have it. */
  page?: string;
  /** Set by hand in notes.json once it's dealt with. */
  done?: boolean;
};

type Spot = { where: string; about: string; x: number; y: number; left: number; top: number };

const isOurs = (element: Element) => element.closest("[data-notes]") !== null;

/** A selector short enough to read and exact enough to find the thing again. */
function selectorFor(element: Element): string {
  const parts: string[] = [];
  let at: Element | null = element;
  while (at && at !== document.body) {
    if (at.id && at.id !== "root") {
      parts.unshift(`#${CSS.escape(at.id)}`);
      break;
    }
    const tag = at.tagName.toLowerCase();
    const same = [...(at.parentElement?.children ?? [])].filter((other) => other.tagName === at?.tagName);
    parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(at) + 1})` : tag);
    at = at.parentElement;
  }
  return parts.join(" > ");
}

const describe = (element: Element) => {
  const text = element.getAttribute("aria-label") ?? element.getAttribute("alt") ?? element.textContent ?? "";
  return text.trim().replace(/\s+/g, " ").slice(0, 70) || element.tagName.toLowerCase();
};

const find = (where: string) => {
  try {
    return where ? document.querySelector(where) : null;
  } catch {
    return null;
  }
};

/** The path, also after moving to another page without loading it anew. */
function usePage() {
  const [page, setPage] = useState(location.pathname);
  useEffect(() => {
    const watcher = new MutationObserver(() => setPage(location.pathname));
    watcher.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watcher.disconnect();
  }, []);
  return page;
}

function usePins(notes: Note[], page: string) {
  const [pins, setPins] = useState<{ id: string; left: number; top: number }[]>([]);
  useEffect(() => {
    const place = () =>
      setPins(
        notes.flatMap((note) => {
          if (note.done || (note.page && note.page !== page)) return [];
          const rect = find(note.where)?.getBoundingClientRect();
          if (!rect?.width) return [];
          return [
            { id: note.id, left: rect.left + scrollX + rect.width * note.x, top: rect.top + scrollY + rect.height * note.y },
          ];
        }),
      );
    place();
    const watcher = new ResizeObserver(place);
    watcher.observe(document.body);
    return () => watcher.disconnect();
  }, [notes, page]);
  return pins;
}

function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [picking, setPicking] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [listed, setListed] = useState(false);
  const [problem, setProblem] = useState("");
  const [hover, setHover] = useState<DOMRect | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const page = usePage();
  const pins = usePins(notes, page);
  const open = notes.filter((note) => !note.done).length;

  const load = useCallback(async () => {
    try {
      const answer = await fetch("/api/notes");
      if (!answer.ok) throw new Error();
      setNotes(await answer.json());
      setProblem("");
    } catch {
      setProblem("the notes didn’t load. reload the page to try again.");
    }
  }, []);
  useEffect(() => void load(), [load]);
  useEffect(() => field.current?.focus(), [spot]);

  useEffect(() => {
    if (!picking) return;
    const over = (event: PointerEvent) => {
      const target = event.target as Element;
      setHover(isOurs(target) ? null : target.getBoundingClientRect());
    };
    const pick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isOurs(target)) return;
      event.preventDefault();
      event.stopPropagation();
      const rect = target.getBoundingClientRect();
      setSpot({
        where: selectorFor(target),
        about: describe(target),
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
        left: event.clientX,
        top: event.clientY,
      });
      setPicking(false);
      setHover(null);
    };
    const hold = (event: PointerEvent) => {
      if (!isOurs(event.target as Element)) event.stopPropagation();
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && (setPicking(false), setHover(null));
    document.documentElement.dataset.picking = "";
    addEventListener("pointermove", over, true);
    addEventListener("pointerdown", hold, true);
    addEventListener("click", pick, true);
    addEventListener("keydown", escape);
    return () => {
      delete document.documentElement.dataset.picking;
      removeEventListener("pointermove", over, true);
      removeEventListener("pointerdown", hold, true);
      removeEventListener("click", pick, true);
      removeEventListener("keydown", escape);
    };
  }, [picking]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = field.current?.value.trim();
    if (!text || !spot) {
      setProblem("write something first.");
      return;
    }
    try {
      const answer = await fetch("/api/notes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          text,
          where: spot.where,
          about: spot.about,
          x: spot.x,
          y: spot.y,
          sky: document.documentElement.dataset.sky,
          screen: `${innerWidth}x${innerHeight}`,
          page: location.pathname,
        }),
      });
      if (!answer.ok) throw new Error();
      const note = (await answer.json()) as Note;
      setNotes((now) => [...now, note]);
      setSpot(null);
      setProblem("");
    } catch {
      setProblem("that didn’t save. your note is still here, try again.");
    }
  };

  const remove = async (id: string) => {
    try {
      const answer = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (!answer.ok) throw new Error();
      setNotes((now) => now.filter((note) => note.id !== id));
    } catch {
      setProblem("couldn’t delete that one, try again.");
    }
  };

  const wholePage = () =>
    setSpot({ where: "", about: "the whole page", x: 0.5, y: 0.5, left: innerWidth / 2, top: innerHeight / 3 });

  return (
    <div data-notes className="notes">
      {hover && (
        <div
          className="notes-outline"
          style={{ left: hover.left, top: hover.top, width: hover.width, height: hover.height }}
        />
      )}

      {pins.map((pin) => (
        <button
          key={pin.id}
          type="button"
          className="notes-pin"
          style={{ left: pin.left, top: pin.top }}
          aria-label={`note ${notes.findIndex((note) => note.id === pin.id) + 1}`}
          onClick={() => setListed(true)}
        >
          {notes.findIndex((note) => note.id === pin.id) + 1}
        </button>
      ))}

      {spot && (
        <form
          className="notes-form"
          onSubmit={save}
          onKeyDown={(event) => event.key === "Escape" && setSpot(null)}
          style={{
            left: Math.max(12, Math.min(spot.left, innerWidth - 332)),
            top: Math.max(12, Math.min(spot.top + 12, innerHeight - 300)),
          }}
        >
          <label htmlFor="note-text">note on “{spot.about}”</label>
          <textarea id="note-text" ref={field} rows={4} />
          {problem && <p role="alert">{problem}</p>}
          <div>
            <button type="submit">save note</button>
            <button type="button" className="plain" onClick={() => setSpot(null)}>
              cancel
            </button>
          </div>
        </form>
      )}

      {listed && (
        <div className="notes-list" role="dialog" aria-label="your notes">
          {notes.length === 0 && <p>{problem || "no notes yet. press “leave a note”, then click the thing it’s about."}</p>}
          <ol>
            {notes.map((note) => (
              <li key={note.id}>
                <p>{note.done && <b>done: </b>}{note.text}</p>
                <p className="notes-about">
                  on “{note.about}”{note.sky && `, ${note.sky}`}, {note.screen}
                  {note.page && `, ${note.page}`}
                </p>
                {(!note.page || note.page === page) && find(note.where) && (
                  <button
                    type="button"
                    className="plain"
                    onClick={() => find(note.where)?.scrollIntoView({ block: "center" })}
                  >
                    show me
                  </button>
                )}
                <button type="button" className="plain" onClick={() => remove(note.id)}>
                  delete
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="plain" onClick={() => (setListed(false), wholePage())}>
            note on the whole page
          </button>
        </div>
      )}

      <div className="notes-bar">
        <button type="button" aria-pressed={picking} onClick={() => (setPicking(!picking), setSpot(null), setHover(null))}>
          {picking ? "click anything (esc to stop)" : "leave a note"}
        </button>
        <button type="button" className="plain" aria-expanded={listed} onClick={() => setListed(!listed)}>
          {open === 1 ? "1 open note" : `${open} open notes`}
        </button>
      </div>
    </div>
  );
}

export function startNotes() {
  const host = document.createElement("div");
  document.body.append(host);
  createRoot(host).render(<Notes />);
}
