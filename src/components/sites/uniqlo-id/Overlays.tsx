"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightIcon,
  CartIcon,
  ChevronRightIcon,
  CloseIcon,
  HeartIcon,
  SearchIcon,
  UniqloLogo,
} from "./icons";
import {
  formatRupiah,
  LIVE,
  type CategoryData,
  type ProductData,
} from "./types";

const TRENDING_SEARCHES = [
  "jaket parka",
  "jeans",
  "cardigan",
  "heattech",
  "t-shirt mini",
  "airism",
];

function useLockBodyScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);
}

export function SearchOverlay({
  open,
  onClose,
  products,
}: {
  open: boolean;
  onClose: () => void;
  products: ProductData[];
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useLockBodyScroll(open);
  useEscape(open, onClose);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  const normalized = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) return [];
    return products.filter((product) => {
      if (product.name.toLowerCase().includes(normalized)) return true;
      if (product.id.toLowerCase().includes(normalized)) return true;
      return product.colors.some(
        (color) =>
          color.name.toLowerCase().includes(normalized) ||
          color.displayCode.includes(normalized),
      );
    });
  }, [normalized, products]);

  if (!open) return null;

  return (
    <div className="uq-search-layer" role="dialog" aria-modal="true" aria-label="Pencarian produk">
      <button type="button" className="uq-overlay-backdrop" aria-label="Tutup pencarian" onClick={onClose} />
      <div className="uq-search-panel">
        <div className="uq-search-container">
          <div className="uq-search-row">
            <div className="uq-search-field">
              <SearchIcon className="uq-search-field-icon" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Apa yang Anda cari?"
                aria-label="Cari produk"
                autoComplete="off"
                enterKeyHint="search"
              />
              {query ? (
                <button
                  type="button"
                  className="uq-search-clear"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                >
                  <CloseIcon />
                </button>
              ) : null}
            </div>
            <button type="button" className="uq-search-cancel" onClick={onClose}>
              Batal
            </button>
          </div>

          <div className="uq-search-body">
            {!normalized ? (
              <>
                <h2 className="uq-search-heading">Pencarian populer</h2>
                <div className="uq-search-chips">
                  {TRENDING_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      className="uq-search-chip"
                      onClick={() => setQuery(term)}
                    >
                      {term}
                    </button>
                  ))}
                </div>
                <h2 className="uq-search-heading uq-search-heading--second">Kategori populer</h2>
                <div className="uq-search-quick-links">
                  <a href={LIVE.men}>Pria</a>
                  <a href={LIVE.kids}>Anak</a>
                  <a href={LIVE.baby}>Bayi</a>
                  <a href="https://www.uniqlo.com/id/id/feature/limited-offers/women">Limited Offers</a>
                  <a href="https://www.uniqlo.com/id/id/feature/new/women">New Arrivals</a>
                </div>
              </>
            ) : results.length > 0 ? (
              <>
                <div className="uq-search-count">
                  {results.length} hasil untuk “{query.trim()}”
                </div>
                <ul className="uq-search-results">
                  {results.map((product) => (
                    <li key={product.id}>
                      <a className="uq-search-result" href={product.href}>
                        <img src={product.image} alt={product.name} width={64} height={85} loading="eager" />
                        <span className="uq-search-result-text">
                          <span className="uq-search-result-name">{product.name}</span>
                          <span className="uq-search-result-prices">
                            <span className={product.limitedOfferLabel ? "is-sale" : ""}>
                              {formatRupiah(product.price)}
                            </span>
                            {product.originalPrice ? (
                              <span className="uq-search-result-original">
                                {formatRupiah(product.originalPrice)}
                              </span>
                            ) : null}
                          </span>
                        </span>
                        <span className="uq-search-result-arrow" aria-hidden="true">
                          <ArrowRightIcon />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="uq-search-empty">
                <p>Tidak ada hasil untuk “{query.trim()}”.</p>
                <span>Coba kata kunci lain seperti “jeans”, “cardigan”, atau “heattech”.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MenuDrawer({
  open,
  mode,
  onClose,
  categories,
}: {
  open: boolean;
  mode: "menu" | "categories";
  onClose: () => void;
  categories: CategoryData[];
}) {
  useLockBodyScroll(open);
  useEscape(open, onClose);

  if (!open) return null;

  return (
    <div className="uq-drawer-layer" role="dialog" aria-modal="true" aria-label={mode === "categories" ? "Semua Kategori" : "Menu"}>
      <button type="button" className="uq-overlay-backdrop" aria-label="Tutup menu" onClick={onClose} />
      <aside className="uq-menu-panel">
        <div className="uq-menu-head">
          <Link className="uq-menu-logo" href="/" aria-label="UNIQLO">
            <UniqloLogo width={60} height={27} />
          </Link>
          <h2 className="uq-menu-title">{mode === "categories" ? "Semua Kategori" : "Menu"}</h2>
          <button type="button" className="uq-panel-close" aria-label="Tutup menu" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="uq-menu-body">
          {mode === "menu" ? (
            <>
              <div className="uq-menu-gender">
                <Link href="/" className="is-active">Wanita</Link>
                <a href={LIVE.men}>Pria</a>
                <a href={LIVE.kids}>Anak</a>
                <a href={LIVE.baby}>Bayi</a>
              </div>
              <div className="uq-menu-section-title">Kategori</div>
              <ul className="uq-menu-list">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <a href={category.href}>
                      <img src={category.image} alt="" width={44} height={44} loading="eager" />
                      <span>{category.title}</span>
                      <ChevronRightIcon />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="uq-menu-account">
                <a className="uq-menu-login" href={LIVE.member}>
                  Masuk / Daftar
                </a>
                <a className="uq-menu-wishlist" href={LIVE.wishlist}>
                  <HeartIcon /> Wishlist
                </a>
              </div>
            </>
          ) : (
            <div className="uq-menu-category-grid">
              {categories.map((category) => (
                <a key={category.slug} href={category.href}>
                  <span className="uq-menu-cat-img">
                    <img src={category.image} alt="" width={80} height={80} loading="eager" />
                  </span>
                  <span>{category.title}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export function WishlistDrawer({
  open,
  onClose,
  wishlist,
  products,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  wishlist: string[];
  products: ProductData[];
  onRemove: (id: string) => void;
}) {
  useLockBodyScroll(open);
  useEscape(open, onClose);

  if (!open) return null;
  const items = products.filter((product) => wishlist.includes(product.id));

  return (
    <div className="uq-drawer-layer" role="dialog" aria-modal="true" aria-label="Wishlist">
      <button type="button" className="uq-overlay-backdrop" aria-label="Tutup wishlist" onClick={onClose} />
      <aside className="uq-side-panel">
        <div className="uq-side-head">
          <h2>Wishlist</h2>
          <button type="button" className="uq-panel-close" aria-label="Tutup wishlist" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        {items.length === 0 ? (
          <div className="uq-side-empty">
            <HeartIcon size={40} />
            <p>Wishlist Anda masih kosong.</p>
            <span>Simpan produk favorit Anda dengan menekan ikon hati pada produk.</span>
            <button type="button" onClick={onClose}>Mulai belanja</button>
          </div>
        ) : (
          <ul className="uq-side-list">
            {items.map((product) => (
              <li key={product.id}>
                <a href={product.href} className="uq-side-item">
                  <img src={product.image} alt={product.name} width={72} height={96} loading="eager" />
                  <span>
                    <span className="uq-side-item-name">{product.name}</span>
                    <span className="uq-side-item-price">{formatRupiah(product.price)}</span>
                  </span>
                </a>
                <button
                  type="button"
                  className="uq-side-remove"
                  aria-label={`Hapus ${product.name} dari wishlist`}
                  onClick={() => onRemove(product.id)}
                >
                  <CloseIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  useLockBodyScroll(open);
  useEscape(open, onClose);

  if (!open) return null;

  return (
    <div className="uq-drawer-layer" role="dialog" aria-modal="true" aria-label="Keranjang">
      <button type="button" className="uq-overlay-backdrop" aria-label="Tutup keranjang" onClick={onClose} />
      <aside className="uq-side-panel">
        <div className="uq-side-head">
          <h2>Keranjang</h2>
          <button type="button" className="uq-panel-close" aria-label="Tutup keranjang" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <div className="uq-side-empty">
          <CartIcon size={40} />
          <p>Keranjang belanja Anda kosong.</p>
          <span>Temukan pakaian favorit Anda di halaman utama atau lanjutkan belanja di UNIQLO.</span>
          <a href={LIVE.women}>Mulai belanja</a>
        </div>
      </aside>
    </div>
  );
}

export function AccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useLockBodyScroll(open);
  useEscape(open, onClose);

  if (!open) return null;

  return (
    <div className="uq-modal-layer" role="dialog" aria-modal="true" aria-label="Masuk ke UNIQLO">
      <button type="button" className="uq-overlay-backdrop" aria-label="Tutup" onClick={onClose} />
      <div className="uq-account-modal">
        <button type="button" className="uq-panel-close" aria-label="Tutup" onClick={onClose}>
          <CloseIcon />
        </button>
        <div className="uq-account-logo">
          <UniqloLogo width={75} height={34} />
        </div>
        <h2>Masuk ke UNIQLO</h2>
        <p>
          Masuk untuk menikmati benefit anggota, menyimpan wishlist, dan melihat riwayat
          pembelian Anda.
        </p>
        <a className="uq-account-primary" href={LIVE.member}>
          Masuk / Daftar
        </a>
        <button type="button" className="uq-account-secondary" onClick={onClose}>
          Nanti saja
        </button>
      </div>
    </div>
  );
}
