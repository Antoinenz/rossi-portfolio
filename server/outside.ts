// Everything this server asks of other servers. Agents decide the addresses, so each one is looked up first,
// has to be on the public internet, and is then used as it was checked. Redirects go through the same.
import { lookup } from "node:dns/promises";
import type { IncomingMessage } from "node:http";
import { request } from "node:https";
import { BlockList, isIP } from "node:net";
import { Refused } from "./check.ts";

const closed = new BlockList();
for (const range of [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.0.0.0/24",
  "192.0.2.0/24",
  "192.88.99.0/24",
  "192.168.0.0/16",
  "198.18.0.0/15",
  "198.51.100.0/24",
  "203.0.113.0/24",
  "224.0.0.0/3",
]) {
  const [start, bits] = range.split("/") as [string, string];
  closed.addSubnet(start, Number(bits), "ipv4");
}

/** IPv4 only. Machines at home can have public IPv6 addresses, and those look like any other. */
export const isPublic = (ip: string) => isIP(ip) === 4 && !closed.check(ip, "ipv4");

const findAddresses = async (host: string) =>
  (await lookup(host, { all: true, family: 4 }).catch(() => [])).map(({ address }) => address);

export type Ways = { find?: (host: string) => Promise<string[]>; ask?: typeof request };

export type Outside = ReturnType<typeof openOutside>;

/** `ways` is for tests: how names are looked up and how requests are made. The checks can't be changed. */
export function openOutside({ find = findAddresses, ask = request }: Ways = {}) {
  async function get(from: string, signal: AbortSignal): Promise<{ answer: IncomingMessage; url: URL }> {
    let url = new URL(from);
    for (let hop = 0; hop <= 5; hop++) {
      if (url.protocol !== "https:") throw new Refused(`${url.href} isn't https`);
      if (url.port) throw new Refused(`${url.host} uses a port of its own, only normal https addresses work`);
      const host = url.hostname;
      const addresses = isIP(host.replace(/^\[|\]$/g, "")) ? [host] : await find(host);
      if (!addresses.length) throw new Refused(`there is no server called ${host}`);
      if (!addresses.every(isPublic)) throw new Refused(`${host} is on a private network, only public addresses work`);

      const address = addresses[0]!;
      const answer = await new Promise<IncomingMessage>((done, failed) => {
        ask(
          url,
          {
            agent: false,
            signal,
            headers: { accept: "*/*", "accept-encoding": "identity", "user-agent": "Mozilla/5.0 (compatible; link-check)" },
            lookup: (_host, options, found) =>
              options.all ? found(null, [{ address, family: 4 }]) : found(null, address, 4),
          },
          done,
        )
          .on("error", failed)
          .end();
      });
      const next = [301, 302, 303, 307, 308].includes(answer.statusCode!) && answer.headers.location;
      if (!next) return { answer, url };
      answer.destroy();
      if (!URL.canParse(next, url)) throw new Refused(`${url.href} sends on to something that isn't an address`);
      url = new URL(next, url);
    }
    throw new Refused(`${from} keeps sending on to other addresses`);
  }

  return {
    /** The whole file behind an address. */
    async file(from: string, most: number, seconds = 20): Promise<Buffer> {
      const signal = AbortSignal.timeout(seconds * 1000);
      const tooBig = () => new Refused(`${from} is bigger than ${Math.round(most / 2 ** 20)} MB, make it smaller first`);
      try {
        const { answer } = await get(from, signal);
        if (answer.statusCode !== 200) {
          answer.destroy();
          throw new Refused(`${from} answered ${answer.statusCode}. It has to open without signing in, so a private repo doesn't work`);
        }
        if (Number(answer.headers["content-length"]) > most) {
          answer.destroy();
          throw tooBig();
        }
        const parts: Buffer[] = [];
        let size = 0;
        for await (const part of answer) {
          size += part.length;
          if (size > most) throw tooBig();
          parts.push(part);
        }
        return Buffer.concat(parts);
      } catch (error) {
        if (error instanceof Refused) throw error;
        if (signal.aborted) throw new Refused(`${from} took longer than ${seconds} seconds`);
        throw new Refused(`${from} couldn't be reached (${(error as NodeJS.ErrnoException).code ?? (error as Error).message})`);
      }
    },

    /** One warning for each link that a visitor wouldn't get to see. */
    async check(links: string[], seconds = 8): Promise<string[]> {
      const look = async (link: string) => {
        const signal = AbortSignal.timeout(seconds * 1000);
        try {
          const { answer, url } = await get(link, signal);
          answer.destroy();
          const status = answer.statusCode!;
          const signIn = /\b(log-?in|sign-?in|sso|auth)\b/i;
          if (status === 200 && signIn.test(url.pathname) && !signIn.test(new URL(link).pathname))
            return `${link} asks visitors to sign in. Link to something public, or take it out.`;
          if (status === 200) return [];
          if (status === 404 && new URL(link).hostname === "github.com")
            return `${link} answers 404 to visitors. The repo is private or the address is wrong. Take the link out until it's public.`;
          return `${link} answers ${status} to visitors instead of 200. Check it in a browser where nobody is signed in.`;
        } catch (error) {
          const why = error instanceof Refused ? error.message : signal.aborted ? `no answer in ${seconds} seconds` : "no connection";
          return `${link} couldn't be opened: ${why}.`;
        }
      };
      return (await Promise.all(links.map(look))).flat();
    },
  };
}
