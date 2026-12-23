#!/usr/bin/env python3
"""Prepare the homepage's fast-loading files. Run after changing the homepage's
header, top section, styles, icons or work photos.

  python3 tools/build-home.py --packages node_modules   rebuild everything
  python3 tools/build-home.py --check                   fail if anything is stale (changes nothing)

The source files stay the source of truth. This writes the generated parts of index.html,
assets/home.css, assets/fonts/v1/, the sized photos and tools/build-home.json.

Rebuilding needs Python with fonttools 4.67.0, brotli 1.x, tinycss2 1.5.1, Pillow 13.0.0 and
Playwright Chromium, plus npm packages @fortawesome/fontawesome-free@6.4.0 and
@fontsource/poppins@5.3.1. --check needs only Python.
"""
import argparse, contextlib, functools, hashlib, http.server, json, os, re, sys, threading
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = ["style.css", "assets/site-photography.css", "assets/home-motion.css",
       "assets/checkup77/guide.css", "assets/polish.css", "assets/winter-special.css"]
SCRIPTS = ["script.js", "cleaning-calculator.js", "assets/checkup77/script.js", "assets/home-motion.js",
           "services/gutter-installation.js"]
FONTS = "assets/fonts/v1"
WEIGHTS = [400, 500, 600, 700]
RECORD = "tools/build-home.json"
HEAD = ("<!-- build-home: head -->", "<!-- /build-home: head -->")
BODY = ("<!-- build-home: styles -->", "<!-- /build-home: styles -->")
SLOT = "(max-width: 539px) calc(100vw - 42px), (max-width: 767px) 498px, (max-width: 991px) %s, (max-width: 1199px) %s, %s"
FIELD = SLOT % ("678px", "352px", "428px")
CARD = SLOT % ("323px", "285px", "365px")
W = "/assets/work/"
PHOTOS = {W + "site-photography/home-ladder-stabilizer.webp": FIELD,
          W + "service-cards/gutter-cleaning-bucket-ladder.webp": CARD,
          W + "service-cards/gutter-guards-finished.webp": CARD,
          W + "service-cards/seamless-gutter-installation.webp": CARD,
          W + "service-cards/drainage-cleanout-access.webp": CARD,
          W + "site-photography/team-ladder-gutter-work.webp": CARD,
          W + "service-cards/dryer-vent-lint-removal.webp": CARD}
WIDTHS = [480, 800, 1100]
SCREENS = [(320, 568), (360, 800), (412, 915), (412, 1140), (600, 900), (700, 900), (750, 820), (768, 1024),
           (884, 1000), (992, 800), (1100, 800), (1280, 720), (1440, 900), (1521, 900), (1920, 1080)]


def path(p): return os.path.join(ROOT, p.lstrip("/"))
def read(p): return open(path(p), encoding="utf-8", newline="").read()
def sha(data): return hashlib.sha256(data if isinstance(data, bytes) else data.encode()).hexdigest()
def file_sha(p): return sha(open(path(p), "rb").read())
def between(s, marks): return s[s.index(marks[0]):s.index(marks[1]) + len(marks[1])]


def put(p, data):
    os.makedirs(os.path.dirname(path(p)), exist_ok=True)
    with open(path(p), "wb") as f: f.write(data if isinstance(data, bytes) else data.encode())


def pages():
    for base in ("", "services", "resources"):
        for name in sorted(os.listdir(path(base) if base else ROOT)):
            if name.endswith(".html"): yield os.path.join(base, name)


def icon_names():
    text = "".join(read(p) for p in [*pages(), *SCRIPTS] if os.path.exists(path(p)))
    for marks in (HEAD, BODY):
        if marks[0] in text: text = text.replace(between(text, marks), "")
    return sorted(set(re.findall(r"\bfa-([a-z0-9]+(?:-[a-z0-9]+)*)", text)))


def css_codes():
    files = CSS + [os.path.join("services", f) for f in sorted(os.listdir(path("services"))) if f.endswith(".css")]
    return sorted({int(c, 16) for f in files for c in re.findall(r"\\(f[0-9a-f]{3})\b", read(f))})


