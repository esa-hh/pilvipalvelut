export function RoundResult({ players, correctPrice, onNextRound }) {
  const sortedPlayers = [...players].sort((a, b) => {
    const aDiff = Math.abs((a.guess ?? 0) - correctPrice);
    const bDiff = Math.abs((b.guess ?? 0) - correctPrice);
    return aDiff - bDiff;
  });

  return (
    <div className="result-card card">
      <h2>Kierroksen tulos</h2>
      <p>Oikea hinta: <strong>{Number(correctPrice).toFixed(2)} €</strong></p>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {sortedPlayers.map((player) => (
          <li key={player.uid} style={{ margin: "8px 0" }}>
            <strong>{player.codename}</strong>: {Number(player.guess ?? 0).toFixed(2)} € — ero{" "}
            {Math.abs((player.guess ?? 0) - correctPrice).toFixed(2)} € — pisteet{" "}
            <strong>{Number(player.score ?? 0).toFixed(2)}</strong>
          </li>
        ))}
      </ul>
      <button onClick={onNextRound} style={{ padding: "8px 16px", cursor: "pointer", marginTop: "10px" }}>
        Seuraava kierros
      </button>
    </div>
  );
}