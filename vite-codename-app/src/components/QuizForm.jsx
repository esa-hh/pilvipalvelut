import { useState } from "react";
import { RoundResult } from "./RoundResult";

export function QuizForm({
  players,
  currentUserId,
  currentProduct,
  correctPrice,
  onSubmitGuess,
  onNextRound,
}) {
  const [guess, setGuess] = useState("");
  const currentPlayer = players.find((player) => player.uid === currentUserId);
  const hasGuessed = Boolean(currentPlayer && currentPlayer.guess !== null);

  if (!currentProduct) {
    return <p>Odotetaan tuotetta...</p>;
  }

  if (!currentPlayer) {
    return (
      <div className="card">
        <p>Et ole mukana tällä kierroksella (seuraat peliä katsojana).</p>
      </div>
    );
  }

  if (correctPrice !== null) {
    return (
      <RoundResult
        players={players}
        correctPrice={correctPrice}
        onNextRound={onNextRound}
      />
    );
  }

  return (
    <div className="quiz-card card">
      <h2>Arvaa tuotteen hinta</h2>
      <p>Tuote: <strong>{currentProduct.title}</strong></p>
      {currentProduct.thumbnail && (
        <img
          src={currentProduct.thumbnail}
          alt={currentProduct.title}
          width="160"
          style={{ borderRadius: "6px", marginBottom: "15px" }}
        />
      )}

      {hasGuessed ? (
        <p className="info-text">
          Olet lähettänyt arvauksen: {Number(currentPlayer?.guess).toFixed(2)} € (odotetaan muita)
        </p>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmitGuess(Number(guess));
            setGuess("");
          }}
        >
          <label htmlFor="guess-input" className="field-label">
            Arvaa hinta (€)
          </label>
          <input
            id="guess-input"
            type="number"
            min="0"
            step="0.01"
            value={guess}
            onChange={(event) => setGuess(event.target.value)}
            placeholder="esim. 19.99"
            required
            style={{ padding: "8px", marginRight: "10px", width: "150px" }}
          />
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
            Lähetä arvaus
          </button>
        </form>
      )}
    </div>
  );
}
export default QuizForm;