def top_html(html):
    """Header and top section: the markup the built-in styles were chosen from."""
    return html[html.index("</head>"):html.index("</section>", html.index('<section id="hero"'))]


def inputs():
    html = read("index.html")
    return {"css": {f: file_sha(f) for f in CSS}, "top": sha(re.sub(r"\s+", " ", top_html(html))),
            "icons": sha(json.dumps([icon_names(), css_codes()])), "photos": {p: file_sha(p) for p in PHOTOS}}


def embedded_styles(bundle):
    # Stream the bundle after the hero. A second request could stall the
    # parser here, leaving the menu inert and the rest of the page missing.
    if re.search(r"</style", bundle, re.I):
        sys.exit("unsafe closing style tag in home.css")
    return f"{BODY[0]}\n<style>{bundle}</style>\n{BODY[1]}"


class PhotoTags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.photos = {}

    def handle_starttag(self, tag, attrs):
        if tag == "img":
            image = dict(attrs)
            self.photos.setdefault(image.get("src"), []).append(image)


def photo_errors(html, outputs):
    tags = PhotoTags()
    tags.feed(html)
    errors = []
    for src, sizes in PHOTOS.items():
        variants = [f"{src[:-5]}-{w}.webp {w}w" for w in WIDTHS
                    if f"{src[1:-5]}-{w}.webp" in outputs]
        matches = tags.photos.get(src, [])
        if (len(matches) != 1 or not variants or matches[0].get("sizes") != sizes
                or matches[0].get("srcset") != ", ".join(variants)):
            errors.append(f"{src} is missing or has stale responsive image attributes")
    return errors


def check():
    try: record = json.loads(read(RECORD))
    except FileNotFoundError: return ["no build record: run a rebuild"]
    now, was, out = inputs(), record["inputs"], []
    out += [f"{f} changed since the last rebuild" for f in CSS if now["css"][f] != was["css"].get(f)]
    if now["top"] != was["top"]: out.append("the homepage header or top section changed since the last rebuild")
    if now["icons"] != was["icons"]: out.append("an icon was added or removed since the last rebuild")
    out += [f"{p} changed since the last rebuild" for p in PHOTOS if now["photos"][p] != was["photos"].get(p)]
    for p, h in record["outputs"].items():
        if not os.path.exists(path(p)): out.append(f"{p} is missing")
        elif file_sha(p) != h: out.append(f"{p} was edited by hand")
    html = read("index.html")
    out.extend(photo_errors(html, record["outputs"]))
    for name, marks in (("head", HEAD), ("styles", BODY)):
        if (html.count(marks[0]) != 1 or html.count(marks[1]) != 1
                or sha(between(html, marks)) != record["blocks"][name]):
            out.append(f"the generated {name} block in index.html is missing or was edited by hand")
    if os.path.isfile(path("assets/home.css")) and embedded_styles(read("assets/home.css")) not in html:
        out.append("embedded styles do not match assets/home.css")
    return out


# ---------- rebuild ----------
def build_icons(packages):
    from fontTools import subset
    fa = os.path.join(packages, "@fortawesome/fontawesome-free")
    codes = {}
    for sels, c in re.findall(r'((?:\.fa-[a-z0-9-]+:+before,?)+)\{content:"\\?([^"]+)"\}',
                              open(os.path.join(fa, "css/all.min.css"), encoding="utf-8").read()):
        for n in re.findall(r"\.fa-([a-z0-9-]+):", sels): codes[n] = int(c, 16) if len(c) > 1 else ord(c)
    used = {n: codes[n] for n in icon_names() if n in codes}
    points = sorted(set(used.values()) | set(css_codes()))
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = []; opt.notdef_outline = True; opt.name_IDs = ["*"]
    font = subset.load_font(os.path.join(fa, "webfonts/fa-solid-900.ttf"), opt)
    missing = [hex(p) for p in points if p not in font.getBestCmap()]
    if missing: sys.exit(f"not in the free solid set: {missing}")
    sub = subset.Subsetter(opt); sub.populate(unicodes=points); sub.subset(font)
    # The license reserves the original name for unmodified copies.
    for rec in font["name"].names:
        if rec.nameID in (1, 3, 4, 6, 16, 18):
            rec.string = "CleanFlowIcons-Solid" if rec.nameID == 6 else "CleanFlow Icons"
    out = path(f"{FONTS}/icons.woff2"); os.makedirs(os.path.dirname(out), exist_ok=True); subset.save_font(font, out, opt)
    put(f"{FONTS}/LICENSE-icons.txt", "Subset of Font Awesome Free 6.4.0 Solid, renamed CleanFlow Icons.\n\n"
        + open(os.path.join(fa, "LICENSE.txt"), encoding="utf-8").read())
    return used, len(points)


