"use client";

import { useState } from "react";
import { CloseIcon } from "./icons";
import { COOKIE_POLICY_URL } from "./types";

export type CookieConsentValue = "accepted" | "rejected" | "custom";

type CookieNoticeProps = {
  onConsent: (value: CookieConsentValue) => void;
};

type PreferenceKey = "performance" | "functional" | "targeting";

const PREFERENCE_ROWS: { key: PreferenceKey; title: string; description: string }[] = [
  {
    key: "performance",
    title: "Tujuan kinerja",
    description: "Cookie ini membantu kami menghitung kunjungan dan sumber lalu lintas agar kami dapat mengukur serta meningkatkan kinerja situs.",
  },
  {
    key: "functional",
    title: "Tujuan fungsional",
    description: "Cookie ini memungkinkan situs mengingat pilihan Anda, seperti preferensi bahasa atau ukuran tampilan.",
  },
  {
    key: "targeting",
    title: "Tujuan penargetan",
    description: "Cookie ini digunakan untuk menampilkan iklan dan konten yang relevan bagi Anda.",
  },
];

export function CookieNotice({ onConsent }: CookieNoticeProps) {
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [prefs, setPrefs] = useState<Record<PreferenceKey, boolean>>({
    performance: true,
    functional: true,
    targeting: true,
  });

  const toggle = (key: PreferenceKey) => {
    setPrefs((current) => ({ ...current, [key]: !current[key] }));
  };

  if (prefsOpen) {
    return (
      <div className="uq-cookie-prefs-layer">
        <div
          className="uq-cookie-prefs"
          role="dialog"
          aria-modal="true"
          aria-label="Pusat Preferensi Privasi"
        >
          <div className="uq-cookie-prefs-head">
            <h2>Pusat Preferensi Privasi</h2>
            <button
              type="button"
              className="uq-cookie-prefs-close"
              aria-label="Tutup pusat preferensi"
              onClick={() => setPrefsOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>
          <p className="uq-cookie-prefs-desc">
            Saat Anda mengunjungi situs web, situs tersebut dapat menyimpan atau mengambil
            informasi di peramban Anda, sebagian besar dalam bentuk cookie. Informasi ini
            mungkin tentang Anda, preferensi Anda, atau perangkat Anda.
          </p>

          <div className="uq-cookie-pref-row">
            <div>
              <div className="uq-cookie-pref-title">Tujuan yang sangat diperlukan</div>
              <div className="uq-cookie-pref-text">
                Selalu Aktif. Diperlukan agar situs web dapat berfungsi dan tidak dapat
                dinonaktifkan.
              </div>
            </div>
            <span className="uq-cookie-always">Selalu Aktif</span>
          </div>

          {PREFERENCE_ROWS.map((row) => (
            <label className="uq-cookie-pref-row" key={row.key}>
              <span>
                <span className="uq-cookie-pref-title">{row.title}</span>
                <span className="uq-cookie-pref-text">{row.description}</span>
              </span>
              <span className="uq-cookie-switch">
                <input
                  type="checkbox"
                  checked={prefs[row.key]}
                  onChange={() => toggle(row.key)}
                  aria-label={row.title}
                />
                <span className="uq-cookie-switch-track" aria-hidden="true" />
              </span>
            </label>
          ))}

          <div className="uq-cookie-prefs-actions">
            <button
              type="button"
              className="uq-cookie-prefs-confirm"
              onClick={() => onConsent("custom")}
            >
              Konfirmasi Pilihan Saya
            </button>
            <button
              type="button"
              className="uq-cookie-prefs-reject"
              onClick={() => onConsent("rejected")}
            >
              Tolak Semua
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="uq-cookie" role="region" aria-label="Pemberitahuan Cookie">
      <div className="uq-cookie-panel" role="dialog" aria-label="Pemberitahuan Cookie">
        <h2 className="uq-cookie-title">Pemberitahuan Cookie</h2>
        <div className="uq-cookie-text">
          UNIQLO menggunakan pelacak (seperti Cookie atau SDK) untuk :
          <br />
          • Tujuan yang sangat diperlukan <br />
          • Tujuan kinerja <br />
          • Tujuan fungsional <br />
          • Tujuan penargetan <br />
          <br />
          Jika Anda memilih Terima Semua, Anda menyetujui penggunaan semua pelacak kami.
          <br />
          Jika Anda memilih Tolak Semua, Anda menolak pelacak yang memerlukan persetujuan
          Anda dan tidak akan memiliki akses ke penawaran atau konten yang dipersonalisasi.
          <br />
          Jika Anda memilih Preferensi, Anda dapat memilih apakah dan sejauh mana Anda
          menyetujui penggunaan pelacak pada aplikasi kami.
          <br />
          <br />
          Anda dapat menarik persetujuan Anda kapan saja dengan mengeklik tautan dalam kami{" "}
          <a href={COOKIE_POLICY_URL} target="_blank" rel="noreferrer" aria-label="Kebijakan Cookie">
            Kebijakan Cookie
          </a>
        </div>

        <div className="uq-cookie-actions">
          <button type="button" className="uq-cookie-accept" onClick={() => onConsent("accepted")}>
            Terima Semua
          </button>
          <button type="button" className="uq-cookie-reject" onClick={() => onConsent("rejected")}>
            Tolak Semua
          </button>
          <button
            type="button"
            className="uq-cookie-prefs-btn"
            aria-label="Preferensi, Membuka dialog pusat preferensi"
            onClick={() => setPrefsOpen(true)}
          >
            Preferensi
          </button>
        </div>
      </div>
    </div>
  );
}
