// A single-set preview starting at 6–4, 4–3. Replay the rally log so a
// correction to either team also restores the games and service rotation.
function scoreSet(rallies, rule) {
  const games = [4, 3];
  let points = [0, 0];
  let winner = null;
  let consumed = 0;
  const tieBreak = () => games[0] === 6 && games[1] === 6;
  const decidingAt = rule === 'star' ? 5 : rule === 'golden' ? 3 : Infinity;

  for (const team of rallies) {
    consumed++;
    const other = 1 - team;
    points[team]++;
    const lead = points[team] - points[other];
    const won = tieBreak()
      ? points[team] >= 7 && lead >= 2
      : points[team] >= 4 && (lead >= 2 || (lead === 1 && points[other] === decidingAt));
    if (!won) continue;
    games[team]++;
    if (games[team] === 7 || (games[team] >= 6 && games[team] - games[other] >= 2)) {
      winner = team;
      break;
    }
    points = [0, 0];
  }

  const total = points[0] + points[1];
  const deuce = Math.min(...points);
  const breaker = tieBreak();
  const choice = !breaker && deuce === decidingAt && winner === null;
  const rotation = ['Ines', 'Alex', 'Jo', 'Sam'];
  const turn = games[0] + games[1] - 7 + (breaker ? Math.ceil(total / 2) : 0);
  const serving = (turn + 1) % 2;
  const players = [0, 1].map(team => {
    const next = turn + (team === serving ? 0 : 1);
    return [rotation[(next + 2) % 4], rotation[next % 4]];
  });
  const display = points.map((n, team) => {
    if (winner !== null) return String(games[team]);
    if (breaker) return String(n);
    if (n > 3 && n > points[1 - team]) return 'AD';
    return ['0', '15', '30', '40'][Math.min(n, 3)];
  });
  return {
    games, display, winner, players, serving, consumed,
    side: choice ? 'choice' : total % 2 ? 'left' : 'right',
    status: winner !== null ? 'end' : breaker ? 'breaker' : choice ? rule
      : rule === 'star' && deuce >= 3 ? 'adv' + (deuce - 2) : 'set'
  };
}

if (typeof module !== 'undefined') module.exports = scoreSet;
