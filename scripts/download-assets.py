#!/usr/bin/env python3
"""Download the observed homepage assets into public/sites/uniqlo-id."""
from __future__ import annotations

import concurrent.futures
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CMS = json.loads((ROOT / "docs/research/uniqlo-id/reference/api/cms-home-v2.json").read_text())["result"]["body"][0]["women"][0]["content"]
PUBLIC = ROOT / "public/sites/uniqlo-id"
ASSET_MAP_PATH = ROOT / "docs/research/uniqlo-id/asset-map.json"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"


def normalize(url: str) -> str:
    url = url.strip()
    if url.startswith("//"):
        return "https:" + url
    return url


def media_from(link: dict) -> tuple[dict, list[dict]]:
    banner = None
    media = []

    def walk(node):
        nonlocal banner
        if isinstance(node, dict):
            if node.get("_type") == "MediaBanner" and banner is None:
                banner = node
            if node.get("_type") in ("Image", "VideoInline"):
                media.append(node)
            for value in node.values():
                if isinstance(value, (dict, list)):
                    walk(value)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(link)
    return banner or {}, media


def main() -> None:
    items: list[tuple[str, str]] = []

    def add(url: str, rel: str) -> None:
        if url:
            items.append((normalize(url), rel))

    # Hero (index 0)
    _, hero_media = media_from(CMS[0])
    hero_video = next(m for m in hero_media if m["_type"] == "VideoInline")
    add(hero_video["largeVideoUrl"], "videos/hero-desktop.mp4")
    add(hero_video["smallMediumVideoUrl"], "videos/hero-mobile.mp4")
    add(hero_video["largePosterImage"], "images/hero/hero-desktop-poster.jpg")
    add(hero_video["smallMediumPosterImage"], "images/hero/hero-mobile-poster.jpg")

    # Category tiles (index 1)
    categories = []
    class_list = CMS[1]["children"][0]["children"]
    for entry in class_list:
        if entry.get("showOnHome") is True:
            if entry.get("_type") == "ClassItem":
                img_plus = entry["content"][0]
            else:
                img_plus = entry["children"][0]
            image = next(m for m in media_from(entry)[1] if m["_type"] == "Image")
            title = img_plus.get("title", "")
            slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or f"category-{len(categories) + 1}"
            rel = f"images/categories/{slug}.png"
            add(image.get("largeImageUrl") or image.get("smallMediumImageUrl"), rel)
            categories.append({"slug": slug, "title": title, "src": rel, "href": entry.get("url")})
    (ROOT / "docs/research/uniqlo-id/categories.json").write_text(json.dumps(categories, ensure_ascii=False, indent=2))

    # App cards (index 2, mobile only)
    app_cards = []

    def collect_apps(node):
        if isinstance(node, dict):
            if node.get("_type") == "AlternativeSmartBanner":
                app_cards.append(node)
            for value in node.values():
                if isinstance(value, (dict, list)):
                    collect_apps(value)
        elif isinstance(node, list):
            for item in node:
                collect_apps(item)

    collect_apps(CMS[2])
    for i, app in enumerate(app_cards):
        name = "uniqlo-app" if "UNIQLO" in app.get("name", "") else "stylehint-app"
        rel = f"images/apps/{name}.png"
        add(app.get("appIcon"), rel)
        app["localIcon"] = rel

    # Banners
    banner_slugs = {
        3: "outerwear",
        5: "new-style",
        7: "jeans-barel",
        9: "holiday",
        11: "celana-rileks",
        13: "tshirt-mini",
        15: "workwear",
        17: "cardigan-pointelle",
        19: "lounge-underwear",
        21: "summer-essentials",
    }
    banners = []
    for index, slug in banner_slugs.items():
        entry = CMS[index]
        banner, media = media_from(entry)
        logos = [m for m in media if m["_type"] == "Image" and m in banner.get("logoImage", [])]
        content = [m for m in media if m not in logos]
        record = {
            "slug": slug, "index": index, "href": entry.get("url"), "variant": banner.get("variant"),
            "title": banner.get("title"), "description": banner.get("description"),
            "priceText": banner.get("priceText"), "priceTextColor": banner.get("priceTextColor"),
            "dualPriceText": banner.get("dualPriceText"), "priceLabel": banner.get("priceLabel"),
        }
        if content and content[0]["_type"] == "VideoInline":
            video = content[0]
            add(video["largeVideoUrl"], f"videos/{slug}-desktop.mp4")
            add(video["smallMediumVideoUrl"], f"videos/{slug}-mobile.mp4")
            add(video["largePosterImage"], f"images/banners/{slug}-desktop-poster.jpg")
            add(video["smallMediumPosterImage"], f"images/banners/{slug}-mobile-poster.jpg")
            record.update({"kind": "video", "desktopVideo": f"/sites/uniqlo-id/videos/{slug}-desktop.mp4", "mobileVideo": f"/sites/uniqlo-id/videos/{slug}-mobile.mp4",
                           "desktopImage": f"/sites/uniqlo-id/images/banners/{slug}-desktop-poster.jpg", "mobileImage": f"/sites/uniqlo-id/images/banners/{slug}-mobile-poster.jpg"})
        else:
            image = content[0]
            add(image["largeImageUrl"], f"images/banners/{slug}-desktop.jpg")
            add(image["smallMediumImageUrl"], f"images/banners/{slug}-mobile.jpg")
            record.update({"kind": "image", "desktopImage": f"/sites/uniqlo-id/images/banners/{slug}-desktop.jpg", "mobileImage": f"/sites/uniqlo-id/images/banners/{slug}-mobile.jpg"})
        if logos:
            logo = logos[0]
            logo_slug = re.sub(r"[^a-z0-9]+", "-", logo.get("alt", "badge").lower()).strip("-")
            add(logo.get("largeImageUrl") or logo.get("smallMediumImageUrl"), f"images/badges/{logo_slug}.png")
            record["badge"] = f"/sites/uniqlo-id/images/badges/{logo_slug}.png"
            record["badgeAlt"] = logo.get("alt")
        banners.append(record)
    (ROOT / "docs/research/uniqlo-id/banners.json").write_text(json.dumps(banners, ensure_ascii=False, indent=2))

    # Product images, chips and sub images (4 carousels)
    products = []
    for i in range(1, 5):
        data = json.loads((ROOT / f"docs/research/uniqlo-id/reference/api/products-women-{i}.json").read_text())["result"]["items"]
        for product in data:
            color = product["representative"]["color"]["displayCode"]
            rel = f"images/products/{product['productId']}-{color}.jpg"
            add(re.sub(r"\?.*$", "", product["images"]["main"][color]["image"]) + "?width=300", rel)
            slides = []
            for c in product["colors"]:
                code = c["displayCode"]
                main_src = product["images"]["main"].get(code, {}).get("image")
                if not main_src:
                    continue
                main_rel = f"images/products/{product['productId']}-{code}.jpg"
                add(re.sub(r"\?.*$", "", main_src) + "?width=300", main_rel)
                chip_src = product["images"].get("chip", {}).get(code)
                chip_rel = f"images/products/chips/{product['productId']}-{code}.jpg" if chip_src else None
                if chip_src:
                    add(re.sub(r"\?.*$", "", chip_src) + "?width=36", chip_rel)
                slides.append({"type": "main", "colorCode": c["code"], "colorDisplayCode": code, "colorName": c["name"], "src": f"/sites/uniqlo-id/{main_rel}", "chip": f"/sites/uniqlo-id/{chip_rel}" if chip_rel else None})
            for si, sub in enumerate(product["images"].get("sub", [])):
                sub_src = sub.get("image")
                if not sub_src:
                    continue
                sub_rel = f"images/products/sub/{product['productId']}-{si}.jpg"
                add(re.sub(r"\?.*$", "", sub_src) + "?width=300", sub_rel)
                slides.append({"type": "sub", "colorCode": None, "colorDisplayCode": None, "colorName": None, "src": f"/sites/uniqlo-id/{sub_rel}", "chip": None})
            products.append({"carousel": i, "productId": product["productId"], "name": product["name"], "priceGroup": product["priceGroup"],
                             "href": f"/id/id/products/{product['productId']}/{product['priceGroup']}?colorDisplayCode={color}", "color": color, "src": f"/sites/uniqlo-id/{rel}", "slides": slides,
                             "isBestseller": any(f.get("code") == "bestseller" or "best" in str(f.get("name", "")).lower() for f in (product.get("representative", {}).get("flags", {}).get("productFlags", []) + product.get("representative", {}).get("flags", {}).get("priceFlags", [])))})
    (ROOT / "docs/research/uniqlo-id/products-index.json").write_text(json.dumps(products, ensure_ascii=False, indent=2))

    # favicon / logo
    add("https://asset.uniqlo.com/logotypes/uniqlo_roman_64.png", "images/uniqlo-favicon.png")

    # De-dupe by destination
    unique: dict[str, str] = {}
    for url, rel in items:
        unique.setdefault(rel, url)
    ASSET_MAP_PATH.write_text(json.dumps([{"url": u, "local": r} for r, u in unique.items()], indent=2))
    print(f"assets: {len(unique)}")

    failures = []

    def fetch(pair: tuple[str, str]) -> tuple[str, str, int]:
        url, rel = pair
        dest = PUBLIC / rel
        if dest.exists() and dest.stat().st_size > 500:
            return rel, "cached", dest.stat().st_size
        dest.parent.mkdir(parents=True, exist_ok=True)
        last = None
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
                with urllib.request.urlopen(req, timeout=90) as res:
                    body = res.read()
                dest.write_bytes(body)
                return rel, "ok", len(body)
            except Exception as exc:  # noqa: BLE001
                last = exc
        return rel, f"FAIL {last}", 0

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        for rel, status, size in pool.map(fetch, ((url, rel) for rel, url in unique.items())):
            if status.startswith("FAIL"):
                failures.append((rel, status))
                print("FAIL", rel, status)
            else:
                print(f"{status:6s} {size:>9d}  {rel}")
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    main()
