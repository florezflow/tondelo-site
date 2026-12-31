(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const rule = document.querySelector('#rule');
  const labels = JSON.parse(document.querySelector('#demo-text').textContent);
  labels.breaker = 'Tie-break';
  for (const option of rule.options) labels[option.value] = option.text;
  const { players } = scoreSet([], 'star');
  const pairs = players.map(pair => pair.join(' & '));
  const watch = document.querySelector('.watch');
  const phone = document.querySelector('.play .phone');
  const boards = [watch, phone];
  const placement = document.querySelector('[data-opponents]');
  // Three rallies after the 30–0 still. One tap now reaches deuce or a game.
  const initial = [0, 0, 1, 1, 1];
  let rallies = initial.slice();
  let score;
  const seams = `<circle r="11.6" fill="white"/>
    <path d="M-9.6-6.4Q.5-2-3.2 11M3.2-11Q-.5 2 9.6 6.4" fill="none" stroke="black" stroke-width="1.9" transform="rotate(90)"/>`;
  const bracket = side => `<svg class="bracket ${side}" aria-hidden="true" viewBox="0 0 100 100"
      stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 14V86H86" stroke-width="28"/>
      <path d="M13 34V87H66" stroke-width="26"/>
    </svg>`;
  const half = pair => `
    <span class="previous"></span><span class="games"></span>
    <span class="tally"><span class="points"></span>${bracket('left')}${bracket('right')}</span>
    <span class="lineup">
      ${pair.map(name => `<span class="player"><svg class="ball" aria-hidden="true" viewBox="-12 -12 24 24">${seams}</svg>${name}</span>`).join('')}
    </span>`;

  function build(board, live) {
    const tag = live ? 'button' : 'div';
    board.innerHTML = `<span class="clock" aria-hidden="true">16:34</span>
      <span class="status"></span><span class="pages" aria-hidden="true"></span>
      ${players.map(pair => `<${tag} class="half">${half(pair)}</${tag}>`).join('')}
      <svg class="finish-ball" aria-hidden="true" viewBox="-12 -12 24 24">
        <g class="seams">${seams}</g>
        <g class="face" fill="black">
          <circle r="11.6" fill="white"/><circle cx="-4" cy="-2" r="1.4"/>
          <circle class="eye" cx="4" cy="-2" r="1.4"/>
          <path d="M-4 3Q0 7 5 2" fill="none" stroke="black" stroke-linecap="round" stroke-width="1.7"/>
        </g>
      </svg>`;
    board.setAttribute('role', 'group');
    if (live) board.setAttribute('aria-describedby', 'announcement');
    board.setAttribute('aria-label', (board === watch ? 'Apple Watch' : 'iPhone') + ' · ' + labels.scoreboard);
  }

  function render(board, state, highlight) {
    const { games, display, serving, server, side, status, winner } = state;
    board.dataset.status = status;
    if (side) board.dataset.side = side;
    else delete board.dataset.side;
    board.classList.remove('celebrate');
    board.querySelector('.status').textContent = winner === null ? labels[status] : labels.restart;
    board.querySelectorAll('.half').forEach((el, i) => {
      const active = serving === i && winner === null;
      el.classList.toggle('serving', active);
      el.classList.toggle('won', winner === i);
      el.querySelector('.previous').textContent = i ? 4 : 6;
      el.querySelector('.games').textContent = games[i];
      const points = el.querySelector('.points');
      const changed = points.textContent !== display[i];
      points.textContent = display[i];
      points.classList.toggle('ad', display[i] === 'AD');
      points.classList.toggle('long', display[i].length > 2);
      el.querySelectorAll('.player').forEach((player, slot) => {
        player.classList.toggle('server', active && slot === server);
      });
      if (el.tagName === 'BUTTON') {
        el.setAttribute('aria-label', winner === null ? `${labels.point} ${pairs[i]}, ${display[i]}` : labels.again);
      }
      el.getAnimations().forEach(animation => animation.cancel());
      points.getAnimations().forEach(animation => animation.cancel());
      if (winner === null && !motion.matches && highlight !== undefined) {
        if (changed) points.animate([{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 140 });
        if (i === highlight) el.animate([{ backgroundColor: 'color-mix(in srgb, var(--team) 12%, transparent)' },
          { backgroundColor: 'transparent' }], { duration: 160 });
      }
    });
  }

  function update(highlight, scored = false) {
    const previous = score;
    score = scoreSet(rallies, rule.value);
    // A correction can make an earlier rally the set point.
    rallies.length = score.consumed;
    boards.forEach(board => {
      render(board, score, highlight);
      if (scored && score.matchWinner !== null && !motion.matches) {
        const ball = board.querySelector('.finish-ball');
        ball.style.setProperty('--start-x', (board === watch ? 7 : 8.4) + previous.serving * 50 + 'cqw');
        ball.style.setProperty('--slot', previous.server);
        board.classList.add('celebrate');
      }
    });
    document.querySelectorAll('[data-undo]').forEach(btn => { btn.disabled = !rallies.length; });
    document.querySelectorAll('.corrections').forEach(group => {
      group.querySelectorAll('button').forEach((button, team) => {
        button.setAttribute('aria-disabled', !rallies.includes(team));
      });
    });
    const showControls = highlight !== undefined || placement.getAttribute('aria-pressed') === 'true';
    document.querySelector('.hint').hidden = showControls;
    document.querySelector('.mini').hidden = !showControls;
    const { games, display, serving, server, side, status, winner } = score;
    document.querySelector('#announcement').textContent = winner === null
      ? [labels[status], games.join(' – '), display.join(' – '), labels[side].replace('{name}', players[serving][server])].join('. ')
      : [pairs[winner], labels.end, games.join(' – '), labels.replayHint].join('. ');
  }

  function reset() {
    rallies = initial.slice();
    update();
  }

  function undo(team) {
    const index = team === undefined ? rallies.length - 1 : rallies.lastIndexOf(team);
    if (index < 0) return;
    const [removed] = rallies.splice(index, 1);
    update(removed);
  }

  function award(team) {
    if (score.winner !== null) return reset();
    rallies.push(team);
    update(team, true);
  }

  for (const board of boards) {
    build(board, true);
    // Keep corrections outside the swipe targets and in the tab order.
    const corrections = document.createElement('div');
    corrections.className = 'corrections';
    for (const [team, name] of pairs.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = labels.undoTeam.replace('{name}', name);
      button.onclick = () => undo(team);
      corrections.append(button);
    }
    board.after(corrections);
    let press;
    board.addEventListener('pointercancel', () => { press = null; });
    board.querySelectorAll('button').forEach((button, team) => {
      button.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) {
          press = null;
          return;
        }
        press = event;
        button.setPointerCapture(event.pointerId);
      });
      // Resolve each press once, even if a small drift suppresses the browser's click.
      button.addEventListener('pointerup', event => {
        if (!press || press.pointerId !== event.pointerId) return;
        const dx = event.clientX - press.clientX;
        const dy = event.clientY - press.clientY;
        press = null;
        if (Math.hypot(dx, dy) <= 18) award(team);
        else if (Math.abs(dx) >= 30 && Math.abs(dx) > 1.5 * Math.abs(dy)) undo(dx > 0 ? 1 : 0);
      });
      // Keyboard and assistive activation have no preceding pointer gesture.
      button.addEventListener('click', event => {
        if (event.detail === 0) award(team);
      });
    });
  }
  document.querySelectorAll('[data-undo]').forEach(btn => btn.onclick = () => undo());
  document.querySelectorAll('[data-reset]').forEach(btn => btn.onclick = reset);
  // The demo plays as Alex. Only the opposing pair on this watch can move up.
  placement.onclick = () => {
    const raised = placement.getAttribute('aria-pressed') !== 'true';
    placement.setAttribute('aria-pressed', raised);
    watch.querySelectorAll('.half')[1].classList.toggle('upper', raised);
  };
  rule.onchange = () => {
    document.querySelectorAll('[data-rule]').forEach(p => { p.hidden = p.dataset.rule !== rule.value; });
    reset();
  };
  rule.onchange();
  const colours = document.querySelectorAll('.palette button');
  colours.forEach(button => button.onclick = () => {
    colours.forEach(item => item.setAttribute('aria-pressed', item === button));
    boards.forEach(board => { board.dataset.pair = button.dataset.pair; });
  });

  // The walkthrough uses an independent rally log. It never edits the visitor's set.
  const dialog = document.querySelector('dialog');
  const screen = dialog.querySelector('.board');
  const next = dialog.querySelector('.next');
  const pause = dialog.querySelector('.pause');
  const tryIt = dialog.querySelector('a');
  const ralliesByStep = [[], [1], [], [0], [0, 0]];
  let step, timer, paused;
  build(screen, false);
  function showStep(index) {
    clearTimeout(timer);
    step = index;
    const [title, caption] = labels.steps[index];
    const ended = step === ralliesByStep.length - 1;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('#caption').textContent = caption;
    render(screen, scoreSet([0, 0, ...ralliesByStep[index]], 'star'), index ? Number(index < 3) : undefined);
    screen.classList.toggle('swipe', index === 2);
    next.textContent = labels.next + ' · ' + (index + 1) + '/' + ralliesByStep.length;
    tryIt.hidden = !ended;
    if (ended && document.activeElement === next) tryIt.focus();
    next.hidden = ended;
    pause.textContent = ended ? labels.replay : paused ? labels.play : labels.pause;
    if (!ended && !paused) timer = setTimeout(() => showStep(step + 1), 4100);
  }
  document.querySelector('.tour-launch').onclick = () => {
    dialog.showModal();
    paused = motion.matches;
    showStep(0);
  };
  next.onclick = () => showStep(step + 1);
  pause.onclick = () => {
    const replay = step === ralliesByStep.length - 1;
    paused = replay ? motion.matches : !paused;
    showStep(replay ? 0 : step);
  };
  dialog.querySelector('.close').onclick = tryIt.onclick = () => dialog.close();
  dialog.addEventListener('close', () => clearTimeout(timer));

  // Keep the expanded feature in view as the previous screenshot collapses.
  const features = document.querySelectorAll('.features details');
  features.forEach(feature => {
    feature.addEventListener('toggle', event => {
      if (!feature.open || !event.oldState) return;
      features.forEach(other => { if (other !== feature) other.open = false; });
      if (feature.getBoundingClientRect().top < 0) feature.scrollIntoView({ block: 'start' });
    });
  });
  document.documentElement.classList.add('ready');
  const scene = document.querySelector('.scene');
  const photo = scene.querySelector('.photo');
  scene.addEventListener('pointermove', e => {
    if (motion.matches || e.pointerType !== 'mouse' || e.buttons) return;
    const rect = scene.getBoundingClientRect();
    photo.style.setProperty('--x', (e.clientX - rect.left - rect.width / 2) * .018 + 'px');
    photo.style.setProperty('--y', (e.clientY - rect.top - rect.height / 2) * .018 + 'px');
  });
  scene.addEventListener('pointerleave', () => {
    photo.style.removeProperty('--x');
    photo.style.removeProperty('--y');
  });
  if (!motion.matches && 'IntersectionObserver' in window) {
    const appear = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('seen');
        appear.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.reveal').forEach(section => appear.observe(section));
  }
})();
