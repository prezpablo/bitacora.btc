import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import type { ClientRequest, IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { readFileSync } from "node:fs";
import type { RequestOptions } from "node:https";
import { test } from "node:test";
import { fetchPublicImage, ipPublic, isPublicHttp, pinnedLookup, type PinnedRequest } from "./safe-fetch.ts";

test("scraper does not follow loopback or the VPS itself", () => {
  assert.equal(isPublicHttp("http://127.0.0.1:8080/admin"), false);
  assert.equal(isPublicHttp("http://169.254.169.254/latest/meta-data"), false);
  assert.equal(isPublicHttp("https://localhost/x"), false);
  assert.equal(isPublicHttp("https://45.158.116.49.nip.io/healthz"), false);
  assert.equal(isPublicHttp("https://bitacorabtc.org/"), false);
  assert.equal(isPublicHttp("https://x.com/consciencia"), true);
  assert.equal(isPublicHttp("https://2130706433/"), false);
  assert.equal(isPublicHttp("https://0177.0.0.1/"), false);
  assert.equal(isPublicHttp("https://127.1/"), false);
  assert.equal(isPublicHttp("javascript:alert(1)"), false);
  assert.equal(isPublicHttp("http://x.com/consciencia"), false);
  assert.equal(isPublicHttp("file:///etc/passwd"), false);
  assert.equal(isPublicHttp("gopher://127.0.0.1:70/"), false);
});

test("mapped, link-local and metadata addresses are not public targets", () => {
  for (const ip of ["1.1.1.1", "8.8.8.8", "172.15.255.255", "172.32.0.1", "100.128.0.1", "11.0.0.1", "2606:4700:4700::1111", "2001:4860:4860::8888"]) {
    assert.equal(ipPublic(ip), true, ip);
  }
  for (const ip of [
    "0.0.0.0",
    "10.0.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "192.168.1.1",
    "100.64.0.1",
    "224.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "fc00::1",
    "fd00:ec2::254",
    "fe80::1",
    "fe9a::1",
    "fec0::1",
    "ff02::1",
    "2001:db8::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:a9fe:a9fe",
    "::ffff:a00:1",
    "::ffff:101:101",
    "0:0:0:0:0:ffff:127.0.0.1",
    "::ffff:0:127.0.0.1",
    "2002:7f00:1::",
    "64:ff9b::7f00:1",
  ]) {
    assert.equal(ipPublic(ip), false, ip);
  }
  assert.equal(isPublicHttp("https://[::ffff:127.0.0.1]/"), false);
  assert.equal(isPublicHttp("https://[::ffff:169.254.169.254]/latest/meta-data"), false);
  assert.equal(isPublicHttp("https://[::ffff:10.0.0.1]/"), false);
  assert.equal(isPublicHttp("https://[fe9a::1]/"), false);
  assert.equal(isPublicHttp("https://[2606:4700:4700::1111]/logo.jpg"), true);
});

type Hop = { status: number; headers?: Record<string, string>; body?: Buffer };

function recordedRequest(decide: (options: RequestOptions) => Hop) {
  const calls: { hostname?: string; port?: unknown; servername?: string; path?: string; address: string; family: number }[] = [];
  const request: PinnedRequest = (options, callback) => {
    const req = new EventEmitter() as ClientRequest;
    req.destroy = (() => req) as ClientRequest["destroy"];
    req.end = (() => {
      const lookup = options.lookup as
        | ((
            hostname: string,
            opts: { all?: boolean },
            cb: (err: NodeJS.ErrnoException | null, address: string, family?: number) => void,
          ) => void)
        | undefined;
      if (!lookup) calls.push({ hostname: options.hostname, port: options.port, servername: options.servername, path: options.path, address: "", family: 0 });
      else {
        lookup(String(options.hostname), {}, (err, address, family) => {
          calls.push({
            hostname: options.hostname,
            port: options.port,
            servername: options.servername,
            path: options.path,
            address: err ? "" : address,
            family: family || 0,
          });
        });
      }
      const hop = decide(options);
      const stream = Readable.from(hop.body ? [hop.body] : []) as IncomingMessage;
      stream.statusCode = hop.status;
      stream.headers = hop.headers || {};
      callback(stream);
      return req;
    }) as ClientRequest["end"];
    return req;
  };
  return { request, calls };
}

test("rebinding connects to the checked address and drops a later private answer", async () => {
  let n = 0;
  const lookup = async () => {
    n += 1;
    return n === 1 ? [{ address: "1.1.1.1", family: 4 }] : [{ address: "127.0.0.1", family: 4 }];
  };
  const { request, calls } = recordedRequest(() => ({
    status: 302,
    headers: { location: "https://cdn.example/second.jpg" },
  }));
  const res = await fetchPublicImage("https://cdn.example/logo.jpg", { timeoutMs: 1000 }, { lookup, request });
  assert.equal(res, null);
  assert.equal(n, 2);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.address, "1.1.1.1");
  assert.equal(calls[0]?.family, 4);
  assert.equal(calls[0]?.port, 443);
  assert.equal(calls[0]?.servername, "cdn.example");
});

