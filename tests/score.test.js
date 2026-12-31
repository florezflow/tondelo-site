const test = require('node:test');
const assert = require('node:assert/strict');
const scoreSet = require('../assets/score.js');

function score(sequence, rule = 'star') {
  return scoreSet([...sequence].map(rally => rally === 'L' ? 0 : 1), rule);
}

function server(state) {
  return state.players[state.serving][state.server];
}

test('the release capture and the interactive preview share the same server', () => {
  const start = score('LL');
  assert.deepEqual(start.games, [4, 3]);
  assert.deepEqual(start.display, ['30', '0']);
  assert.deepEqual(start.players, [['Sam', 'Alex'], ['Ines', 'Jo']]);
  assert.equal(start.serving, 1);
  assert.equal(server(start), 'Ines');
  assert.equal(start.side, 'right');
  assert.equal(server(score('LLRRR')), 'Ines');
  assert.equal(score('LLRRR').side, 'left');
});

test('names stay in lineup order as the ball moves between players and sides', () => {
  const sequence = 'LLLLRRRRRRRRLLLLRRRR';
  const rotation = ['Ines', 'Alex', 'Jo', 'Sam', 'Ines'];
  for (let n = 0; n < sequence.length; n++) {
    const state = score(sequence.slice(0, n));
    assert.deepEqual(state.players, [['Sam', 'Alex'], ['Ines', 'Jo']]);
    assert.equal(server(state), rotation[Math.floor(n / 4)]);
    assert.equal(state.side, n % 2 ? 'left' : 'right');
  }
  // Swiping back over the game restores the previous server.
  assert.equal(server(score('LLLL')), 'Alex');
  assert.equal(server(score('LLL')), 'Ines');
});

test('both deciding rules keep the server while the receivers pick', () => {
  for (const [rule, rallies] of [['golden', 'LLRRRL'], ['star', 'LLRRRLRLLR']]) {
    for (const [prefix, name] of [['', 'Ines'], ['LLLL', 'Alex']]) {
      const state = score(prefix + rallies, rule);
      assert.equal(state.status, rule);
      assert.equal(state.side, 'choice');
      assert.equal(server(state), name);
      assert.equal(score(prefix + rallies.slice(0, -1), rule).side, 'left');
    }
  }
});

test('a correction can undo a game or finish the set earlier', () => {
  assert.deepEqual(score('LLLLR').games, [5, 3]);
  assert.deepEqual(score('LLLR').display, ['40', '15']);
  const early = score('LLLLRRRLLLLL', 'golden');
  assert.equal(early.winner, 0);
  assert.equal(early.consumed, 11);
  assert.equal(score('LLLLRRRLLL', 'golden').winner, null);
});

test('Star point allows two advantages and then one deciding rally', () => {
  const deuce = 'LLRRRL';
  assert.equal(score(deuce).status, 'adv1');
  assert.deepEqual(score(deuce + 'R').display, ['40', 'AD']);
  assert.equal(score(deuce + 'RL').status, 'adv2');
  assert.equal(score(deuce + 'RLLR').status, 'star');
  assert.equal(score(deuce + 'RLLR').side, 'choice');
  assert.deepEqual(score(deuce + 'RLLRR').games, [4, 4]);
});

test('Golden point and Advantage differ from the first deuce', () => {
  const deuce = 'LLRRRL';
  assert.equal(score(deuce, 'golden').side, 'choice');
  assert.deepEqual(score(deuce + 'L', 'golden').games, [5, 3]);
  const long = deuce + 'LR'.repeat(20);
  assert.deepEqual(score(long + 'L', 'advantage').display, ['AD', '40']);
  assert.deepEqual(score(long + 'LL', 'advantage').games, [5, 3]);
});

test('end on a completed set, including 7–5', () => {
  assert.equal(score('L'.repeat(8)).winner, 0);
  assert.equal(score('R'.repeat(12)).winner, 1);
  const fiveAll = 'LLLLRRRRRRRR';
  assert.equal(score(fiveAll + 'LLLL').winner, null);
  assert.deepEqual(score(fiveAll + 'L'.repeat(8)).games, [7, 5]);
});

test('only a straight-sets win ends the match, and neither result has a service cue', () => {
  const win = score('L'.repeat(8));
  const level = score('R'.repeat(12));
  assert.equal(win.matchWinner, 0);
  assert.equal(level.matchWinner, null);
  for (const finished of [win, level]) {
    assert.equal(finished.serving, null);
    assert.equal(finished.server, null);
    assert.equal(finished.side, null);
  }
});

test('tie-break rotates after one point then every two, and requires a two-point lead', () => {
  const sixAll = 'LLLLRRRRRRRRLLLLRRRR';
  const breaker = points => score(sixAll + points);
  assert.equal(breaker('').status, 'breaker');
  assert.equal(breaker('LLL').side, 'left');
  const servers = Array.from({length: 8}, (_, n) => {
    const state = breaker('LRLRLRLR'.slice(0, n));
    assert.deepEqual(state.players, [['Sam', 'Alex'], ['Ines', 'Jo']]);
    return server(state);
  });
  assert.deepEqual(servers, ['Alex', 'Jo', 'Jo', 'Sam', 'Sam', 'Ines', 'Ines', 'Alex']);
  assert.equal(breaker('R'.repeat(7)).winner, 1);
  assert.deepEqual(breaker('LR'.repeat(9) + 'L').display, ['10', '9']);
  assert.deepEqual(breaker('LR'.repeat(9) + 'LL').games, [7, 6]);
});
