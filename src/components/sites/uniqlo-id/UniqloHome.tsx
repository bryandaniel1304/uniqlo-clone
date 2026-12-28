"use client";

/* eslint-disable react-hooks/set-state-in-effect -- hydration/bootstrap state is read from browser storage after mount */

import { useCallback, useEffect, useMemo, useState } from "react";
import { Banner } from "./Banner";
import { AppPromo, Categories } from "./Categories";
import { CookieNotice, type CookieConsentValue } from "./CookieNotice";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ArrowUpIcon } from "./icons";
import {
  AccountDialog,
  CartDrawer,
  MenuDrawer,
  SearchOverlay,
  WishlistDrawer,
} from "./Overlays";
import { ProductTiles } from "./ProductTiles";
import { homeData, type ProductData } from "./types";

const STORAGE_KEYS = {
  consent: "uniqlo-clone-cookie-consent",
  wishlist: "uniqlo-clone-wishlist",
  tickerDismissed: "uniqlo-clone-ticker-dismissed",
} as const;

type PanelState = "menu" | "wishlist" | "cart" | "account" | null;

export function UniqloHome() {
  const [tickerVisible, setTickerVisible] = useState(true);
  const [cookiePromptOpen, setCookiePromptOpen] = useState(false);
  const [cookieNoticeKey, setCookieNoticeKey] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const [panel, setPanel] = useState<PanelState>(null);
  const [menuMode, setMenuMode] = useState<"menu" | "categories">("menu");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [backToTopVisible, setBackToTopVisible] = useState(false);

  const allProducts = useMemo<ProductData[]>(
    () => [
      ...homeData.carousels["1"],
      ...homeData.carousels["2"],
      ...homeData.carousels["3"],
      ...homeData.carousels["4"],
    ],
    [],
  );

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEYS.consent)) {
        setCookiePromptOpen(false);
      } else {
        setCookiePromptOpen(true);
      }
      if (window.localStorage.getItem(STORAGE_KEYS.tickerDismissed) === "1") {
        setTickerVisible(false);
      }
      const storedWishlist = window.localStorage.getItem(STORAGE_KEYS.wishlist);
      if (storedWishlist) {
        const parsed: unknown = JSON.parse(storedWishlist);
        if (Array.isArray(parsed)) {
          setWishlist(parsed.filter((value): value is string => typeof value === "string"));
        }
      }
    } catch {
      setCookiePromptOpen(true);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setBackToTopVisible(window.scrollY > 650);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const persistWishlist = useCallback((next: string[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(next));
    } catch {
      // Storage can be unavailable in private mode; the in-memory state still works.
    }
  }, []);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlist((current) => {
        const next = current.includes(id)
          ? current.filter((item) => item !== id)
          : [...current, id];
        persistWishlist(next);
        return next;
      });
    },
    [persistWishlist],
  );

  const removeWishlist = useCallback(
    (id: string) => {
      setWishlist((current) => {
        const next = current.filter((item) => item !== id);
        persistWishlist(next);
        return next;
      });
    },
    [persistWishlist],
  );

  const dismissTicker = useCallback(() => {
    setTickerVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEYS.tickerDismissed, "1");
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const closePanels = useCallback(() => setPanel(null), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const openMenu = useCallback((mode: "menu" | "categories") => {
    setSearchOpen(false);
    setMenuMode(mode);
    setPanel("menu");
  }, []);

  const openSearch = useCallback(() => {
    setPanel(null);
    setSearchKey((key) => key + 1);
    setSearchOpen(true);
  }, []);

  const openCookieSettings = useCallback(() => {
    setCookieNoticeKey((key) => key + 1);
    setCookiePromptOpen(true);
  }, []);

  const handleConsent = useCallback((value: CookieConsentValue) => {
    setCookiePromptOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEYS.consent, value);
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const banner = (slug: string) => homeData.banners[slug];

  return (
    <div className="uq-site">
      <Header
        tickerVisible={tickerVisible}
        onDismissTicker={dismissTicker}
        onOpenSearch={openSearch}
        onOpenMenu={() => openMenu("menu")}
        onOpenWishlist={() => setPanel("wishlist")}
        onOpenAccount={() => setPanel("account")}
        onOpenCart={() => setPanel("cart")}
        wishlistCount={wishlist.length}
        cartCount={0}
      />

      <main id="page-content" className="uq-main">
        <Banner banner={homeData.hero} hero />

        <Categories
          categories={homeData.categories}
          onOpenAllCategories={() => openMenu("categories")}
        />

        <AppPromo apps={homeData.apps} />

        <Banner banner={banner("outerwear")} />
        <ProductTiles
          products={homeData.carousels["1"]}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
        />

        <Banner banner={banner("new-style")} />
        <div className="uq-spacer-16" aria-hidden="true" />
        <Banner banner={banner("jeans-barel")} />
        <ProductTiles
          products={homeData.carousels["2"]}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
        />

        <Banner banner={banner("holiday")} />
        <div className="uq-spacer-16" aria-hidden="true" />
        <Banner banner={banner("celana-rileks")} />
        <div className="uq-spacer-16" aria-hidden="true" />
        <Banner banner={banner("tshirt-mini")} />
        <ProductTiles
          products={homeData.carousels["3"]}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
        />

        <Banner banner={banner("workwear")} />
        <div className="uq-spacer-16" aria-hidden="true" />
        <Banner banner={banner("cardigan-pointelle")} />
        <ProductTiles
          products={homeData.carousels["4"]}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
        />

        <Banner banner={banner("lounge-underwear")} />
        <div className="uq-spacer-16" aria-hidden="true" />
        <Banner banner={banner("summer-essentials")} />
        <div className="uq-spacer-16" aria-hidden="true" />
      </main>

      <Footer onOpenCookieSettings={openCookieSettings} />

      {backToTopVisible ? (
        <button
          type="button"
          className="uq-back-to-top"
          aria-label="Kembali ke atas"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUpIcon />
        </button>
      ) : null}

      <SearchOverlay key={searchKey} open={searchOpen} onClose={closeSearch} products={allProducts} />

      <MenuDrawer
        open={panel === "menu"}
        mode={menuMode}
        onClose={closePanels}
        categories={homeData.categories}
      />
      <WishlistDrawer
        open={panel === "wishlist"}
        onClose={closePanels}
        wishlist={wishlist}
        products={allProducts}
        onRemove={removeWishlist}
      />
      <CartDrawer open={panel === "cart"} onClose={closePanels} />
      <AccountDialog open={panel === "account"} onClose={closePanels} />

      {cookiePromptOpen ? (
        <CookieNotice key={cookieNoticeKey} onConsent={handleConsent} />
      ) : null}
    </div>
  );
}
