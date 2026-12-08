(() => {
  const demo = document.querySelector('.bank-demo');
  if (!demo) return;

  const pauseButton = demo.querySelector('[data-bank-pause]');
  const signals = demo.querySelectorAll('[data-signal]');
  const panels = Array.from(demo.querySelectorAll('.bank-account'), panel => ({
    branch: demo.querySelector(`[data-branch="${panel.dataset.mode}"]`),
    balanceLabel: panel.querySelector('[data-bank-balance]'),
    history: panel.querySelector('[data-bank-history]'),
    queuedLabel: panel.querySelector('[data-bank-queued]'),
  }));
  const [classic, reactor] = panels;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const startingBalance = 10000;
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2,
  });
  const dollars = cents => currency.format(cents / 100);
  const operations = [
    { name: 'Deposit', apply: balance => balance + 2000 },
    { name: 'Withdraw', apply: balance => balance - 1000 },
    { name: 'Interest', apply: balance => balance + Math.round(balance / 10) },
  ];

  let elapsed;
  let arrivals;
  let nextCommit;
  let nextCommitAt;
  let finishedAt;
  let frame;
  let previousTime;

  function startRound() {
    elapsed = 0;
    nextCommit = 0;
    nextCommitAt = 0;
    finishedAt = undefined;

    for (const panel of panels) {
      panel.balance = startingBalance;
      panel.balanceLabel.textContent = dollars(startingBalance);
      panel.history.replaceChildren();
      panel.litUntil = 0;
      panel.branch.removeAttribute('data-lit');
    }
    reactor.queuedLabel.hidden = true;
    arrivals = operations.map((operation, index) => {
      const signal = signals[index];
      signal.setAttribute('hidden', '');
      const start = 400 + Math.random() * 550;
      const duration = 850 + Math.random() * 1150;
      return { ...operation, signal, start, end: start + duration, received: false };
    });
  }

  function apply(panel, arrival, readBalance) {
    panel.balance = arrival.apply(readBalance);
    const balance = dollars(panel.balance);
    panel.balanceLabel.textContent = balance;
    const entry = document.createElement('li');
    const row = document.createElement('span');
    const amount = document.createElement('span');
    amount.textContent = balance;
    row.append(`${arrival.name} `, amount);
    entry.append(row);
    panel.history.append(entry);
    panel.litUntil = elapsed + 450;
  }

  function tick(time) {
    if (previousTime !== undefined) elapsed += Math.min(time - previousTime, 100);
    previousTime = time;

    const newlyReceived = [];
    for (const arrival of arrivals) {
      if (elapsed < arrival.start || arrival.received) continue;
      if (elapsed >= arrival.end) {
        arrival.received = true;
        newlyReceived.push(arrival);
      }

      if (arrival.received || reduceMotion.matches) {
        arrival.signal.setAttribute('hidden', '');
      } else {
        const progress = (elapsed - arrival.start) / (arrival.end - arrival.start);
        arrival.signal.setAttribute('stroke-dashoffset', String(.16 - 1.16 * progress));
        arrival.signal.removeAttribute('hidden');
      }
    }

    newlyReceived.sort((first, second) => first.end - second.end);
    for (const arrival of newlyReceived) apply(classic, arrival, startingBalance);

    const ready = arrivals[nextCommit];
    if (ready?.received && elapsed >= nextCommitAt) {
      apply(reactor, ready, reactor.balance);
      nextCommit += 1;
      nextCommitAt = elapsed + 550;
    }

    const queued = arrivals.slice(nextCommit).filter(arrival => arrival.received);
    const queueText = queued.length ? `Queued: ${queued.map(arrival => arrival.name).join(', ')}` : '';
    if (reactor.queuedLabel.textContent !== queueText) reactor.queuedLabel.textContent = queueText;
    reactor.queuedLabel.hidden = !queued.length;

    for (const panel of panels) {
      panel.branch.toggleAttribute('data-lit', !reduceMotion.matches && elapsed < panel.litUntil);
    }
    if (finishedAt === undefined && nextCommit === arrivals.length) finishedAt = elapsed;
    if (finishedAt !== undefined && elapsed >= finishedAt + 4200) startRound();
    frame = requestAnimationFrame(tick);
  }

  pauseButton.addEventListener('click', () => {
    if (frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
      pauseButton.textContent = 'Resume';
    } else {
      previousTime = undefined;
      frame = requestAnimationFrame(tick);
      pauseButton.textContent = 'Pause';
    }
  });

  pauseButton.hidden = false;
  startRound();
  frame = requestAnimationFrame(tick);
})();