def glyphs(used):
    by = {}
    for n, c in used.items(): by.setdefault(c, []).append(n)
    return "".join(",".join(f".fa-{n}:before" for n in sorted(ns)) + '{content:"\\%x"}' % c for c, ns in sorted(by.items()))


def squeeze(s): return re.sub(r"\s+", " ", s).strip()


def parse(f):
    import tinycss2
    text = re.sub(r"""url\((["']?)(?!data:|/|https?:|#)([^)"']+)\1\)""",
                  lambda m: "url(/" + os.path.normpath(os.path.join(os.path.dirname(f), m[2])) + ")", read(f))
    return tinycss2.parse_stylesheet(text, skip_comments=True, skip_whitespace=True)


def css_text(rules, wanted=None):
    """Write rules back out in source order. With wanted, keep only those selectors."""
    import tinycss2
    body = lambda r: squeeze(tinycss2.serialize([t for t in r.content if t.type != "comment"]))
    out = ""
    for r in rules:
        if r.type == "error": sys.exit(f"stylesheet error: {r.message}")
        if r.type == "qualified-rule":
            sel = squeeze(tinycss2.serialize(r.prelude))
            if wanted is None or sel in wanted: out += sel + "{" + body(r) + "}"
        elif r.type == "at-rule":
            head = "@" + r.at_keyword + " " + squeeze(tinycss2.serialize(r.prelude))
            if r.content is None: out += head + ";"
            elif r.at_keyword in ("media", "supports"):
                inner = css_text(tinycss2.parse_rule_list(r.content, skip_comments=True, skip_whitespace=True), wanted)
                if inner: out += head + "{" + inner + "}"
            elif wanted is None or r.at_keyword == "font-face": out += head.strip() + "{" + body(r) + "}"
            elif "keyframes" in r.at_keyword: out += "\0" + head + "{" + body(r) + "}\0"
    return out


def selectors(rules):
    import tinycss2
    for r in rules:
        if r.type == "qualified-rule": yield squeeze(tinycss2.serialize(r.prelude))
        elif r.type == "at-rule" and r.at_keyword in ("media", "supports") and r.content is not None:
            yield from selectors(tinycss2.parse_rule_list(r.content, skip_comments=True, skip_whitespace=True))


MATCH = r"""sels => {
  const seen = new Set(), keep = e => { while (e && !seen.has(e)) { seen.add(e); e = e.parentElement; } };
  for (const e of document.querySelectorAll('body > *:not(main, footer, script), body > *:not(main, footer, script) *, #hero, #hero *')) keep(e);
  const list = [...seen];
  // Drop states and pseudo-elements; a bare one stands for any element.
  const state = String.raw`(?:::[\w-]+(?:\([^)]*\))?|:(?:before|after|hover|focus-visible|focus-within|focus|active|visited|disabled|checked|target)(?![\w-]))+`;
  const plain = s => s.replace(new RegExp(String.raw`(^|[\s>+~,(])` + state, 'g'), '$1*').replace(new RegExp(state, 'g'), '');
  return sels.filter(s => { try { const q = plain(s); return list.some(e => e.matches(q)); } catch { return true; } });
}"""


