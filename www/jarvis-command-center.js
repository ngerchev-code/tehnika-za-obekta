
/* JARVIS Command Center v0.2 — read-only preview */
function viewJarvis(v) {
  setChrome('J.A.R.V.I.S. 3.0', 'more', true, null);
  v.innerHTML = `
    <div class="card">
      <h3>EcoSol Command Center</h3>
      <div class="small muted">
        Локални данни · без облачна връзка
      </div>
      <div class="list">
        ${[
          ['clients','Клиенти'],
          ['activities','Активности'],
          ['offers','Оферти'],
          ['events','Срещи и задачи']
        ].map(([k,n])=>`
          <div class="item">
            <div class="grow">${n}</div>
            <strong>${S[k].length}</strong>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="card">
      <h3>Проверка на архив</h3>
      <p class="small muted">
        Само предварителен анализ.
        Няма запис или изтриване.
      </p>
      <input id="jarvisFile" type="file"
        accept=".json,application/json">
      <pre id="jarvisResult"
        style="white-space:pre-wrap"
        aria-live="polite"></pre>
    </div>`;

  v.querySelector('#jarvisFile').onchange = async e => {
    const out = v.querySelector('#jarvisResult');
    const f = e.target.files[0];
    if (!f) return;

    try {
      if (f.size > 20 * 1024 * 1024)
        throw Error('Файлът надвишава 20 MB');

      const p = globalThis.JarvisSync.plan(
        S, JSON.parse(await f.text())
      );

      out.textContent =
        'Нови записи: ' + p.changes.length +
        '\nКонфликти: ' + p.conflicts.length +
        '\n' +
        ['clients','activities','offers','events']
        .map(k => k + ': ' +
          p.changes.filter(x => x.store === k).length
        ).join('\n') +
        '\nНяма направени промени.';

    } catch (err) {
      out.textContent = 'Грешка: ' + err.message;
    }
  };
}
