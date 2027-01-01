import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import logo from "../../assets/brand/podesentar.svg";
import { links } from "../content";
import { Icon } from "./Icon";
import { Out } from "./Out";

const files = import.meta.glob<string>("../../assets/phones/*.webp", { import: "default", eager: true });
const sources = Object.keys(files)
  .sort()
  .map((path) => files[path]!);
const last = sources.length - 1;

/** The film lasts this long. It plays once by itself, then rests on the moon beside the tower. */
const seconds = 3.2;

/** One film on three phones. Drag on any of them and the others follow. */
export function Podesentar() {
  const stage = useRef<HTMLDivElement>(null);
  const screens = useRef<(HTMLCanvasElement | null)[]>([]);
  const frames = useRef<HTMLImageElement[]>([]);
  const time = useRef(0);
  const running = useRef(0);
  const held = useRef<{ x: number; from: number; width: number } | null>(null);
  const [playing, setPlaying] = useState(false);

  const draw = useCallback(() => {
    // Between two pictures it shows a bit of both, otherwise six a second looks choppy.
    const at = time.current * last;
    const mix = at % 1;
    const layers = [
      [frames.current[Math.floor(at)], 1],
      [frames.current[Math.ceil(at)], mix],
    ] as const;
    for (const screen of screens.current) {
      const canvas = screen?.getContext("2d");
      if (!screen || !canvas) continue;
      for (const [frame, strength] of layers) {
        if (!strength || !frame?.complete || !frame.naturalWidth) continue;
        canvas.globalAlpha = strength;
        canvas.drawImage(frame, 0, 0, screen.width, screen.height);
      }
    }
  }, []);

  /** Rests on a real picture, not on a mix of two. */
  const settle = useCallback(() => {
    time.current = Math.round(time.current * last) / last;
    draw();
  }, [draw]);

  const stop = useCallback(() => {
    cancelAnimationFrame(running.current);
    setPlaying(false);
    settle();
  }, [settle]);

  const play = useCallback(() => {
    cancelAnimationFrame(running.current);
    if (time.current >= 1) time.current = 0;
    setPlaying(true);
    let before = performance.now();
    const tick = (now: number) => {
      time.current = Math.min(1, time.current + (now - before) / (seconds * 1000));
      before = now;
      draw();
      if (time.current < 1) running.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    running.current = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    const load = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        load.disconnect();
        frames.current = sources.map((src, i) => {
          const image = new Image();
          if (i === 0) image.onload = draw;
          image.src = src;
          return image;
        });
      },
      { rootMargin: "800px" },
    );
    const start = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        start.disconnect();
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();
      },
      { threshold: 0.6 },
    );
    load.observe(stage.current!);
    start.observe(stage.current!);
    return () => {
      load.disconnect();
      start.disconnect();
      cancelAnimationFrame(running.current);
    };
  }, [draw, play]);

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current = { x: event.clientX, from: time.current, width: event.currentTarget.clientWidth };
  };
  const drag = (event: PointerEvent) => {
    if (!held.current) return;
    const { x, from, width } = held.current;
    time.current = Math.min(1, Math.max(0, from + (event.clientX - x) / width));
    draw();
  };
  const drop = () => {
    held.current = null;
    settle();
  };

  return (
    <section className="podesentar" aria-labelledby="podesentar-title">
      <div className="podesentar-demo">
        <div
          className="phones"
          ref={stage}
          role="img"
          aria-label="Three phones playing the same film of the moon rising, in sync"
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={drop}
          onPointerCancel={drop}
        >
          {[0, 1, 2].map((i) => (
            <div className="phone" key={i}>
              <canvas
                width={400}
                height={500}
                style={{ background: `url(${sources[0]}) center / cover` }}
                ref={(element) => {
                  screens.current[i] = element;
                }}
              />
            </div>
          ))}
        </div>
        <p className="phones-below">
          <button type="button" className="button" onClick={playing ? stop : play}>
            <Icon name={playing ? "pause" : "replay"} />
            {playing ? "Pause" : "Play it again"}
          </button>
          <span>Or drag across any phone</span>
        </p>
      </div>
      <div className="podesentar-words">
        <p className="brand">
          <img src={logo} width={32} height={32} alt="" loading="lazy" />
          Podesentar
        </p>
        <h2 id="podesentar-title">“It was a joke.”</h2>
        <p className="aside">…then I overengineered it</p>
        <p>
          Podesentar plays the same video on everyone’s phone, in sync. Put a few phones side by side and it’s
          a very small, very silly cinema.
        </p>
        <Out className="button orange" href={links.podesentar}>
          <Icon name="open_in_new" />
          Open podesentar.com
        </Out>
      </div>
    </section>
  );
}