test("redirects to a private or mapped address are not fetched", async () => {
  const cases = [
    "https://169.254.169.254/latest/meta-data",
    "https://127.0.0.1/secret",
    "https://[::ffff:127.0.0.1]/secret",
    "https://[::ffff:169.254.169.254]/latest/meta-data",
    "https://[::1]/secret",
  ];
  for (const location of cases) {
    let lookups = 0;
    const lookup = async () => {
      lookups += 1;
      return [{ address: "1.1.1.1", family: 4 }];
    };
    const { request, calls } = recordedRequest(() => ({ status: 302, headers: { location } }));
    const res = await fetchPublicImage("https://cdn.example/logo.jpg", { timeoutMs: 1000 }, { lookup, request });
    assert.equal(res, null, location);
    assert.equal(calls.length, 1, location);
    assert.equal(lookups, 1, location);
  }

  const lookup = async (host: string) => {
    if (host === "cdn.example") return [{ address: "1.1.1.1", family: 4 }];
    return [{ address: "::ffff:a9fe:a9fe", family: 6 }];
  };
  const { request, calls } = recordedRequest(() => ({
    status: 302,
    headers: { location: "https://meta.example/latest/meta-data" },
  }));
  const res = await fetchPublicImage("https://cdn.example/logo.jpg", { timeoutMs: 1000 }, { lookup, request });
  assert.equal(res, null);
  assert.deepEqual(calls.map((c) => c.hostname), ["cdn.example"]);
});

test("only port 443 is connected, including after a redirect", async () => {
  let lookups = 0;
  const lookup = async () => {
    lookups += 1;
    return [{ address: "1.1.1.1", family: 4 }];
  };
  const direct = recordedRequest(() => ({ status: 200, body: Buffer.from("nope") }));
  const blocked = await fetchPublicImage("https://cdn.example:8443/a.png", { timeoutMs: 1000 }, { lookup, request: direct.request });
  assert.equal(blocked, null);
  assert.equal(direct.calls.length, 0);
  assert.equal(lookups, 0);

  const redirected = recordedRequest(() => ({
    status: 302,
    headers: { location: "https://cdn.example:8443/a.png" },
  }));
  const res = await fetchPublicImage("https://cdn.example/a.png", { timeoutMs: 1000 }, { lookup, request: redirected.request });
  assert.equal(res, null);
  assert.equal(redirected.calls.length, 1);
  assert.equal(redirected.calls[0]?.port, 443);
});

test("ipv6 and ipv4-mapped answers are pinned or refused before connect", async () => {
  for (const address of ["::ffff:7f00:1", "::ffff:a9fe:a9fe", "::ffff:a00:1", "::ffff:101:101", "::1", "fe80::1", "fe9a::1", "169.254.169.254", "10.1.2.3"]) {
    const { request, calls } = recordedRequest(() => ({ status: 200, body: Buffer.from("x") }));
    const res = await fetchPublicImage(
      "https://cdn.example/logo.jpg",
      { timeoutMs: 1000 },
      { lookup: async () => [{ address, family: address.includes(":") ? 6 : 4 }], request },
    );
    assert.equal(res, null, address);
    assert.equal(calls.length, 0, address);
  }

  const body = Buffer.from("ipv6-logo");
  const { request, calls } = recordedRequest(() => ({
    status: 200,
    headers: { "content-type": "image/jpeg" },
    body,
  }));
  const res = await fetchPublicImage(
    "https://cdn.example/logo.jpg",
    { timeoutMs: 1000 },
    { lookup: async () => [{ address: "2606:4700:4700::1111", family: 6 }], request },
  );
  assert.ok(res);
  assert.equal(Buffer.from(await res.arrayBuffer()).toString(), "ipv6-logo");
  assert.equal(calls[0]?.address, "2606:4700:4700::1111");
  assert.equal(calls[0]?.family, 6);
  assert.equal(calls[0]?.port, 443);
  assert.equal(calls[0]?.servername, "cdn.example");
});

