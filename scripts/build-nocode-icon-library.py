"""Rebuild the offline SVG library and comparison catalog from pinned npm archives."""

import base64
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile
import xml.etree.ElementTree as ET
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


HERE = Path(__file__).resolve().parent
LIBRARY = HERE.parent / "design-system" / "icon-library"
VERSION = "0.1.2"
INTEGRITY = {
    "generative-icons": "bzbpy8w90bZsYpZ0J2jx7/ODfmSGga8QLM0H7sf8eK8mtn/Hv+vHQdCtCir71gdA6yldARxwkbY8RPek9hqGCw==",
    "generative-icons-runtime": "GD/LB10phaNZ5SD/9nM8tnaRM0Q1z2zTLZAeft40aVztoJPuYbam1VWWSVSqnXYFCv2FKcObgVvbJ6QGAJPQBw==",
}
SVG_NAMESPACE = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NAMESPACE)
SMIL = {f"{{{SVG_NAMESPACE}}}{name}" for name in ("animate", "animateMotion", "animateTransform", "set")}


def open_package(name):
    data = (LIBRARY / "upstream" / f"{name}-{VERSION}.tgz").read_bytes()
    if base64.b64encode(hashlib.sha512(data).digest()).decode() != INTEGRITY[name]:
        raise ValueError(f"Package integrity check failed for {name}")
    # Decompress once so seeking between the catalog and the assets is inexpensive.
    return tarfile.open(fileobj=io.BytesIO(gzip.decompress(data)), mode="r:")


def stage_inputs(work):
    with open_package("generative-icons-runtime") as runtime:
        for module in ("svg.mjs", "weight.mjs"):
            (work / module).write_bytes(runtime.extractfile("package/dist/" + module).read())
    with open_package("generative-icons") as source:
        license_text = source.extractfile("package/LICENSE").read()
        catalog = source.extractfile("package/dist/catalog.json").read()
        icons = json.loads(catalog)["icons"]
        ids = {icon["id"] for icon in icons}
        if len(icons) != 1161 or len(ids) != len(icons):
            raise ValueError("The pinned catalog must have 1,161 distinct icons")
        (work / "catalog.json").write_bytes(catalog)
        for icon in icons:
            icon_id = icon["id"]
            asset = icon["asset"]
            if not re.fullmatch(r"[a-z0-9-]+", icon_id) or asset["path"] != f"assets/{icon_id}.lottie":
                raise ValueError(f"Unexpected asset path for {icon_id}")
            data = source.extractfile("package/dist/" + asset["path"]).read()
            if len(data) != asset["bytes"] or hashlib.sha256(data).hexdigest() != asset["sha256"]:
                raise ValueError(f"Asset integrity check failed for {icon_id}")
            (work / f"{icon_id}.lottie").write_bytes(data)
    return icons, license_text


def rest_svg(animated, icon):
    root = ET.fromstring(animated)
    if root.tag != f"{{{SVG_NAMESPACE}}}svg" or root.get("viewBox") != f"0 0 {icon['width']} {icon['height']}":
        raise ValueError(f"Invalid SVG canvas for {icon['id']}")
    for node in root.iter():
        for child in list(node):
            if child.tag in SMIL:
                node.remove(child)
    return ET.tostring(root, encoding="unicode")


def add_file(archive, path, data):
    # Fixed timestamps and modes give identical inputs identical ZIP bytes.
    entry = ZipInfo(path)
    entry.external_attr = 0o100644 << 16
    archive.writestr(entry, data, compress_type=ZIP_DEFLATED)


def build():
    with tempfile.TemporaryDirectory(dir=LIBRARY) as directory:
        work = Path(directory)
        icons, license_text = stage_inputs(work)
        profile = json.loads((LIBRARY / "style.json").read_text(encoding="utf-8"))
        weight = profile["outlineWeight"]
        if type(weight) not in (int, float) or not 1 <= weight <= 3:
            raise ValueError("outlineWeight must be a number between 1 and 3")
        (work / "style.json").write_text(json.dumps(profile), encoding="utf-8")
        subprocess.run(["node", HERE / "export-nocode-icons.mjs", work], check=True)
        catalog = []
        with ZipFile(work / "nocode-outline.zip", "w") as archive:
            add_file(archive, "LICENSE", license_text)
            add_file(archive, "README.md", (LIBRARY / "README.md").read_bytes())
            add_file(archive, "style.json", (work / "style.json").read_bytes())
            for icon in sorted(icons, key=lambda item: item["id"]):
                icon_id = icon["id"]
                animation = (work / f"{icon_id}.svg").read_bytes()
                static = rest_svg(animation, icon)
                original = rest_svg((work / f"{icon_id}.original.svg").read_bytes(), icon)
                add_file(archive, f"svg/{icon_id}.svg", static)
                add_file(archive, f"animated/{icon_id}.svg", animation)
                catalog.append(dict(id=icon_id, label=icon["label"], category=icon["category"],
                                    svg=static, originalSvg=original))
        (work / "catalog-data.js").write_text(
            "/* LottieFiles Generative Icons, MIT. See LICENSE. */\n"
            + "window.NoCodeOutlineWeight = " + json.dumps(weight) + ";\nwindow.NoCodeIconCatalog = "
            + json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + ";\n",
            encoding="utf-8",
        )
        for name in ("catalog-data.js", "nocode-outline.zip"):
            (work / name).replace(LIBRARY / name)
        print(f"Exported {len(icons)} static and animated SVGs and comparison previews.")


if __name__ == "__main__":
    build()
