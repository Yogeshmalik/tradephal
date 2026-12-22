import { useLanguage } from "../locales/Language.jsx";
import { useState } from "react";
import {
  brandTagline,
  brandColors,
  brandLogos,
  brandMarks,
  brandIcons,
} from "../content/brandAssets.js";
import { routeOverview } from "../content/routeOverview.js";
import "../styles/brand-page.css";
const base = "/icons/brand/";
function AssetCard({ item, png = false }) {
  const { t } = useLanguage();
  const [name, file, dark] = item;
  return (
    <article className="brand-asset">
      <div className={`brand-asset-preview${dark ? " brand-asset-dark" : ""}`}>
        <img
          src={`${base}${file}.svg`}
          alt={`TradePhal ${t(name)}`}
          loading="lazy"
        />
      </div>
      <h3>{t(name)}</h3>
      <div className="brand-downloads">
        <a href={`${base}${file}.svg`} download>
          SVG
        </a>
        {png && (
          <a href={`${base}${file}.png`} download>
            PNG
          </a>
        )}
      </div>
    </article>
  );
}
export default function BrandPage({ secondaryTagline }) {
  const { t } = useLanguage();
  const [notice, setNotice] = useState(null);
  async function copyColor(hex) {
    try {
      await globalThis.navigator.clipboard.writeText(hex);
      setNotice({ key: "Copied", hex });
    } catch {
      setNotice({ key: "Copy manually:", hex });
    }
  }
  return (
    <main className="brand-page">
      <header className="brand-hero">
        <p className="brand-kicker">{t("BRAND RESOURCES / MEDIA KIT")}</p>
        <h1>{t("Brand")}</h1>
        <img
          src={`${base}logo-horizontal-inverse.svg`}
          alt="TradePhal"
          width="370"
          height="76"
        />
        <h2>{t(brandTagline)}</h2>
        <p>{t(routeOverview["/brand"][1])}</p>
        <div className="brand-downloads">
          <a
            className="brand-download-primary"
            href="/brand-assets/tradephal-brand-kit.zip"
            download
          >
            {t("Download complete brand kit (ZIP)")}
          </a>
          <a href="/brand-assets/tradephal-brand-guidelines.pdf" download>
            {t("Brand guidelines (PDF)")} · {t("English document")}
          </a>
        </div>
      </header>
      <section>
        <h2>{t("Logos")}</h2>
        <p>
          {t(
            "Use the full wordmark when space allows. Choose the inverse version on dark backgrounds and the stacked version for square formats.",
          )}
        </p>
        <div className="brand-grid">
          {brandLogos
            .filter((_, i) => i === 0 || i === 2)
            .map((item) => (
              <AssetCard key={item[1]} item={item} png />
            ))}
        </div>
        <details className="compact-disclosure brand-variants">
          <summary>{t("More logo variations")}</summary>
          <div className="brand-grid">
            {brandLogos
              .filter((_, i) => i !== 0 && i !== 2)
              .map((item) => (
                <AssetCard key={item[1]} item={item} png />
              ))}
          </div>
        </details>
      </section>
      <section>
        <h2>{t("Symbols and micro marks")}</h2>
        <p>
          {t(
            "Use the standalone mark for small spaces. Use micro versions for tiny icons.",
          )}
        </p>
        <div className="brand-grid brand-mark-grid">
          {brandMarks.map((item) => (
            <AssetCard key={item[1]} item={item} />
          ))}
        </div>
      </section>
      <section>
        <h2>{t("App icons, favicons and social assets")}</h2>
        <details className="compact-disclosure">
          <summary>{t("View all icon sizes")}</summary>
          <div className="brand-icon-list">
            {brandIcons.map(([name, url]) => (
              <a key={url} href={url} download>
                {t(name)} <span aria-hidden="true">↓</span>
              </a>
            ))}
          </div>
        </details>
      </section>
      <section>
        <h2>{t("Colour palette")}</h2>
        <p>{t("Select a hex code to copy it.")}</p>
        <div className="brand-grid brand-color-grid">
          {brandColors.map(([name, hex]) => (
            <button
              key={hex}
              type="button"
              className="brand-swatch"
              onClick={() => copyColor(hex)}
            >
              <span style={{ backgroundColor: hex }} aria-hidden="true" />
              <strong>{t(name)}</strong>
              <code>{hex}</code>
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite">
          {notice && `${t(notice.key)} ${notice.hex}`}
        </p>
        <div className="brand-downloads">
          <a href="/brand-assets/tradephal-colors.css" download>
            {t("CSS tokens")}
          </a>
          <a href="/brand-assets/tradephal-colors.json" download>
            {t("JSON palette")}
          </a>
        </div>
      </section>
      <section>
        <h2>{t("Typography")}</h2>
        <div className="brand-grid">
          <article className="brand-type">
            <div className="brand-type-heading">Aa</div>
            <h3>Manrope</h3>
            <p>{t("Recommended for headlines and campaign materials.")}</p>
            <a
              href="https://fonts.google.com/specimen/Manrope"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Get Manrope from Google Fonts")}
            </a>
          </article>
          <article className="brand-type">
            <div className="brand-type-body">Aa</div>
            <h3>Inter</h3>
            <p>
              {t(
                "Preferred UI font; system sans-serif fallback in the current application.",
              )}
            </p>
            <a
              href="https://fonts.google.com/specimen/Inter"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Get Inter from Google Fonts")}
            </a>
          </article>
        </div>
      </section>
      <section>
        <h2>{t("Brand voice and usage")}</h2>
        <p>
          {t(
            "Write TradePhal with capital T and P. Keep copy clear, factual and independent. Never imply guaranteed returns, broker affiliation or regulatory approval.",
          )}
        </p>
        <p>
          <strong>{t("Primary:")}</strong> {t(brandTagline)}
          <br />
          <strong>{t("Secondary:")}</strong>
          {secondaryTagline}
          <br />
          <strong>{t("Descriptor:")}</strong>
          {t(
            "Indian stock profit, brokerage and capital gains tax calculators.",
          )}
        </p>
        <p>
          {t(
            "Leave clear space around the mark of at least one-quarter of its height. Do not stretch, rotate, recolour, add effects or place it on low-contrast backgrounds. Do not use the logo to imply endorsement.",
          )}
        </p>
        <p>
          <a href="/brand-assets/tradephal-brand-guidelines.pdf" download>
            {t("Download the printable brand guidelines")} ·{" "}
            {t("English document")}
          </a>
        </p>
      </section>
    </main>
  );
}