test("a legitimate logo fetch uses the pinned address, port 443 and the image bytes", async () => {
  const body = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x11, 0x22]);
  const lookup = async (host: string) => {
    if (host === "cdn.example") return [{ address: "1.1.1.1", family: 4 }];
    if (host === "images.example") return [{ address: "8.8.8.8", family: 4 }];
    return [{ address: "127.0.0.1", family: 4 }];
  };
  const { request, calls } = recordedRequest((options) => {
    if (options.hostname === "cdn.example") {
      return { status: 302, headers: { location: "https://images.example/a.jpg?sig=1" } };
    }
    return { status: 200, headers: { "content-type": "image/jpeg" }, body };
  });
  const res = await fetchPublicImage(
    "https://cdn.example/logo.jpg",
    { timeoutMs: 1000, headers: { Accept: "image/*,*/*;q=0.8", "User-Agent": "Mozilla/5.0 Bitacora.btc" } },
    { lookup, request },
  );
  assert.ok(res);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "image/jpeg");
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), body);
  assert.deepEqual(
    calls.map((c) => ({ host: c.hostname, address: c.address, port: c.port, path: c.path, servername: c.servername })),
    [
      { host: "cdn.example", address: "1.1.1.1", port: 443, path: "/logo.jpg", servername: "cdn.example" },
      { host: "images.example", address: "8.8.8.8", port: 443, path: "/a.jpg?sig=1", servername: "images.example" },
    ],
  );
});

test("redirects stop after the initial request plus two hops", async () => {
  const seen: string[] = [];
  const lookup = async () => [{ address: "1.1.1.1", family: 4 }];
  const { request, calls } = recordedRequest((options) => {
    const host = String(options.hostname);
    seen.push(host);
    const next = host === "a.example" ? "b.example" : host === "b.example" ? "c.example" : "d.example";
    return { status: 302, headers: { location: `https://${next}/a.jpg` } };
  });
  const res = await fetchPublicImage("https://a.example/a.jpg", { timeoutMs: 1000 }, { lookup, request });
  assert.equal(res, null);
  assert.deepEqual(seen, ["a.example", "b.example", "c.example"]);
  assert.equal(calls.length, 3);
  assert.equal(calls.every((c) => c.address === "1.1.1.1" && c.port === 443), true);
});

test("dual-stack uses the public IPv4 first and falls back if that connect fails", async () => {
  let lookups = 0;
  const lookup = async () => {
    lookups += 1;
    return [
      { address: "2620:0:861:ed1a::2:b", family: 6 },
      { address: "208.80.154.240", family: 4 },
    ];
  };
  const body = Buffer.from("dual-stack-logo");
  const preferred = recordedRequest(() => ({ status: 200, headers: { "content-type": "image/jpeg" }, body }));
  const ok = await fetchPublicImage(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a.png",
    { timeoutMs: 1000 },
    { lookup, request: preferred.request },
  );
  assert.equal(lookups, 1);
  assert.deepEqual(Buffer.from(await ok!.arrayBuffer()), body);
  assert.deepEqual(preferred.calls.map((c) => c.address), ["208.80.154.240"]);
  assert.equal(preferred.calls[0]?.port, 443);

  lookups = 0;
  const fallback = recordedRequest((options) => {
    let pinned = "";
    const lookupFn = options.lookup as
      | ((host: string, opts: { all?: boolean }, cb: (err: NodeJS.ErrnoException | null, address: string) => void) => void)
      | undefined;
    lookupFn?.(String(options.hostname), {}, (_err, address) => {
      pinned = address;
    });
    if (!pinned.includes(":")) {
      const err = Object.assign(new Error("ENETUNREACH"), { code: "ENETUNREACH" });
      throw err;
    }
    return { status: 200, headers: { "content-type": "image/jpeg" }, body };
  });
  const res = await fetchPublicImage(
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a.png",
    { timeoutMs: 1000 },
    { lookup, request: fallback.request },
  );
  assert.equal(lookups, 1);
  assert.deepEqual(Buffer.from(await res!.arrayBuffer()), body);
  assert.deepEqual(
    fallback.calls.map((c) => c.address),
    ["208.80.154.240", "2620:0:861:ed1a::2:b"],
  );
  assert.equal(fallback.calls.every((c) => c.port === 443), true);
});

test("an IPv6-only host is fetched on that address", async () => {
  const body = Buffer.from("v6-only");
  const { request, calls } = recordedRequest(() => ({
    status: 200,
    headers: { "content-type": "image/jpeg" },
    body,
  }));
  const res = await fetchPublicImage(
    "https://cdn.example/logo.jpg",
    { timeoutMs: 1000 },
    { lookup: async () => [{ address: "2620:0:861:ed1a::2:b", family: 6 }], request },
  );
  assert.ok(res);
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), body);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.address, "2620:0:861:ed1a::2:b");
  assert.equal(calls[0]?.family, 6);
  assert.equal(calls[0]?.port, 443);
});

