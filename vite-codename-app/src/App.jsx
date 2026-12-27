import { useState, useEffect, useRef } from "react";
import "./App.css";
import LoginForm from "./LoginForm";
import ConsentBanner from "./components/ConsentBanner";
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
    <div style={{ maxWidth: "600px", margin: "40px auto", padding: "0 16px", boxSizing: "border-box", textAlign: "center" }}>
      <h1>🎮 Moninpelinä toimiva Hintavisa</h1>
      <ConsentBanner />

      {errorMessage && (
        <div className="alert-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage(null)}>
            Sulje
          </button>
        </div>
      )}

      <div className="card">
        {user ? (
          <>
            <p>👋 Tervetuloa, <strong>{codename}</strong></p>
            <button onClick={logout} style={{ padding: "6px 12px", cursor: "pointer", marginTop: "8px" }}>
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
              <h2>Sessio: {session.sessionName}</h2>
              <p>Tila: <strong>{statusLabels[session.status] ?? session.status}</strong></p>
              <p>Kierros: {session.currentRound} / {session.maxRounds}</p>

              <h3>Pelaajat ({session.players.length} / 4)</h3>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {session.players.map((player) => (
                  <li key={player.uid} style={{ margin: "4px 0" }}>
                    <strong>{player.codename}</strong> — pisteet: {Number(player.score ?? 0).toFixed(2)}
                    {player.guess !== null && " (Arvaus lähetetty ✓)"}
                  </li>
                ))}
              </ul>

              {session.status === "waiting" && (
                <div style={{ marginTop: "20px" }}>
                  <p>Odotetaan pelaajia. Peli alkaa, kun mukana on vähintään 2 pelaajaa.</p>
                  <button onClick={handleClearPlayers} style={{ marginRight: "10px", padding: "8px 14px", cursor: "pointer" }}>
                    Tyhjennä pelaajat
                  </button>
                  <button
                    type="button"
                    onClick={handleStartGame}
                    disabled={session.players.length < 2}
                    style={{ padding: "8px 14px", cursor: session.players.length >= 2 ? "pointer" : "not-allowed" }}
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
                  <h2>🏆 Peli päättyi!</h2>
                  <p>Voittaja: <strong>{session.winnerCodename}</strong></p>
                  <button onClick={handleResetGame} style={{ padding: "10px 20px", cursor: "pointer", marginTop: "10px" }}>
                    Aloita alusta
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;