@contextlib.contextmanager
def served():
    from playwright.sync_api import sync_playwright
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        try: yield f"http://127.0.0.1:{server.server_port}/", browser
        finally: browser.close(); server.shutdown()


def first_screen(sheets):
    """Styles that touch the header, menu, floating buttons and top section at any screen size."""
    sels, wanted = [], set()
    for s in sheets: sels += selectors(s)
    sels = list(dict.fromkeys(sels))
    with served() as (base, browser):
        for w, h in SCREENS:
            for scripts in (True, False):
                ctx = browser.new_context(viewport={"width": w, "height": h}); page = ctx.new_page()
                page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) and
                           (scripts or not r.request.url.split("?")[0].endswith(".js")) else r.abort())
                page.goto(base, wait_until="load"); page.wait_for_timeout(400)
                wanted.update(page.evaluate(MATCH, sels)); ctx.close()
    css = "".join(css_text(s, wanted) for s in sheets)
    frames = re.findall("\0([^\0]+)\0", css); css = re.sub("\0[^\0]+\0", "", css)
    used = " ".join(re.findall(r"animation(?:-name)?:([^;}]+)", css))
    return css + "".join(f for f in frames if re.search(r"(?<![\w-])" + re.escape(f.split("{")[0].split()[-1]) + r"(?![\w-])", used))


FRAME = """() => [...document.querySelectorAll('.topbar, .topbar *, #header, #header *, #hero, #hero *, .floating-service-trigger, .floating-service-trigger *')].filter(e => !e.closest('svg')).flatMap(e =>
  [null, '::before', '::after'].map(p => { const s = getComputedStyle(e, p), r = e.getBoundingClientRect();
    return [e.tagName, e.id || e.className, p, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), ...[...s].map(k => k + s.getPropertyValue(k)).sort()].join('|'); }))"""


def same_first_frame():
    """Compare the early styles alone with the full bundle, before deferred JS."""
    bad = []
    html = read("index.html")
    early = html.replace(between(html, BODY), "")
    with served() as (base, browser):
        for w, h in SCREENS:
            seen = []
            for full in (True, False):
                ctx = browser.new_context(viewport={"width": w, "height": h}); page = ctx.new_page()
                def serve(route):
                    url = route.request.url
                    if not url.startswith(base) or route.request.resource_type == "script":
                        return route.abort()
                    if url == base and not full:
                        return route.fulfill(content_type="text/html; charset=utf-8", body=early)
                    return route.continue_()
                page.route("**/*", serve)
                page.goto(base, wait_until="load"); page.evaluate("Promise.all([...document.fonts].map(f => f.load().catch(() => 0)))")
                page.wait_for_timeout(200)
                page.evaluate("""() => { document.getAnimations().forEach(a => a.cancel());
                  document.documentElement.style.setProperty("--header-height", document.getElementById("header").offsetHeight + "px"); }""")
                seen.append(page.evaluate(FRAME))
                if full and page.locator("#menu-toggle").is_visible():
                    page.locator("#menu-toggle").click()
                    if page.locator("#menu-toggle").get_attribute("aria-expanded") != "true":
                        bad.append(f"early menu failed at {w}x{h}")
                ctx.close()
            if seen[0] != seen[1]: bad.append(f"first frame differs from the finished page at {w}x{h}")
            ctx = browser.new_context(viewport={"width": w, "height": h}, java_script_enabled=False)
            page = ctx.new_page()
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
            page.goto(base, wait_until="load")
            panels = page.locator("#signs .sign-content")
            if not panels.evaluate_all("els => els.length > 0 && els.every(e => e.offsetHeight > 0 && e.querySelector('p')?.offsetHeight > 0)"):
                bad.append(f"hidden Signs explanation with scripts off at {w}x{h}")
            ctx.close()
    return bad


