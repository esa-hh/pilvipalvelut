export default function ReportsPage() {
  return (
    <section className="card report">
      <h2>Harjoitustyö ja testiraportit</h2>
      <p>
        Sovellus on tehty Reactilla ja Vitellä ja julkaistu GitHub Actionsilla
        GitHub Pagesiin. Kirjautuminen toimii Firebase Authilla, pelitilanne
        tallentuu Firestoreen ja laitetiedot haetaan DummyJSON REST-rajapinnasta
        (läppärit, tabletit ja puhelimet). Analytiikkana on Cloudflare Web
        Analytics ja suostumusbanneri.
      </p>

      <h3>Responsiivisuus</h3>
      <h4>Desktop</h4>
      <p>
        Testattu tietokoneen näytöllä. Valikko, hintavisa ja laitekatalogi
        asettuivat siististi ja kaikki toimi odotetusti.
      </p>

      <h4>Tablet</h4>
      <p>
        Testattu selaimen DevTools-laitenäkymässä (noin 768 px leveys). Sivut
        skaalautuivat ilman ongelmia ja korttirivit mahtuivat ruudulle.
      </p>

      <h4>Mobiili</h4>
      <p>
        Testattu omalla puhelimella. Sisältö mahtui näytölle ilman
        sivuttaisskrollausta ja nappeja oli helppo painaa.
      </p>

      <h3>Toimivuus selaimilla</h3>
      <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>Selain</th>
              <th>Versio</th>
              <th>Huomiot</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Zen Browser (kone)</td>
              <td>1.28b (64-bit), Firefox 162.0.2</td>
              <td>Kaikki näkymät toimivat normaalisti.</td>
            </tr>
            <tr>
              <td>Google Chrome (Android)</td>
              <td>159.0.8154.112</td>
              <td>Kaikki näkymät toimivat normaalisti.</td>
            </tr>
            <tr>
              <td>Edge</td>
              <td>Ei testattu</td>
              <td>-</td>
            </tr>
            <tr>
              <td>Safari</td>
              <td>Ei testattu</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Latautumisaika</h3>
      <p>
        Mitattu Google PageSpeed Insightsilla (Lighthouse 13.9.0) julkaistulle
        sivustolle 27.12.2026.{" "}
        <a
          href="https://pagespeed.web.dev/analysis/https-esa-hh-github-io-pilvipalvelut/bdxrdv4z03bh4wnhv1bez6?form_factor=mobile"
          target="_blank"
          rel="noopener noreferrer"
        >
          Avaa PageSpeed Insights -raportti
        </a>
        .
      </p>

      <div className="metrics-grid">
        <div className="metric-box">
          <h4>Mobiili</h4>
          <ul>
            <li>Pisteet: Performance 100, Accessibility 100, Best Practices 100, SEO 90</li>
            <li>FCP: 0,9 s</li>
            <li>LCP: 0,9 s</li>
            <li>TBT: 0 ms</li>
            <li>CLS: 0</li>
            <li>Speed Index: 1,1 s</li>
          </ul>
        </div>
        <div className="metric-box">
          <h4>Desktop</h4>
          <ul>
            <li>Pisteet: Performance 100, Accessibility 100, Best Practices 100, SEO 90</li>
            <li>FCP: 0,2 s</li>
            <li>LCP: 0,2 s</li>
            <li>TBT: 0 ms</li>
            <li>CLS: 0</li>
            <li>Speed Index: 0,4 s</li>
          </ul>
        </div>
      </div>

      <h3>Yhteenveto</h3>
      <p>
        Sivusto toimi testeissä odotetusti tietokoneella Firefox-pohjaisessa
        Zen-selaimessa sekä Android-puhelimella Chromessa. PageSpeed Insightsin
        mukaan suorituskyky, saavutettavuus ja parhaat käytännöt saivat täydet
        100 pistettä molemmilla laitetyypeillä, eikä sivustolla ole asettelun
        heilumista (CLS 0) tai viivettä pääsäikeessä (TBT 0 ms). Pieninä
        kehityskohteina raportti nosti esiin käyttämättömän JavaScriptin määrän
        (noin 246 KiB mobiililla / 189 KiB desktopilla React- ja
        Firebase-paketista johtuen) sekä puuttuvan meta-kuvauksen, jonka takia
        SEO-pisteet olivat 90.
      </p>
    </section>
  );
}