test("two redirects, the Wikimedia FilePath shape, still return the image", async () => {
  const body = Buffer.from("commons-jpeg");
  const lookup = async (host: string) => {
    if (host === "commons.wikimedia.org") return [{ address: "208.80.154.224", family: 4 }];
    if (host === "upload.wikimedia.org") return [{ address: "208.80.154.240", family: 4 }];
    return [{ address: "127.0.0.1", family: 4 }];
  };
  const { request, calls } = recordedRequest((options) => {
    if (options.hostname === "commons.wikimedia.org" && options.path === "/wiki/Special:FilePath/Logo.jpg") {
      return { status: 302, headers: { location: "/wiki/Special:Redirect/file/Logo.jpg" } };
    }
    if (options.hostname === "commons.wikimedia.org") {
      return { status: 301, headers: { location: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo.jpg" } };
    }
    return { status: 200, headers: { "content-type": "image/jpeg" }, body };
  });
  const res = await fetchPublicImage(
    "https://commons.wikimedia.org/wiki/Special:FilePath/Logo.jpg",
    { timeoutMs: 1000 },
    { lookup, request },
  );
  assert.equal(res?.status, 200);
  assert.deepEqual(Buffer.from(await res!.arrayBuffer()), body);
  assert.deepEqual(
    calls.map((c) => ({ host: c.hostname, address: c.address, port: c.port })),
    [
      { host: "commons.wikimedia.org", address: "208.80.154.224", port: 443 },
      { host: "commons.wikimedia.org", address: "208.80.154.224", port: 443 },
      { host: "upload.wikimedia.org", address: "208.80.154.240", port: 443 },
    ],
  );
});

test("a name that also points at a private address is not fetched", async () => {
  const { request, calls } = recordedRequest(() => ({ status: 200, body: Buffer.from("x") }));
  const res = await fetchPublicImage(
    "https://cdn.example/logo.jpg",
    { timeoutMs: 1000 },
    {
      lookup: async () => [
        { address: "1.1.1.1", family: 4 },
        { address: "10.0.0.1", family: 4 },
      ],
      request,
    },
  );
  assert.equal(res, null);
  assert.equal(calls.length, 0);
});

test("prepare rewrites a redirect and does not rewrite the first hop", async () => {
  const lookup = async (host: string) => {
    if (host === "cdn.example") return [{ address: "1.1.1.1", family: 4 }];
    if (host === "images.example") return [{ address: "8.8.8.8", family: 4 }];
    return [{ address: "127.0.0.1", family: 4 }];
  };
  const { request, calls } = recordedRequest((options) => {
    if (options.hostname === "cdn.example") {
      return { status: 302, headers: { location: "https://img.evbuc.com/https://images.example/a.jpg" } };
    }
    return { status: 200, headers: { "content-type": "image/jpeg" }, body: Buffer.from("ok") };
  });
  const prepare = (url: string) => {
    const u = new URL(url);
    if (u.hostname === "img.evbuc.com") {
      const inner = u.pathname.replace(/^\//, "");
      if (inner.startsWith("https://")) return inner;
    }
    return url;
  };
  const res = await fetchPublicImage("https://cdn.example/logo.jpg", { timeoutMs: 1000, prepare }, { lookup, request });
  assert.equal(res?.status, 200);
  assert.deepEqual(
    calls.map((c) => c.hostname),
    ["cdn.example", "images.example"],
  );
  assert.equal(calls[1]?.address, "8.8.8.8");
  assert.equal(calls[1]?.port, 443);
});

test("logo route pins every hop instead of calling fetch", () => {
  const route = readFileSync(new URL("../../server/routes/logo.get.ts", import.meta.url), "utf8");
  assert.match(route, /fetchPublicImage/);
  assert.match(route, /prepare: unwrap/);
  assert.match(route, /readAtMost/);
  assert.doesNotMatch(route, /\bfetch\s*\(/);
});

test("S-REBIND the socket lookup returns the address already checked", () => {
  const lookup = pinnedLookup("1.1.1.1", 4);
  lookup("rebind.test", {}, (err, address, family) => {
    assert.equal(err, null);
    assert.equal(address, "1.1.1.1");
    assert.equal(family, 4);
  });
  lookup("rebind.test", { all: true }, (err, rows) => {
    assert.equal(err, null);
    assert.deepEqual(rows, [{ address: "1.1.1.1", family: 4 }]);
  });
});