def build_photos(html):
    from PIL import Image
    made = []
    for src, sizes in PHOTOS.items():
        im = Image.open(path(src)).convert("RGB"); entries = []
        for w in WIDTHS:
            if w > im.width: continue
            out = f"{src[:-5]}-{w}.webp"
            im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(path(out), quality=74, method=6)
            entries.append(f"{out} {w}w"); made.append(out.lstrip("/"))
        m = re.search(r'\n([ \t]*)src="' + re.escape(src) + r'"(?:\r?\n[ \t]*srcset="[^"]*"\r?\n[ \t]*sizes="[^"]*")?', html)
        if not m: sys.exit(f"{src} is not on the homepage")
        html = html[:m.start()] + f'\n{m[1]}src="{src}"\n{m[1]}srcset="{", ".join(entries)}"\n{m[1]}sizes="{sizes}"' + html[m.end():]
    return html, made


def rebuild(packages):
    import shutil
    html = read("index.html")
    if HEAD[0] not in html or BODY[0] not in html: sys.exit("index.html has lost its build-home markers")
    used, count = build_icons(packages)
    poppins = os.path.join(packages, "@fontsource/poppins")
    for w in WEIGHTS: shutil.copyfile(os.path.join(poppins, f"files/poppins-latin-{w}-normal.woff2"), path(f"{FONTS}/poppins-{w}.woff2"))
    put(f"{FONTS}/LICENSE-poppins.txt", open(os.path.join(poppins, "LICENSE"), encoding="utf-8").read())
    html, photos = build_photos(html)
    sheets = [parse(f) for f in CSS]
    bundle = ("/* Generated by tools/build-home.py from the homepage's six stylesheets. Do not edit. */\n"
              + glyphs(used) + "\n" + "\n".join(css_text(s) for s in sheets) + "\n")
    put("assets/home.css", bundle)
    faces = "".join(f"@font-face{{font-family:Poppins;font-weight:{w};font-display:swap;src:url(/{FONTS}/poppins-{w}.woff2) format('woff2')}}" for w in WEIGHTS)
    base = (f"@font-face{{font-family:'Font Awesome 6 Free';font-weight:900;font-display:block;src:url(/{FONTS}/icons.woff2) format('woff2')}}"
            ".fa,.fas{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:var(--fa-display,inline-block);"
            "font-style:normal;font-variant:normal;line-height:1;text-rendering:auto;font-family:'Font Awesome 6 Free';font-weight:900}")
    outside = html[html.index("</head>"):html.index("<main")] + html[html.index("</main>"):] + top_html(html)
    top = {n: c for n, c in used.items() if re.search(rf"\bfa-{n}(?![\w-])", outside)}
    preload = "".join(f'<link rel="preload" href="/{FONTS}/{f}.woff2" as="font" type="font/woff2" crossorigin>\n'
                      for f in ("poppins-400", "poppins-600", "poppins-700", "icons"))
    head = f"{HEAD[0]}\n{preload}<style>{faces}{base}{glyphs(top)}{first_screen(sheets)}</style>\n{HEAD[1]}"
    body = embedded_styles(bundle)
    html = html.replace(between(html, HEAD), head).replace(between(html, BODY), body)
    put("index.html", html)
    outputs = ["assets/home.css", *(f"{FONTS}/{f}" for f in sorted(os.listdir(path(FONTS)))), *photos]
    put(RECORD, json.dumps({"inputs": inputs(), "outputs": {p: file_sha(p) for p in outputs},
                            "blocks": {"head": sha(head), "styles": sha(body)}}, indent=1) + "\n")
    print(f"{count} icons, {len(photos)} photo sizes, {len(head) // 1024} KB built into the page")


if __name__ == "__main__":
    a = argparse.ArgumentParser(); g = a.add_mutually_exclusive_group(required=True)
    g.add_argument("--check", action="store_true"); g.add_argument("--packages"); a = a.parse_args()
    problems = []
    if a.packages: rebuild(a.packages); problems = same_first_frame()
    problems += check()
    print("\n".join(problems) if problems else "Homepage files are up to date."); sys.exit(bool(problems))
