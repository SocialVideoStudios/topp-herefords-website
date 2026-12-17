"""Publish the site/ folder to HerdYard. Run by GitHub Actions on every change to main.

The access code comes from the HERDYARD_CODE secret and is never printed or saved.
Stops if someone has edited the site in HerdYard since the last publish.
"""
import hashlib, io, json, os, sys, time, urllib.error, urllib.request, zipfile

BASE = "https://herdyard.com/api/sites/cc/cmxrnhqtf006h1ndoo5t6v6xf"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
STATE = os.environ.get("STATE_FILE", os.path.join(ROOT, ".state", "herdyard.json"))
BACKUP = os.environ.get("BACKUP_FILE", os.path.join(ROOT, ".backup", "herdyard-before.zip"))
TEXT = (".html", ".xml", ".txt", ".css", ".js", ".svg")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None  # never carry the code to another address


opener = urllib.request.build_opener(NoRedirect)


def stop(msg):
    print("::error::" + msg)
    sys.exit(1)


def call(path, data=None, ctype=None):
    req = urllib.request.Request(BASE + path, data=data, method="POST" if data else "GET")
    req.add_header("Authorization", "Bearer " + CODE)
    req.add_header("User-Agent", "topp-site-publish/1.0")
    if ctype:
        req.add_header("Content-Type", ctype)
    try:
        with opener.open(req, timeout=120) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as err:
        return err.code, err.read()
    except urllib.error.URLError as err:
        stop("Could not reach HerdYard: %s" % err.reason)


def get_json(status, body):
    try:
        data = json.loads(body)
    except ValueError:
        data = {}
    if status not in (200, 202):
        hint = {401: "The access code is missing, wrong, revoked or expired. Create a new one in HerdYard and update the HERDYARD_CODE secret.",
                403: "The access code is for a different site."}.get(status, "")
        stop("HerdYard answered %s. %s %s" % (status, data.get("error", ""), hint))
    return data


def current_files():
    """What HerdYard has now: (raw zip, {path: hash}) or (None, {})."""
    status, body = call("/files")
    if status == 404:
        return None, {}
    if status != 200:
        get_json(status, body)
    with zipfile.ZipFile(io.BytesIO(body)) as z:
        return body, {n: hashlib.sha256(z.read(n)).hexdigest() for n in z.namelist() if not n.endswith("/")}


def site_url(st):
    u = (st.get("siteUrl") or "").strip().rstrip("/")
    if u and "://" not in u:
        u = "https://" + u
    return u if u.startswith("https://") else ""


def build_zip(url):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for root, _, names in os.walk(SITE):
            for n in sorted(names):
                if n.startswith(".") or (n == "sitemap.xml" and not url):
                    continue
                full = os.path.join(root, n)
                with open(full, "rb") as f:
                    data = f.read()
                if n.endswith(TEXT):
                    if url:
                        data = data.replace(b"__SITE_URL__", url.encode())
                    else:
                        data = b"\n".join(x for x in data.split(b"\n") if b"__SITE_URL__" not in x)
                z.writestr(os.path.relpath(full, SITE).replace(os.sep, "/"), data)
    return buf.getvalue()


def main():
    st = get_json(*call("/status"))
    url = site_url(st)
    print("State: %s  Publish mode: %s  Address: %s" % (st.get("state"), st.get("publishMode"), url or "none yet"))
    brief = st.get("brief") or {}
    if brief.get("images") == "none":
        print("::warning::HerdYard's brief still says no photos. This site uses Topp's own photos. Update the brief in HerdYard.")
    if brief.get("note") or brief.get("assets"):
        print("::warning::HerdYard's brief now has a note or files attached. Check it before the next change.")

    raw, now = current_files()
    if raw:
        os.makedirs(os.path.dirname(BACKUP), exist_ok=True)
        with open(BACKUP, "wb") as f:
            f.write(raw)
    last = None
    if os.path.exists(STATE):
        with open(STATE) as f:
            last = json.load(f).get("files")
    if last is None:
        print("First publish from GitHub. The files HerdYard had are saved with this run.")
    elif now and now != last:
        changed = sorted(n for n in set(now) | set(last) if now.get(n) != last.get(n))
        print("Changed in HerdYard since the last publish:\n  " + "\n  ".join(changed[:40]))
        if os.environ.get("OVERWRITE") != "true":
            stop("The site was edited in HerdYard, so nothing was published. Bring those edits into GitHub first, or run this by hand with overwrite on.")

    mark = "----topp" + os.urandom(12).hex()
    payload = (("--%s\r\nContent-Disposition: form-data; name=\"file\"; filename=\"site.zip\"\r\n"
                "Content-Type: application/zip\r\n\r\n" % mark).encode() + build_zip(url)
               + ("\r\n--%s--\r\n" % mark).encode())
    up = get_json(*call("/files", payload, "multipart/form-data; boundary=" + mark))
    if not up.get("ok"):
        stop("Not accepted: %s" % up.get("error"))
    print("Accepted. %s" % (up.get("message") or ""))

    if up.get("target") == "held":
        print("::warning::HerdYard is holding this version until someone publishes it there.")
    else:
        time.sleep(5)
        for _ in range(60):
            time.sleep(5)
            st = get_json(*call("/status"))
            if st.get("state") in ("ready", "held"):
                break
            if st.get("state") == "needs_fix":
                stop("HerdYard could not build the site: " + json.dumps(st.get("errors")))
        else:
            stop("Uploaded, but HerdYard was still building after five minutes.")
        print("State: %s  %s" % (st.get("state"), st.get("previewUrl") or ""))

    _, now = current_files()
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    with open(STATE, "w") as f:
        json.dump({"files": now}, f, indent=1, sort_keys=True)


if __name__ == "__main__":
    CODE = os.environ.get("HERDYARD_CODE", "").strip()
    if not CODE:
        stop("The HERDYARD_CODE secret is missing. Add it under Settings, Secrets and variables, Actions.")
    main()
