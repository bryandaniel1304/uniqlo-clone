"use client";

import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, HeartIcon } from "./icons";
import { formatRupiah, type ProductData } from "./types";

type ProductTilesProps = {
  products: ProductData[];
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
};

function ProductTile({
  product,
  wishlisted,
  onToggleWishlist,
}: {
  product: ProductData;
  wishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}) {
  const [activeSlide, setActiveSlide] = useState(product.initialSlide);
  const safeIndex = activeSlide >= 0 && activeSlide < product.slides.length ? activeSlide : 0;
  const currentSlide = product.slides[safeIndex] ?? product.slides[0];
  const activeColorCode = currentSlide?.type === "main" ? currentSlide.colorDisplayCode : null;
  const currentPrice = formatRupiah(product.price);
  const originalPrice = product.originalPrice ? formatRupiah(product.originalPrice) : null;
  const offer = product.limitedOfferLabel;
  const slideCount = product.slides.length;

  const step = (direction: 1 | -1) => {
    if (slideCount < 2) return;
    setActiveSlide((index) => (index + direction + slideCount) % slideCount);
  };

  return (
    <article className={`uq-tile${offer ? " uq-tile--sale" : ""}`}>
      <div className="uq-tile-media-wrap">
        <a
          className="uq-tile-media-link"
          href={product.href}
          aria-label={`${product.name}, ${currentPrice}${offer ? `, ${offer}` : ""}`}
        >
          <div className="uq-tile-media">
            {currentSlide ? (
              <img
                className="uq-tile-img"
                src={currentSlide.src}
                alt={product.name}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            ) : null}
            {product.isBestseller ? <span className="uq-tile-bestseller">Bestseller</span> : null}
          </div>
        </a>

        {slideCount > 1 ? (
          <>
            <button
              type="button"
              className="uq-tile-arrow uq-tile-arrow--prev"
              aria-label="Gambar sebelumnya"
              onClick={() => step(-1)}
            >
              <ArrowLeftIcon />
            </button>
            <button
              type="button"
              className="uq-tile-arrow uq-tile-arrow--next"
              aria-label="Gambar berikutnya"
              onClick={() => step(1)}
            >
              <ArrowRightIcon />
            </button>
          </>
        ) : null}
      </div>

      <div className="uq-tile-info">
        <div className="uq-tile-info-top">
          <div className="uq-tile-chips" aria-label="Pilihan warna">
            {product.colors.map((color) => {
              const active = color.displayCode === activeColorCode;
              return (
                <button
                  key={color.displayCode}
                  type="button"
                  className={`uq-chip${active ? " is-active" : ""}`}
                  aria-label={`Warna ${color.name}`}
                  aria-pressed={active}
                  title={color.name}
                  onClick={() => setActiveSlide(color.slideIndex)}
                >
                  <img src={color.chip} alt="" width={18} height={18} loading="eager" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`uq-tile-heart${wishlisted ? " is-active" : ""}`}
            aria-label={wishlisted ? "Hapus dari wishlist" : "Tambahkan ke wishlist"}
            aria-pressed={wishlisted}
            onClick={() => onToggleWishlist(product.id)}
          >
            <HeartIcon filled={wishlisted} />
          </button>
        </div>

        <a className="uq-tile-text" href={product.href}>
          <div className="uq-tile-name">{product.name}</div>
          <div className="uq-tile-prices">
            <div className="uq-tile-price-row">
              <div className={`uq-tile-price${offer ? " is-sale" : ""}`}>{currentPrice}</div>
              {originalPrice ? <div className="uq-tile-original">{originalPrice}</div> : null}
            </div>
            {offer ? <p className="uq-tile-offer">{offer}</p> : null}
          </div>
        </a>
      </div>
    </article>
  );
}

export function ProductTiles({ products, wishlist, onToggleWishlist }: ProductTilesProps) {
  return (
    <section className="uq-products" aria-label="Pilihan produk">
      <div className="uq-products-inner">
        <div className="uq-product-grid">
          {products.map((product) => (
            <ProductTile
              key={product.id}
              product={product}
              wishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
