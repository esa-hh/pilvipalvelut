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
        <p>Et ole mukana tällä kierroksella (katsojatila).</p>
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
      <h2>Arvaa laitteen hinta</h2>
      <p>
        <strong>{currentProduct.title}</strong>
        {currentProduct.brand ? ` (${currentProduct.brand})` : ""}
      </p>
      {currentProduct.description && (
        <p className="quiz-desc">{currentProduct.description}</p>
      )}
      {currentProduct.thumbnail && (
        <img
          src={currentProduct.thumbnail}
          alt={currentProduct.title}
          className="quiz-img"
        />
      )}

      {hasGuessed ? (
        <p className="info-text">
          Arvaus lähetetty: {Number(currentPlayer.guess).toFixed(2)} € (odotetaan muita)
        </p>
      ) : (
        <form
          className="guess-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmitGuess(Number(guess));
            setGuess("");
          }}
        >
          <label htmlFor="guess-input" className="field-label">
            Arvaa hinta (€)
          </label>
          <div className="guess-row">
            <input
              id="guess-input"
              type="number"
              min="0"
              step="0.01"
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              placeholder="esim. 899"
              required
            />
            <button type="submit">Lähetä arvaus</button>
          </div>
        </form>
      )}
    </div>
  );
}

export default QuizForm;