#!/usr/bin/env python3
"""Bring content edited in the CMS back into the repository.

The CMS writes to media/ on the web host. This makes server/media/ the same: the
manifest byte for byte, and every file it names. It reads them over HTTPS like any
visitor's browser, so it needs no password or key. Standard library only.

    python3 scripts/sync_media.py https://uj.meseligetalapitvany.hu

.github/workflows/sync-content.yml runs it on a schedule and commits the result.
Every run compares everything anew, so it makes up for whatever an earlier one
missed. If it ends without an error, the two are the same; if not, it has changed
nothing.
"""
import argparse
import http.client
import json
import re
import sys
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit

# The only files the CMS stores (cms_media_abs() in server/cms_lib.php). Anything
# else in a manifest is refused, so this can never write outside server/media/.
FILE_PATH = re.compile(r"[A-Za-z0-9_-][A-Za-z0-9._-]*(/[A-Za-z0-9_-][A-Za-z0-9._-]*)+\.(jpe?g|png|webp|pdf)", re.I)
SIGNATURES = {"jpg": b"\xff\xd8\xff", "jpeg": b"\xff\xd8\xff", "png": b"\x89PNG", "webp": b"RIFF", "pdf": b"%PDF"}


class SyncError(Exception):
    pass


class Host:
    """The live site's media/ folder, read over one connection."""

    def __init__(self, site: str):
        address = urlsplit(site)
        kinds = {"https": http.client.HTTPSConnection, "http": http.client.HTTPConnection}
        if address.scheme not in kinds or not address.netloc:
            raise SyncError(f"{site} is not the address of a website")
        self.connection = kinds[address.scheme](address.netloc, timeout=60)
        self.folder = address.path.rstrip("/") + "/media/"

    def ask(self, method: str, name: str) -> tuple[int, bytes] | None:
        """What the host says is a file's size, and its content (GET only); None if it has no such file."""
        # A changing query, so that no cache on the way answers with yesterday's copy.
        path = f"{self.folder}{name}?t={int(time.time())}"
        headers = {"User-Agent": "Mozilla/5.0 (compatible; content-sync)", "Cache-Control": "no-cache"}
        for pause in (0, 3, 10):
            time.sleep(pause)
            try:
                self.connection.request(method, path, headers=headers)
                response = self.connection.getresponse()
                content = response.read()  # an error if the connection breaks off midway
            except (OSError, http.client.HTTPException) as error:
                self.connection.close()  # the next request opens a new one
                problem = repr(error)
                continue
            if response.status == 200:
                return int(response.headers["Content-Length"] or -1), content
            if response.status in (404, 410):
                return None
            problem = f"HTTP {response.status} {response.headers['Location'] or ''}"
        raise SyncError(f"the host did not hand over {name}: {problem}")


def saved_at(manifest: dict) -> datetime:
    return datetime.fromisoformat(manifest["updatedAt"])


def parse(data: bytes, where: str) -> dict:
    try:
        manifest = json.loads(data)
    except ValueError as error:
        raise SyncError(f"{where} is not valid JSON: {error}") from error
    try:
        is_manifest = all(isinstance(manifest[k], list) for k in ("hero", "books")) and saved_at(manifest).tzinfo
    except (KeyError, TypeError, ValueError):
        is_manifest = False
    if not is_manifest:
        raise SyncError(f"{where} is not a CMS manifest")
    return manifest


def named_files(node: object) -> set[str]:
    """Every file a piece of content names, as files_in() in server/cms_lib.php."""
    if isinstance(node, list):
        return set().union(*map(named_files, node))
    if not isinstance(node, dict):
        return set()
    files = set()
    for key, value in node.items():
        if key in ("image", "cover", "file") and isinstance(value, str) and value:
            if not FILE_PATH.fullmatch(value) or ".." in value:
                raise SyncError(f"the manifest names an impossible file: {value!r}")
            files.add(value)
        else:
            files |= named_files(value)
    return files


def sync(host: Host, media: Path, accept_older: bool) -> None:
    answer = host.ask("GET", "manifest.json")
    if answer is None:
        raise SyncError("there is no media/manifest.json at this address")
    data = answer[1]
    new = parse(data, "the host's manifest")
    path = media / "manifest.json"
    old = parse(path.read_bytes(), str(path))
    if saved_at(new) < saved_at(old) and not accept_older:
        raise SyncError(
            f"the host's content ({new['updatedAt']}) is older than the repository's ({old['updatedAt']}). "
            "Taking it over would undo newer content, so nothing was changed. If the host is right, run this "
            "with --accept-older; if the repository is, restore the host with seed-media.yml."
        )

    wanted = named_files(new)
    arrived = {}
    for name in sorted(wanted):
        here = media / name
        there = host.ask("HEAD", name)
        if there is None:
            # Nothing to copy. If the repository has it, that may be the last copy: it stays.
            print(f"::warning::{name} is part of the content but missing on the host, so the site lacks it too")
            continue
        if here.is_file() and here.stat().st_size == there[0]:
            continue
        content = (host.ask("GET", name) or (0, b""))[1]
        # A host's error page can come with status 200.
        if not content.startswith(SIGNATURES[name.rsplit(".", 1)[1].lower()]):
            raise SyncError(f"{name} did not arrive as the file it should be")
        arrived[name] = content

    for name, content in arrived.items():
        print("fetched  ", name)
        (media / name).parent.mkdir(parents=True, exist_ok=True)
        (media / name).write_bytes(content)
    # Only what the previous manifest named; other files are none of its business.
    for name in sorted(named_files(old) - wanted):
        if (media / name).is_file():
            print("removed  ", name)
            (media / name).unlink()
    if data != path.read_bytes():
        print("manifest ", old["updatedAt"], "->", new["updatedAt"])
        path.write_bytes(data)
    print(f"The same as on the host: content saved {new['updatedAt']}, {len(wanted)} files.")


def check(host: Host, media: Path) -> None:
    """For seed-media.yml, which overwrites the host's content: is there anything to lose?"""
    answer = host.ask("GET", "manifest.json")
    try:
        manifest = parse(answer[1] if answer else b"", "the host's manifest")
    except SyncError:
        print("The host has no usable content.")
        return
    if answer[1] != (media / "manifest.json").read_bytes():
        raise SyncError(
            f"the host has content (saved {manifest['updatedAt']}) that the repository doesn't have. "
            'Run "Sync content from the CMS" first, or start this again with "overwrite" ticked.'
        )
    print("The repository has everything the host has.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Bring content edited in the CMS back into the repository.")
    parser.add_argument("site", help="address of the site, e.g. https://uj.meseligetalapitvany.hu")
    parser.add_argument("media", nargs="?", type=Path, default=Path(__file__).resolve().parent.parent / "server/media")
    parser.add_argument("--accept-older", action="store_true", help="take the host's content even if it is older")
    parser.add_argument("--check", action="store_true", help="change nothing; fail if the host has content the repository lacks")
    args = parser.parse_args()
    try:
        host = Host(args.site)
        if args.check:
            check(host, args.media)
        else:
            sync(host, args.media, args.accept_older)
    except SyncError as error:
        sys.exit(f"::error::{error}")


if __name__ == "__main__":
    main()
