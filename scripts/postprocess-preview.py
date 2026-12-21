"""Makes the static export work from any sub-path on a host that reserves names starting with "_".
- _next/ -> assets/, every root-absolute path made relative to its page
- route data (.txt) and _not-found dropped; internal links become plain .html links
- a tiny head script sets the chunk base path (the same relative prefix the tags use: the runtime compares them as text) and forces full-page navigation (no client router fetches)
"""
import os, re, shutil, sys, pathlib
out = pathlib.Path(sys.argv[1])
shutil.move(out / "_next", out / "assets")
for p in list(out.rglob("*")):
    if p.is_file() and (p.suffix == ".txt" or p.name.startswith("_")):
        p.unlink()
for p in sorted(out.rglob("*"), reverse=True):
    if p.is_dir() and (p.name.startswith("_") or not any(p.iterdir())):
        shutil.rmtree(p)
for f in ["file.svg", "globe.svg", "next.svg", "vercel.svg", "window.svg"]:
    (out / f).unlink(missing_ok=True)

for css in out.rglob("*.css"):
    s = css.read_text().replace("url(/_next/static/media/", "url(../media/")
    css.write_text(s)

pages = {"/" + p.relative_to(out).with_suffix("").as_posix() for p in out.rglob("*.html")}
def link(path, rel):
    m = re.match(r"([^?#]*)(.*)", path); base, rest = m[1], m[2]
    if base in ("", "/"): return rel + "index.html" + rest
    if base.rstrip("/") in pages: return rel + base.strip("/") + ".html" + rest
    return None

for html in out.rglob("*.html"):
    depth = len(html.relative_to(out).parts) - 1
    rel = "../" * depth or "./"
    s = html.read_text()
    s = s.replace('"/_next/', f'"{rel}assets/')           # attributes
    s = s.replace("/_next/static/media/", f"{rel}assets/static/media/")
    def fix(m):
        new = link(m[2], rel)
        return f'{m[1]}="{new}"' if new else m[0]
    s = re.sub(r'(href)="(/[^"]*)"', fix, s)
    head = ('<script>self.TURBOPACK_CHUNK_BASE_PATH="' + rel + 'assets/";'
            'addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");'
            'if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target)return;'
            'var h=a.getAttribute("href");if(!h||h[0]==="#"||/^[a-z]+:/i.test(h))return;'
            'e.preventDefault();e.stopImmediatePropagation();location.href=new URL(h,location.href).href},true);'
            # route prefetches have no server to answer them here: refuse them quietly instead of logging 404s
            'var F=self.fetch;self.fetch=function(u,o){var s=String(u&&u.url||u),hd=o&&o.headers;'
            'if(/_rsc=|__next\\./.test(s)||(hd&&(hd.RSC||hd.rsc||(hd.get&&hd.get("rsc")))))return Promise.reject(new TypeError("offline preview"));'
            'return F.apply(this,arguments)};</script>')
    s = s.replace("<head>", "<head>" + head, 1)
    if html.name == "index.html" and depth == 0:  # description the artifact host reads for search
        s = re.sub(r"(</title>)", r'\1<meta name="claude:search" content="Website preview for MAREX, a ship agency, crewing and marine logistics company in Port Harcourt, Nigeria. Visitors browse services through a scroll-driven voyage chart, a split-flap port board and a live ocean hero, then request a quote in a four-step form. Navy, white and gold, wide technical type. Corporate maritime website, shipping agency site.">', s, count=1)
    if "/_next/" in s: print("leftover /_next/ in", html)
    html.write_text(s)
for js in (out / "assets").rglob("*.js"):
    if "/_next/" in js.read_text(): print("note: /_next/ still in", js.name)
print(sum(1 for _ in out.rglob("*") if _.is_file()), "files")
