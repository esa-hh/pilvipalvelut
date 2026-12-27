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
      <p>Täytä: millä koneella/näytöllä testattu ja miten sivut asettuivat.</p>

      <h4>Tablet</h4>
      <p>Täytä: testaus tabletilla tai DevToolsin laitenäkymässä.</p>

      <h4>Mobiili</h4>
      <p>Täytä: testaus puhelimella, mahtuiko kaikki ilman sivuttaisskrollausta.</p>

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
              <td>Chrome</td>
              <td>Täytä versio</td>
              <td>Täytä havainnot</td>
            </tr>
            <tr>
              <td>Firefox</td>
              <td>Täytä versio</td>
              <td>Täytä havainnot (esim. blokkaako seurannanesto beacon.min.js:n)</td>
            </tr>
            <tr>
              <td>Edge</td>
              <td>Täytä versio</td>
              <td>Täytä havainnot</td>
            </tr>
            <tr>
              <td>Safari</td>
              <td>Täytä versio tai ei testattu</td>
              <td>Täytä havainnot</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Latautumisaika</h3>
      <p>Mitattu PageSpeed Insightsilla / Lighthousella. Linkki: täytä linkki.</p>
      <div className="metrics-grid">
        <div className="metric-box">
          <h4>Mobiili</h4>
          <ul>
            <li>FCP: täytä s</li>
            <li>LCP: täytä s</li>
            <li>TBT: täytä ms</li>
            <li>CLS: täytä luku</li>
          </ul>
        </div>
        <div className="metric-box">
          <h4>Desktop</h4>
          <ul>
            <li>FCP: täytä s</li>
            <li>LCP: täytä s</li>
            <li>TBT: täytä ms</li>
            <li>CLS: täytä luku</li>
          </ul>
        </div>
      </div>

      <h3>Yhteenveto</h3>
      <p>Täytä lopuksi oma lyhyt yhteenveto testeistä ja mahdollisista puutteista.</p>
    </section>
  );
}