#!/usr/bin/env python3
"""Fetch or verify the exact pinned SCAP-NG authoring content release.

The release is optional editor input and is kept under ignored `.external/`.
This script only accepts the exact release/archive/manifest pins in
`dependency-pins.json`; it never selects a moving branch, substitutes the RI
archive, or overwrites an existing mismatched artifact.
"""

from __future__ import annotations

import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".external"
PIN = json.loads((ROOT / "dependency-pins.json").read_text())
CONTENT = PIN["content_release"]
DEST = CACHE / "scap-ng-content-20261208-metadata"


def digest(path: Path) -> str:
    value = sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            value.update(chunk)
    return value.hexdigest()


def fetch_exact(url: str, target: Path, *, offline: bool) -> Path:
    if target.exists():
        actual = digest(target)
        return target
    if offline:
        raise ValueError(f"missing offline content release asset: {target}")
    target.parent.mkdir(parents=True, exist_ok=True)
    request = Request(url, headers={"User-Agent": "scap-ng-vscode-content-bootstrap"})
    with urlopen(request, timeout=60) as response, tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as temporary:
        temporary_path = Path(temporary.name)
        while True:
            chunk = response.read(1024 * 1024)
            if not chunk:
                break
            temporary.write(chunk)
    temporary_path.replace(target)
    return target


def verify_release_asset(path: Path, expected: str, label: str) -> None:
    actual = digest(path)
    if actual != expected:
        raise ValueError(f"{label} SHA-256 mismatch: expected {expected}, got {actual}")


def checksum_entry(checksums: str, filename: str) -> str:
    for line in checksums.splitlines():
        match = re.fullmatch(r"([0-9a-fA-F]{64})  (.+)", line.strip())
        if match and match.group(2) == filename:
            return match.group(1).lower()
    raise ValueError(f"release checksums.txt has no entry for {filename}")


def verify_internal_checksums(package_root: Path) -> int:
    checksum_file = package_root / "SHA256SUMS"
    if not checksum_file.is_file():
        raise ValueError(f"authoring archive is missing {checksum_file}")
    count = 0
    for line in checksum_file.read_text().splitlines():
        if not line.strip():
            continue
        match = re.fullmatch(r"([0-9a-fA-F]{64})  (.+)", line.strip())
        if not match:
            raise ValueError(f"malformed authoring checksum line: {line}")
        relative = Path(match.group(2))
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError(f"unsafe authoring checksum path: {relative}")
        target = package_root / relative
        if not target.is_file() or digest(target) != match.group(1).lower():
            raise ValueError(f"authoring resource checksum mismatch: {relative}")
        count += 1
    return count


def extract_authoring(archive: Path, release_root: Path, *, offline: bool) -> tuple[Path, int]:
    archive_name = archive.name
    if "authoring" not in archive_name or "scap-ng-content-ri-" in archive_name.lower():
        raise ValueError("refusing non-authoring or RI content archive")
    package_name = archive_name.removesuffix(".tar.zst")
    package_root = release_root / "authoring" / package_name
    if package_root.exists():
        return package_root, verify_internal_checksums(package_root)
    if offline and not archive.is_file():
        raise ValueError("authoring archive is unavailable offline")
    release_root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=release_root, prefix=".extract-") as temporary:
        staging = Path(temporary)
        subprocess.run(["tar", "--zstd", "-xf", str(archive), "-C", str(staging)], check=True)
        extracted = staging / package_name
        if not extracted.is_dir():
            raise ValueError(f"authoring archive has unexpected top-level path: {package_name}")
        package_root.parent.mkdir(parents=True, exist_ok=True)
        extracted.rename(package_root)
    return package_root, verify_internal_checksums(package_root)


def verify_content_release(*, offline: bool = False) -> dict[str, object]:
    DEST.mkdir(parents=True, exist_ok=True)
    archive_url = CONTENT["authoring_archive"]["url"]
    archive = fetch_exact(archive_url, DEST / Path(archive_url).name, offline=offline)
    verify_release_asset(archive, CONTENT["authoring_archive"]["sha256"], "authoring archive")

    checksums_url = CONTENT["checksums_url"]
    checksums_path = fetch_exact(checksums_url, DEST / "checksums.txt", offline=offline)
    checksums = checksums_path.read_text()
    if checksum_entry(checksums, archive.name) != CONTENT["authoring_archive"]["sha256"]:
        raise ValueError("checksums.txt does not agree with dependency-pins.json")

    manifest_url = CONTENT["manifest"]["url"]
    manifest_path = fetch_exact(manifest_url, DEST / Path(manifest_url).name, offline=offline)
    verify_release_asset(manifest_path, CONTENT["manifest"]["sha256"], "full metadata manifest")
    manifest = json.loads(manifest_path.read_text())
    if manifest.get("release") != "0.1.0-20261208-metadata":
        raise ValueError("metadata manifest release does not match the pinned release")
    if manifest.get("converter_commit", "") != CONTENT["tools_converter_commit"][:7]:
        raise ValueError("metadata manifest converter commit does not match the pinned converter")
    if manifest.get("canonical_schema_commit") != CONTENT["schema_commit"]:
        raise ValueError("metadata manifest schema commit does not match the pinned schema")
    if manifest.get("source_commit") != CONTENT["source_commit"]:
        raise ValueError("metadata manifest source commit does not match the pinned source")
    if manifest.get("source_archive_count") != 65 or len(manifest.get("results", [])) != 65:
        raise ValueError("metadata manifest does not contain the complete 65-Benchmark result ledger")

    package_root, internal_count = extract_authoring(archive, DEST, offline=offline)
    return {
        "result": "VERIFIED",
        "offline": offline,
        "release": CONTENT["release"],
        "archive": str(archive),
        "archive_sha256": digest(archive),
        "manifest": str(manifest_path),
        "manifest_sha256": digest(manifest_path),
        "authoring_root": str(package_root / "authoring"),
        "internal_resource_count": internal_count,
        "benchmark_count": 65,
        "converter_commit": CONTENT["tools_converter_commit"],
        "schema_commit": CONTENT["schema_commit"],
        "source_commit": CONTENT["source_commit"],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="never fetch; verify cached release assets only")
    args = parser.parse_args()
    try:
        print(json.dumps(verify_content_release(offline=args.offline), indent=2))
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"content release verification failed: {error}\n")
