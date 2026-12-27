import { useState, useEffect, useRef } from "react";
import LoginForm from "./LoginForm";
import ConsentBanner from "./components/ConsentBanner";
import ProductCatalog from "./components/ProductCatalog";
import ReportsPage from "./components/ReportsPage";
import { useCloudflareAnalytics } from "./useCloudflareAnalytics";
import { auth, logout } from "./authService";
import { onAuthStateChanged } from "firebase/auth";
import { getOrCreateCodename } from "./codenameService";
import { QuizForm } from "./components/QuizForm";
import { createSession, joinSession, subscribeSession } from "./gameSessionService";
import {
  resetGame,
  submitGuess,
  startGameIfPossible,
  clearPlayers,
  nextRound,
} from "./gameController";

const statusLabels = {
  waiting: "Odotetaan pelaajia",
  playing: "Peli käynnissä",
  finished: "Peli päättynyt",
};

function App() {
  const [activeTab, setActiveTab] = useState("visa");
  const [session, setSession] = useState(null);
  const [codename, setCodename] = useState("");
  const [user, setUser] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const { trackEvent } = useCloudflareAnalytics();
  const initialReferrer = useRef(document.referrer || "direct");

  useEffect(() => {
    trackEvent("page_view", {
      referrer: initialReferrer.current,
      landingPath: window.location.pathname,
    });
  }, [trackEvent]);

  useEffect(() => {
    let unsubscribeSession = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setCodename("");
        setSession(null);
        setErrorMessage(null);
        if (unsubscribeSession) {
          unsubscribeSession();
          unsubscribeSession = null;
        }
        return;
      }

      setUser(firebaseUser);
      const name = getOrCreateCodename(firebaseUser.uid);
      setCodename(name);

      try {
        await createSession();
      } catch (err) {
        setErrorMessage(err?.message || "Pelisession luonti epäonnistui.");
        return;
      }

      try {
        await joinSession({
          uid: firebaseUser.uid,
          codename: name,
          score: 0,
          guess: null,
        });
        setErrorMessage(null);
      } catch (err) {
        setErrorMessage(err?.message || "Pelisessioon liittyminen epäonnistui.");
      }

      if (unsubscribeSession) {
        unsubscribeSession();
      }
      unsubscribeSession = subscribeSession((updatedSession) => {
        setSession(updatedSession);
      });
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSession) unsubscribeSession();
    };
  }, []);

  async function handleStartGame() {
    if (!session) return;
    setErrorMessage(null);
    try {
      await startGameIfPossible(session);
    } catch (err) {
      setErrorMessage(err?.message || "Pelin aloitus epäonnistui.");
    }
  }

  async function handleClearPlayers() {
    if (!confirm("Poistetaanko kaikki pelaajat?")) return;
    setErrorMessage(null);
    try {
      await clearPlayers();
    } catch (err) {
      setErrorMessage(err?.message || "Pelaajien tyhjennys epäonnistui.");
    }
  }

  async function handleSubmitGuess(guess) {
    if (!user) return;
    setErrorMessage(null);
    try {
      await submitGuess(user.uid, guess);
    } catch (err) {
      setErrorMessage(err?.message || "Arvauksen lähettäminen epäonnistui.");
    }
  }

  async function handleNextRound() {
    setErrorMessage(null);
    try {
      await nextRound();
    } catch (err) {
      setErrorMessage(err?.message || "Seuraavaan kierrokseen siirtyminen epäonnistui.");
    }
  }

  async function handleResetGame() {
    setErrorMessage(null);
    try {
      await resetGame();
    } catch (err) {
      setErrorMessage(err?.message || "Pelin nollaus epäonnistui.");
    }
  }

  return (
    <div className="app-shell">
      <header>
        <h1>Hintavisa</h1>
        <p className="subtitle">Läppärit, tabletit ja puhelimet</p>

        <nav className="main-nav" aria-label="Päävalikko">
          <button
            type="button"
            className={activeTab === "visa" ? "nav-btn active" : "nav-btn"}
            aria-current={activeTab === "visa" ? "page" : undefined}
            onClick={() => setActiveTab("visa")}
          >
            Peli
          </button>
          <button
            type="button"
            className={activeTab === "tuotteet" ? "nav-btn active" : "nav-btn"}
            aria-current={activeTab === "tuotteet" ? "page" : undefined}
            onClick={() => setActiveTab("tuotteet")}
          >
            Laitteet
          </button>
          <button
            type="button"
            className={activeTab === "raportit" ? "nav-btn active" : "nav-btn"}
            aria-current={activeTab === "raportit" ? "page" : undefined}
            onClick={() => setActiveTab("raportit")}
          >
            Raportit
          </button>
        </nav>
      </header>

      <ConsentBanner />

      <main className="main-content">
        {errorMessage && (
          <div className="alert-error" role="alert">
            <span>{errorMessage}</span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setErrorMessage(null)}
            >
              Sulje
            </button>
          </div>
        )}

        {activeTab === "visa" && (
          <div className="quiz-layout">
            <div className="card">
              {user ? (
                <>
                  <p>
                    Kirjautuneena: <strong>{codename}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={logout}
                    style={{ marginTop: "10px" }}
                  >
                    Kirjaudu ulos
                  </button>
                </>
              ) : (
                <>
                  <p>Kirjaudu sisään pelataksesi.</p>
                  <LoginForm />
                </>
              )}
            </div>

            {user && (
              <div>
                {!session ? (
                  <p>Ladataan pelisessiota...</p>
                ) : (
                  <>
                    <h2>{session.sessionName}</h2>
                    <p>
                      Tila: <strong>{statusLabels[session.status] ?? session.status}</strong>
                    </p>
                    <p>
                      Kierros: {session.currentRound} / {session.maxRounds}
                    </p>

                    <h3>Pelaajat ({session.players.length} / 4)</h3>
                    <ul className="player-list">
                      {session.players.map((player) => (
                        <li key={player.uid}>
                          <strong>{player.codename}</strong>: {Number(player.score ?? 0).toFixed(2)} p
                          {player.guess !== null && " (arvattu)"}
                        </li>
                      ))}
                    </ul>

                    {session.status === "waiting" && (
                      <div className="action-row">
                        <p>Peli voidaan aloittaa, kun mukana on vähintään 2 pelaajaa.</p>
                        <button type="button" onClick={handleClearPlayers}>
                          Tyhjennä pelaajat
                        </button>
                        <button
                          type="button"
                          onClick={handleStartGame}
                          disabled={session.players.length < 2}
                        >
                          Aloita peli
                        </button>
                      </div>
                    )}

                    {session.status === "playing" && (
                      <QuizForm
                        players={session.players}
                        currentUserId={user.uid}
                        onSubmitGuess={handleSubmitGuess}
                        currentProduct={session.currentProduct}
                        correctPrice={session.correctPrice}
                        onNextRound={handleNextRound}
                      />
                    )}

                    {session.status === "finished" && (
                      <div className="card card-success">
                        <h2>Peli päättyi</h2>
                        <p>
                          Voittaja: <strong>{session.winnerCodename}</strong>
                        </p>
                        <button
                          type="button"
                          onClick={handleResetGame}
                          style={{ marginTop: "10px" }}
                        >
                          Aloita alusta
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "tuotteet" && <ProductCatalog />}
        {activeTab === "raportit" && <ReportsPage />}
      </main>

      <footer className="site-footer">
        <p>Hintavisa | DIG001AS3A-3007</p>
      </footer>
    </div>
  );
}

export default App;