"use client";

import type { AppData, CategoryData } from "./types";

type CategoriesProps = {
  categories: CategoryData[];
  onOpenAllCategories: () => void;
};

export function Categories({ categories, onOpenAllCategories }: CategoriesProps) {
  return (
    <nav className="uq-categories" id="homeCategoryList" aria-label="Kategori">
      <div className="uq-container">
        <h2 className="uq-cat-title">Cari berdasarkan kategori</h2>

        <div className="uq-cat-grid">
          {categories.map((category) => (
            <a key={category.slug} className="uq-cat-item" href={category.href}>
              <div className="uq-cat-img-wrap">
                <img src={category.image} alt={category.title} width={160} height={160} loading="eager" />
              </div>
              <div className="uq-cat-label">{category.title}</div>
            </a>
          ))}
        </div>

        <div className="uq-cat-button-row">
          <button type="button" className="uq-cat-button" onClick={onOpenAllCategories}>
            <span>LIHAT SEMUA KATEGORI</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export function AppPromo({ apps }: { apps: AppData[] }) {
  return (
    <section className="uq-apps" aria-label="Recommended App">
      <h2 className="uq-apps-title">Recommended App</h2>
      <div className="uq-apps-list">
        {apps.map((app) => (
          <div className="uq-app" key={app.name}>
            <img className="uq-app-icon" src={app.icon} alt={app.name} width={48} height={48} loading="eager" />
            <div className="uq-app-text">
              <div className="uq-app-name">{app.name}</div>
              <div className="uq-app-desc">{app.description}</div>
            </div>
            <a className="uq-app-button" href={app.buttonLink} target="_blank" rel="noreferrer">
              {app.buttonText}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
