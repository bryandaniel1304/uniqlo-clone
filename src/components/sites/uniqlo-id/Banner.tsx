"use client";

import { useEffect, useRef, useState } from "react";
import { PauseCircleIcon, PlayCircleIcon } from "./icons";
import type { BannerData } from "./types";

type BannerProps = {
  banner: BannerData;
  hero?: boolean;
};

export function Banner({ banner, hero = false }: BannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 960px)");
    const sync = () => setIsDesktop(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise) {
      playPromise.then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const hasText = !hero && Boolean(banner.title || banner.description || banner.priceText);
  const isVideo = banner.kind === "video";
  const titleId = `uq-banner-title-${banner.slug}`;

  return (
    <section
      className={`uq-banner${hero ? " uq-banner--hero" : ""}${hasText ? " uq-banner--with-text" : ""}`}
      aria-labelledby={hasText && banner.title ? titleId : undefined}
      aria-label={!hasText ? "Promo UNIQLO" : undefined}
    >
      <a
        className="uq-banner-link"
        href={banner.href}
        aria-label={hasText ? undefined : "Promo UNIQLO"}
      >
        {isVideo ? (
          <video
            ref={videoRef}
            className="uq-banner-media"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={isDesktop ? banner.desktopImage : banner.mobileImage}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            disablePictureInPicture
            tabIndex={-1}
          >
            <source media="(min-width: 960px)" src={banner.desktopVideo} />
            <source media="(max-width: 959px)" src={banner.mobileVideo} />
          </video>
        ) : (
          <picture>
            <source media="(min-width: 960px)" srcSet={banner.desktopImage} />
            <img
              className="uq-banner-media"
              src={banner.mobileImage}
              alt={banner.title || banner.badgeAlt || ""}
              draggable={false}
            />
          </picture>
        )}

        {hasText ? (
          <div className="uq-banner-text">
            {banner.badge ? (
              <div className="uq-banner-logo">
                <img src={banner.badge} alt={banner.badgeAlt ?? ""} draggable={false} />
              </div>
            ) : null}

            {banner.title ? (
              <p id={titleId} className="uq-banner-title">
                {banner.title}
              </p>
            ) : null}

            {banner.description ? (
              <p className="uq-banner-desc">{banner.description}</p>
            ) : null}

            {banner.variant === "withPrice" && banner.priceText ? (
              <div
                className={`uq-banner-prices${
                  banner.variant === "withPrice" && banner.priceText && !banner.dualPriceText
                    ? " is-single"
                    : ""
                }`}
              >
                <div className="uq-banner-price-row">
                  <p
                    className={`uq-banner-price${
                      banner.priceTextColor === "red" ? " is-red" : ""
                    }`}
                  >
                    {banner.priceText}
                  </p>
                </div>
                {banner.dualPriceText ? (
                  <div className="uq-banner-dual-row">
                    <p className="uq-banner-dual">{banner.dualPriceText}</p>
                  </div>
                ) : null}
                {banner.priceLabel ? (
                  <p
                    className={`uq-banner-offer${
                      banner.priceTextColor === "red" ? " is-red" : ""
                    }`}
                  >
                    {banner.priceLabel}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </a>

      {isVideo ? (
        <div className="uq-video-control">
          <button
            type="button"
            className="uq-video-toggle"
            aria-label={playing ? "pause" : "play"}
            onClick={togglePlayback}
          >
            {playing ? <PauseCircleIcon /> : <PlayCircleIcon />}
          </button>
          <div className="uq-video-tooltip" role="tooltip">
            <div>Putar / Pause</div>
            <div>Video</div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
