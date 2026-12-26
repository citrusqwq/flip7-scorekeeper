/* All scoring works on final hands. Action cards are resolved at the table. */
const Scores = (() => {
  const values = [2, 4, 6, 8, 10];
  const sum = group => group.reduce((a, b) => a + b, 0);
  const numberOf = n => n === 'lucky' ? 13 : n;
  // Read older hands, including drafts and edits, as final number cards.
  function restoreNumbers(key, value) {
    if (key !== 'numbers' || !Array.isArray(value)) return value;
    return value.map(n => n === 'unlucky' ? 7 : n);
  }
  const empty = (type = 'cards') => ({ type, numbers: [], mods: [], points: '', bust: false, saved: false, victim: null });
  const create = (players, target = 200, mega = false, entry = 'cards') => ({
    players, target, mega, entry, active: players[0].id, rounds: [], hands: {}, edit: null
  });
  const flip = hand => !hand.bust && hand.type === 'cards' && hand.numbers.length === 7;
  function outcome(hand, mode, mega = false) {
    if (!hand) return { score: 0 };
    const fies = mode === 'fies';
    const malus = fies && mega;
    if (hand.type === 'points') {
      return { score: hand.bust ? 0 : Math.max(malus ? -45 : 0, Number(hand.points) || 0) };
    }
    const bonus = flip(hand);
    const zero = fies && hand.numbers.includes(0) && !bonus;
    const raw = sum(hand.numbers.map(numberOf));
    const scale = hand.mods.includes('scale');
    const base = hand.bust || zero ? 0 : raw;
    const scaled = !scale ? base : fies ? Math.floor(base / 2) : base * 2;
    const adjustment = ((hand.bust || zero) && !malus ? 0 : sum(hand.mods.filter(Number.isInteger))) * (fies ? -1 : 1);
    const subtotal = malus ? scaled + adjustment : Math.max(0, scaled + adjustment);
    const reward = bonus && !(malus && hand.victim != null) ? 15 : 0;
    return { score: subtotal + reward, raw, zero, bonus, scale, scaled, adjustment, reward, subtotal };
  }
  function round(hands, mode, mega) {
    const results = {};
    for (const [id, hand] of Object.entries(hands)) results[id] = outcome(hand, mode, mega).score;
    if (mode === 'fies' && mega) {
      for (const h of Object.values(hands)) {
        if (flip(h) && h.victim != null && Object.hasOwn(results, h.victim)) results[h.victim] -= 15;
      }
    }
    return results;
  }
  function ranked(players, totals) {
    // Keep seating order for scoring and break display ties in that same order.
    return [...players].sort((a,b) => totals[b.id] - totals[a.id]);
  }
  function standing(game, mode) {
    const totals = Object.fromEntries(game.players.map(p => [p.id, 0]));
    for (const hands of game.rounds) {
      const row = round(hands, mode, game.mega);
      for (const p of game.players) totals[p.id] += row[p.id] || 0;
    }
    const max = Math.max(...Object.values(totals));
    const leaders = game.players.filter(p => totals[p.id] === max);
    const goal = max >= game.target;
    return { totals, max, leaders, tie: goal && leaders.length > 1, winner: goal && leaders.length === 1 ? leaders[0] : null };
  }
  function roundHands(game, review) {
    const hands = game.edit?.hands ?? game.hands;
    const original = game.edit ? game.rounds[game.edit.index] : {};
    // Include empty seats so a Mega Fies penalty can still reach a skipped player.
    return Object.fromEntries(game.players.map(({id}) => {
      const current = hands[id];
      const hand = review || current?.saved ? current : original[id];
      return [id, {...(hand ?? empty()), saved:true}];
    }));
  }
  function scoreboard(game, mode, review = false) {
    const {totals, winner} = standing(game, mode);
    const original = game.edit ? game.rounds[game.edit.index] : {};
    const previous = round(original, mode, game.mega);
    const scores = round(roundHands(game, review), mode, game.mega);
    // Edits replace an existing round instead of adding it twice.
    const done = Boolean(winner && !game.edit);
    if (!done) {
      for (const {id} of game.players) totals[id] += scores[id] - (previous[id] ?? 0);
    }
    const order = ranked(game.players, totals);
    const top = totals[order[0].id];
    const leaderIds = order.length > 1 && order.some(p => totals[p.id] !== 0)
      ? order.filter(p => totals[p.id] === top).map(p => p.id) : [];
    return { totals, scores, order, leaderIds, done };
  }
  function changeNumber(hand, n) {
    if (hand.numbers.includes(n)) {
      hand.numbers = hand.numbers.filter(num => n !== num);
    } else if (hand.numbers.length === 7) {
      return 'full';
    } else {
      hand.numbers.push(n);
    }
    if (!flip(hand)) hand.victim = null;
    return 'ok';
  }
  function finish(game) {
    const editing = game.edit !== null;
    const row = roundHands(game, true);
    if (Object.values(row).filter(flip).length > 1) return false;
    if (Object.values(row).some(h => h.type === 'points' && h.points !== '' &&
        (!Number.isInteger(Number(h.points)) || Number(h.points) < (game.mega ? -45 : 0)))) return false;
    if (editing) {
      game.rounds[game.edit.index] = row;
      game.active = game.edit.previous;
      game.edit = null;
    } else {
      game.rounds.push(row);
      game.hands = {};
      game.active = game.players[0].id;
    }
    return true;
  }
  return { values, numberOf, restoreNumbers, empty, create, flip, outcome, round, standing, ranked, scoreboard, changeNumber, finish };
})();
if (typeof module !== 'undefined') module.exports = Scores;
