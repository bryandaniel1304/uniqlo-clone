"use client";

import Link from "next/link";
import type { KeyboardEvent, MouseEvent } from "react";
import {
  AccountIcon,
  CartIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UniqloLogo,
} from "./icons";
import { LIVE } from "./types";

type TabKey = "women" | "men" | "kids" | "baby";

type HeaderProps = {
  tickerVisible: boolean;
  onDismissTicker: () => void;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
  wishlistCount: number;
  cartCount: number;
};

const GENDER_TABS: { key: TabKey; label: string; href: string }[] = [
  { key: "women", label: "Wanita", href: "/" },
  { key: "men", label: "Pria", href: LIVE.men },
  { key: "kids", label: "Anak", href: LIVE.kids },
  { key: "baby", label: "Bayi", href: LIVE.baby },
];

function handleExternalTab(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (href.startsWith("/")) return;
  event.preventDefault();
  window.location.assign(href);
}

function stopSpaceScroll(event: KeyboardEvent<HTMLAnchorElement>) {
  if (event.key === " ") event.preventDefault();
}

export function Header({
  tickerVisible,
  onDismissTicker,
  onOpenSearch,
  onOpenMenu,
  onOpenWishlist,
  onOpenAccount,
  onOpenCart,
  wishlistCount,
  cartCount,
}: HeaderProps) {
  return (
    <>
      <div className="uq-mask" aria-hidden="true" />

      <header className="uq-header">
        <h1 className="uq-visually-hidden">UNIQLO</h1>
        <div className="uq-header-inner">
          <div className="uq-header-left">
            <Link className="uq-logo" href="/" aria-label="UNIQLO">
              <UniqloLogo />
            </Link>
            <nav className="uq-gender-tabs uq-gender-tabs--desktop" role="tablist" aria-label="Kategori pilihan">
              {GENDER_TABS.map((tab) => {
                const active = tab.key === "women";
                if (active) {
                  return (
                    <Link
                      key={tab.key}
                      className="uq-gender-tab is-active"
                      href="/"
                      role="tab"
                      aria-selected="true"
                    >
                      <span>{tab.label}</span>
                    </Link>
                  );
                }
                return (
                  <a
                    key={tab.key}
                    className="uq-gender-tab"
                    href={tab.href}
                    role="tab"
                    aria-selected="false"
                    onClick={(event) => handleExternalTab(event, tab.href)}
                    onKeyDown={stopSpaceScroll}
                  >
                    <span>{tab.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="uq-header-right">
            <button
              type="button"
              className="uq-search-pill"
              aria-label="Buka kolom pencarian produk"
              onClick={onOpenSearch}
            >
              <span className="uq-search-desktop">Apa yang Anda cari?</span>
              <span className="uq-search-mobile">Cari</span>
              <SearchIcon className="uq-search-icon" />
            </button>

            <a
              className="uq-icon-btn uq-wishlist-btn"
              href={LIVE.wishlist}
              aria-label="Wishlist"
              onClick={(event) => {
                event.preventDefault();
                onOpenWishlist();
              }}
            >
              <HeartIcon filled={wishlistCount > 0} />
              {wishlistCount > 0 ? <span className="uq-icon-count">{wishlistCount}</span> : null}
            </a>

            <a
              className="uq-icon-btn uq-account-btn"
              href={LIVE.member}
              aria-label="Keanggotaan / Riwayat pembelian"
              onClick={(event) => {
                event.preventDefault();
                onOpenAccount();
              }}
            >
              <AccountIcon />
            </a>

            <a
              className="uq-icon-btn"
              href={LIVE.cart}
              aria-label="Keranjang"
              onClick={(event) => {
                event.preventDefault();
                onOpenCart();
              }}
            >
              <CartIcon />
              {cartCount > 0 ? <span className="uq-icon-count">{cartCount}</span> : null}
            </a>

            <button
              type="button"
              id="menuIcon"
              className="uq-icon-btn"
              aria-label="Kategori produk"
              onClick={onOpenMenu}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <nav className="uq-mobile-tabs" role="tablist" aria-label="Kategori pilihan">
        {GENDER_TABS.map((tab) => {
          const active = tab.key === "women";
          if (active) {
            return (
              <Link key={tab.key} className="uq-mobile-tab is-active" href="/" role="tab" aria-selected="true">
                {tab.label}
              </Link>
            );
          }
          return (
            <a
              key={tab.key}
              className="uq-mobile-tab"
              href={tab.href}
              role="tab"
              aria-selected="false"
              onClick={(event) => handleExternalTab(event, tab.href)}
            >
              {tab.label}
            </a>
          );
        })}
        <span className="uq-mobile-tab-indicator" aria-hidden="true" />
      </nav>

      {tickerVisible ? (
        <div className="uq-ticker-fixed">
          <div className="uq-ticker-container">
            <div className="uq-ticker">
              <a
                className="uq-ticker-link"
                href="https://www.uniqlo.com/id/id/special-feature/service/click-and-collect"
                target="_self"
              >
                <p>Tidak perlu antre! Pilih salah satu layanan pengiriman online kami. Cek di sini.</p>
              </a>
              <button
                type="button"
                className="uq-icon-btn uq-ticker-close"
                aria-label="Dismiss"
                onClick={onDismissTicker}
              >
                <CloseIcon />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
