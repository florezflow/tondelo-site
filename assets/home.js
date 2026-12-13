(() => {
  const de = document.documentElement.lang === 'de';
  const t = (en, german) => de ? german : en;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = {
    set: t('Set 2', 'Satz 2'), end: t('Set 2 won', 'Satz 2 gewonnen'), breaker: 'Tie-break',
    star: t('Star point', 'Star Point'), golden: t('Golden point', 'Golden Point'),
    adv1: t('Advantage 1 of 2', 'Vorteil 1 von 2'), adv2: t('Advantage 2 of 2', 'Vorteil 2 von 2')
  };
  const pairs = ['Sam & Alex', 'Ines & Jo'];
  const rule = document.querySelector('#rule');
  const watch = document.querySelector('.watch');
  const phone = document.querySelector('.play .phone');
  const boards = [watch, phone];
  // Three rallies after the 30–0 still. One tap now reaches deuce or a game.
  const initial = [0, 0, 1, 1, 1];
  let rallies = initial.slice();
  let score;
  const half = `
    <span class="previous"></span><span class="games"></span>
    <span class="points"></span>
    <span class="lineup">
      <svg class="serve" aria-hidden="true" viewBox="0 0 28 48" fill="none" stroke="white" stroke-width="2">
        <rect x="1" y="1" width="26" height="46" rx="2"/>
        <path d="M1 24h26"/><path d="M1 11h26M1 37h26M14 11v26" opacity=".55" stroke-width="1.5"/>
        <g><path d="M14 24h13v13H14z" fill="white" opacity=".2"/>
          <circle cx="20" cy="42" r="2" fill="white"/>
          <path d="M20 42 8 16"/><path d="m7 13 6 5-6 3z" fill="white"/>
        </g>
      </svg>
      <span><span class="partner"></span><strong></strong></span>
    </span>`;

  function build(board, live) {
    const tag = live ? 'button' : 'div';
    board.innerHTML = `<span class="clock" aria-hidden="true">16:34</span>
      <span class="status"></span><span class="pages" aria-hidden="true"></span>
      <${tag} class="half">${half}</${tag}><${tag} class="half">${half}</${tag}>`;
    board.setAttribute('role', 'group');
    if (live) board.setAttribute('aria-describedby', 'announcement');
    board.setAttribute('aria-label', (board === watch ? 'Apple Watch' : 'iPhone') + ' · ' + t('Scoreboard', 'Spielstand'));
  }

  function render(board, state, highlight) {
    const { games, display, players, serving, side, status, winner } = state;
    board.dataset.status = status;
    board.dataset.side = side;
    board.querySelector('.status').textContent = winner === null ? labels[status]
      : t('Set 2 · Tap to replay', 'Satz 2 · Erneut tippen');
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
      el.querySelector('.partner').textContent = players[i][0];
      el.querySelector('strong').textContent = players[i][1];
      if (el.tagName === 'BUTTON') {
        const action = winner === null ? t('Point for ', 'Punkt für ') : t('Play again', 'Nochmals spielen');
        el.setAttribute('aria-label', winner === null ? action + pairs[i] + ', ' + display[i] : action);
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

  function update(highlight) {
    score = scoreSet(rallies, rule.value);
    // A correction can make an earlier rally the set point.
    rallies.length = score.consumed;
    boards.forEach(board => render(board, score, highlight));
    document.querySelectorAll('[data-undo]').forEach(btn => { btn.disabled = !rallies.length; });
    document.querySelector('.hint').hidden = highlight !== undefined;
    document.querySelector('.mini').hidden = highlight === undefined;
    const { games, display, players, serving, side, status, winner } = score;
    const server = players[serving][1];
    const service = side === 'choice' ? t(server + ' serves. Receivers choose.', server + ' schlägt auf. Das Rückschlagteam wählt.')
      : side === 'left' ? t(server + ' serves from the left.', server + ' schlägt von links auf.')
      : t(server + ' serves from the right.', server + ' schlägt von rechts auf.');
    document.querySelector('#announcement').textContent = winner === null
      ? [labels[status], games.join(' – '), display.join(' – '), service].join('. ')
      : [pairs[winner], labels.end, games.join(' – '), t('Tap to replay.', 'Zum Wiederholen tippen.')].join('. ');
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
    update(team);
  }

  for (const board of boards) {
    build(board, true);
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
  const steps = [
    [[], t('Tap the winning pair.', 'Tippe aufs Siegerteam.'), t('Sam and Alex lead 30–0. Ines serves from the right. Watch what happens when her team wins a rally.', 'Sam und Alex führen 30 : 0. Ines schlägt von rechts auf. Schau, was beim nächsten Punkt für ihr Team passiert.')],
    [[1], t('The serve moves left.', 'Jetzt von links.'), t('One tap on the right makes it 30–15. The dot moves with Ines to her next serving position.', 'Ein Tipp rechts und es steht 30 : 15. Der Punkt zeigt, von wo Ines jetzt aufschlägt.')],
    [[], t('Wrong point? Swipe.', 'Falscher Punkt? Wischen.'), t('Swipe right to take back the right pair’s last point. The score and the serve go back together.', 'Wische nach rechts, um den letzten Punkt des rechten Teams zurückzunehmen. Auch der Aufschlag stimmt wieder.')],
    [[0], t('Game point.', 'Spielball.'), t('Sam and Alex win the rally. One tap on the left brings them to 40–0.', 'Sam und Alex gewinnen den Ballwechsel. Ein Tipp links bringt sie auf 40 : 0.')],
    [[0, 0], t('Alex serves next.', 'Jetzt schlägt Alex auf.'), t('Sam and Alex take the game and lead 5–3. Tondelo changes the server and starts the next game at 0–0.', 'Sam und Alex gewinnen das Spiel und führen 5 : 3. Tondelo wechselt den Aufschlag und beginnt das nächste Spiel bei 0 : 0.')]
  ];
  let step, timer, paused;
  build(screen, false);
  function showStep(index) {
    clearTimeout(timer);
    step = index;
    const [events, title, caption] = steps[index];
    const ended = step === steps.length - 1;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('#caption').textContent = caption;
    render(screen, scoreSet([0, 0, ...events], 'star'), index ? Number(index < 3) : undefined);
    screen.classList.toggle('swipe', index === 2);
    next.textContent = t('Next', 'Weiter') + ' · ' + (index + 1) + '/' + steps.length;
    tryIt.hidden = !ended;
    if (ended && document.activeElement === next) tryIt.focus();
    next.hidden = ended;
    pause.textContent = ended ? t('Replay', 'Wiederholen') : paused ? t('Play', 'Abspielen') : 'Pause';
    if (!ended && !paused) timer = setTimeout(() => showStep(step + 1), 4100);
  }
  document.querySelector('.tour-launch').onclick = () => {
    dialog.showModal();
    paused = motion.matches;
    showStep(0);
  };
  next.onclick = () => showStep(step + 1);
  pause.onclick = () => {
    const replay = step === steps.length - 1;
    paused = replay ? motion.matches : !paused;
    showStep(replay ? 0 : step);
  };
  dialog.querySelector('.close').onclick = tryIt.onclick = () => dialog.close();
  dialog.addEventListener('close', () => clearTimeout(timer));

  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu summary')) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (menu.open && e.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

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
