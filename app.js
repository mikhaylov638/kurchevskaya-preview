/* Марго Курчевская — ведущая. Интерактив концепции v1 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── header ── */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── mobile menu ── */
  const burger = $('#burger');
  const drawer = $('#drawer');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    drawer.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', () => setMenu(drawer.hidden));
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  /* ── reveal on scroll ── */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ── modals ── */
  let lastFocus = null;
  function openModal(modal) {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const f = modal.querySelector('input:not([type=checkbox]), button');
    setTimeout(() => f && f.focus({ preventScroll: true }), 60);
  }
  function closeModal(modal) {
    modal.hidden = true;
    if ($('#formModal').hidden && $('#videoModal').hidden) document.body.style.overflow = '';
    if (modal.id === 'videoModal') $('#videoFrame').innerHTML = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(m); }));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $$('.modal').forEach((m) => { if (!m.hidden) closeModal(m); });
      if (!drawer.hidden) setMenu(false);
    }
    if (e.key === 'Tab') {
      const open = $$('.modal').find((m) => !m.hidden);
      if (!open) return;
      const f = $$('a[href], button:not([disabled]), input, textarea, iframe', open).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ── video modal ── */
  const videoModal = $('#videoModal');
  function openVideo({ type, src, title, orientation }) {
    const frame = $('#videoFrame');
    frame.className = 'video-modal__frame ' + (orientation === 'landscape' ? 'is-landscape' : 'is-portrait');
    const url = type === 'vk' ? src + (src.includes('?') ? '&' : '?') + 'autoplay=1' : src + (src.includes('?') ? '&' : '?') + 'autoplay=1';
    frame.innerHTML = '<iframe src="' + url + '" title="' + (title || 'Видео') + '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media;" allowfullscreen></iframe>';
    $('#videoTitle').textContent = title || '';
    const fb = $('#videoFallback');
    if (type === 'vk') {
      fb.hidden = false;
      const m = src.match(/oid=(-?\d+)&id=(\d+)/);
      $('#videoFallbackLink').href = m ? 'https://vk.com/clip' + m[1] + '_' + m[2] : src;
    } else fb.hidden = true;
    openModal(videoModal);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-video]');
    if (!t) return;
    e.preventDefault();
    openVideo({ type: t.dataset.video, src: t.dataset.src, title: t.dataset.title, orientation: t.dataset.orientation || (t.dataset.video === 'vk' ? 'portrait' : 'landscape') });
  });

  /* ── 3D gallery ── */
  const items = [
    { img: 'ceremony-arch', kicker: 'Выездная церемония', title: 'История вашей пары', clip: '456239522' },
    { img: 'hands-rings', kicker: 'Выездная церемония', title: 'Шахматная церемония', clip: '456239551' },
    { img: 'arch-silhouette', kicker: 'Церемония', title: 'Под аркой', clip: '456239456' },
    { img: 'ceremony-hands', kicker: 'Выездная церемония', title: 'Слова, которые помнят', clip: '456239559' },
    { img: 'groom-flowers', kicker: 'Свадебный день', title: 'Перед встречей', clip: '456239341' },
    { img: 'video-poster-ceremony', kicker: 'Свадебный банкет', title: 'Танцы и гости', clip: '456239560' },
    { img: 'night-sparklers', kicker: 'Выездная церемония', title: 'Слова для двоих', clip: '456239561' },
  ];
  const stage = $('#galleryStage');
  if (stage) {
    const n = items.length;
    let pos = 0; // continuous position
    let target = 0;
    let raf = null;
    $('#galTotal').textContent = String(n).padStart(2, '0');
    const cards = items.map((it, i) => {
      const fig = document.createElement('figure');
      fig.className = 'gcard';
      fig.setAttribute('role', 'group');
      fig.setAttribute('aria-label', it.title);
      fig.innerHTML = '<img src="assets/images/' + it.img + '.webp" alt="' + it.title + '" loading="lazy" draggable="false">' +
        '<span class="gcard__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>' +
        '<figcaption class="gcard__cap"><small>' + it.kicker + '</small><b>' + it.title + '</b></figcaption>';
      fig.addEventListener('click', () => {
        if (dragMoved) return;
        const d = rel(i);
        if (Math.abs(d) < 0.5) {
          openVideo({ type: 'vk', src: 'https://vk.com/video_ext.php?oid=-77387458&id=' + it.clip + '&hd=2', title: it.kicker + ' · ' + it.title, orientation: 'portrait' });
        } else go(Math.round(target) + Math.round(d));
      });
      stage.appendChild(fig);
      return fig;
    });
    function rel(i) {
      let d = i - pos;
      d = ((d % n) + n) % n;
      if (d > n / 2) d -= n;
      return d;
    }
    function layout() {
      const mobile = stage.clientWidth < 700;
      const spread = mobile ? stage.clientWidth * 0.36 : Math.min(stage.clientWidth * 0.2, 290);
      cards.forEach((c, i) => {
        const d = rel(i);
        const a = Math.abs(d);
        const x = Math.sin(d * (mobile ? 0.95 : 0.62)) * spread * (mobile ? 1.15 : 1.55);
        const z = (Math.cos(d * (mobile ? 0.95 : 0.62)) - 1) * (mobile ? 220 : 380);
        const ry = -d * (mobile ? 22 : 30);
        const s = 1 - Math.min(a, 3) * 0.06;
        c.style.transform = 'translate(-50%,-50%) translateX(' + x.toFixed(1) + 'px) translateZ(' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
        c.style.zIndex = String(100 - Math.round(a * 10));
        c.style.opacity = a > 2.6 ? '0' : String(Math.max(mobile ? 0.5 : 0.25, 1 - a * (mobile ? 0.3 : 0.22)));
        c.style.filter = 'brightness(' + Math.max(mobile ? 0.7 : 0.55, 1 - a * (mobile ? 0.12 : 0.16)).toFixed(2) + ')';
        c.style.pointerEvents = a > 2.6 ? 'none' : 'auto';
        c.classList.toggle('is-active', a < 0.5);
        c.setAttribute('aria-hidden', a < 0.5 ? 'false' : 'true');
      });
      const idx = ((Math.round(pos) % n) + n) % n;
      $('#galIndex').textContent = String(idx + 1).padStart(2, '0');
      $('#galTitle').textContent = items[idx].title;
    }
    function animate() {
      const diff = target - pos;
      if (Math.abs(diff) < 0.001 || reduceMotion) { pos = target; layout(); raf = null; return; }
      pos += diff * 0.12;
      layout();
      raf = requestAnimationFrame(animate);
    }
    function go(t) { target = t; if (!raf) raf = requestAnimationFrame(animate); }
    $('#galNext').addEventListener('click', () => go(Math.round(target) + 1));
    $('#galPrev').addEventListener('click', () => go(Math.round(target) - 1));
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(Math.round(target) + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.round(target) - 1); }
    });
    // drag / swipe
    let startX = 0, startPos = 0, dragging = false, dragMoved = false, pid = null;
    stage.addEventListener('pointerdown', (e) => {
      dragging = true; dragMoved = false; pid = e.pointerId; startX = e.clientX; startPos = pos; target = pos;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) { dragMoved = true; stage.classList.add('is-drag'); try { stage.setPointerCapture(pid); } catch (_) {} }
      if (dragMoved) { pos = startPos - dx / (stage.clientWidth < 700 ? 150 : 240); layout(); }
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-drag');
      if (dragMoved) { go(Math.round(pos)); setTimeout(() => { dragMoved = false; }, 0); }
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', endDrag);
    window.addEventListener('resize', layout);
    layout();
  }

  /* ── match test (L4) ── */
  const quiz = [
    { q: 'Каким вы представляете свой вечер?', hint: 'Правильного ответа нет — есть ваш.', opts: [
      ['Тёплым, душевным, чтобы все были как одна семья', 2],
      ['Живым и весёлым, с юмором, но без кринжа', 2],
      ['Главное — чтобы было громко и все участвовали в конкурсах', 0],
      ['Пока не знаем, хочется понять вместе', 1] ] },
    { q: 'Как вы относитесь к юмору на свадьбе?', hint: '', opts: [
      ['Люблю, когда смешно, но никому не неловко', 2],
      ['Хочу добрые шутки именно про наших гостей', 2],
      ['Чем жёстче и пошлее, тем смешнее', 0],
      ['Юмор не обязателен, главное — без пауз', 1] ] },
    { q: 'Какой вы видите церемонию?', hint: 'Если выездная — я напишу её сама, из вашей истории.', opts: [
      ['Хочется историю про нас, от которой прослезятся даже папы', 2],
      ['Красиво и коротко, без лишних слов', 1],
      ['Церемонии не будет, сразу банкет', 1],
      ['Подойдёт любой готовый текст из интернета', 0] ] },
    { q: 'Сколько примерно будет гостей и где?', hint: '', opts: [
      ['Камерная свадьба, до 40 человек', 1],
      ['От 40 до 90 гостей', 2],
      ['Больше 90 гостей, большой зал', 2],
      ['Совсем небольшой праздник в кафе, важен минимальный бюджет', 0] ] },
    { q: 'Насколько вы готовы довериться ведущей?', hint: 'Честно. Это важно для нас обоих.', opts: [
      ['Готовы рассказать о себе и гостях и доверить сценарий', 2],
      ['Хотим участвовать, но общую канву отдадим вам', 2],
      ['Дадим список конкурсов — просто проведите их', 0],
      ['Пока присматриваемся, сначала хотим поговорить', 1] ] },
  ];
  const results = {
    best: { k: 'Похоже, у нас мэтч', t: 'Кажется, мы <em>точно совпадаем</em>', p: 'Вам важно, чтобы гости чувствовали себя своими, а юмор был добрым и про ваших людей. Именно так я и работаю. Давайте созвонимся — расскажете о себе, а я расскажу, каким вижу ваш день.' },
    mid: { k: 'Есть о чём поговорить', t: 'Нам стоит <em>созвониться</em> и познакомиться', p: 'По каким-то пунктам мы совпадаем, по каким-то пока непонятно — и это нормально. За пятнадцать минут голосом станет ясно, получится ли у нас та самая свадьба.' },
    other: { k: 'Скажу честно', t: 'Скорее всего, вам подойдёт <em>другой формат</em>', p: 'Я не делаю «колхоз», пошлые конкурсы и программу ради программы. Если вам нужен именно такой праздник — я буду не лучшим выбором, и лучше сказать это сразу. Если же я что-то поняла не так, давайте поговорим: бывает, что за словом «конкурсы» люди имеют в виду совсем другое.' },
  };
  const quizMain = $('#quizMain');
  let qi = 0, answers = [];
  function renderQuiz() {
    if (!quizMain) return;
    if (qi < quiz.length) {
      const q = quiz[qi];
      quizMain.innerHTML = '<div class="quiz__pane">' +
        '<div class="quiz__top"><span class="quiz__step">Вопрос ' + String(qi + 1).padStart(2, '0') + ' / 0' + quiz.length + '</span>' +
        (qi > 0 ? '<button class="quiz__back" type="button" data-back>← Назад</button>' : '') + '</div>' +
        '<div class="quiz__bar"><span style="width:' + (qi / quiz.length * 100) + '%"></span></div>' +
        '<h3 class="quiz__q">' + q.q + '</h3>' + (q.hint ? '<p class="quiz__hint">' + q.hint + '</p>' : '') +
        '<div class="quiz__opts">' + q.opts.map((o, i) => '<button class="quiz__opt" type="button" data-opt="' + i + '"><i>' + 'абвг'[i] + '</i><span>' + o[0] + '</span></button>').join('') + '</div></div>';
    } else {
      const sum = answers.reduce((a, b) => a + b, 0);
      const zeros = answers.filter((a) => a === 0).length;
      const key = zeros >= 2 || sum <= 4 ? 'other' : sum >= 8 ? 'best' : 'mid';
      const r = results[key];
      quizMain.innerHTML = '<div class="quiz__pane">' +
        '<div class="quiz__top"><span class="quiz__step">Результат</span><button class="quiz__back" type="button" data-restart>Пройти ещё раз</button></div>' +
        '<div class="quiz__bar"><span style="width:100%"></span></div>' +
        '<p class="quiz__result-kicker">' + r.k + '</p>' +
        '<h3 class="quiz__result-title">' + r.t + '</h3>' +
        '<p class="quiz__result-text">' + r.p + '</p>' +
        '<div class="quiz__result-actions"><button class="btn btn--dark" type="button" data-open-form data-plan="Тест на мэтч: ' + r.k + '">Записаться на созвон <span class="btn__arrow" aria-hidden="true">↗</span></button></div></div>';
    }
  }
  if (quizMain) {
    renderQuiz();
    quizMain.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-opt]');
      if (opt) { answers[qi] = quiz[qi].opts[+opt.dataset.opt][1]; qi++; renderQuiz(); const f = quizMain.querySelector('button'); if (f && e.detail === 0) f.focus(); return; }
      if (e.target.closest('[data-back]')) { qi = Math.max(0, qi - 1); renderQuiz(); return; }
      if (e.target.closest('[data-restart]')) { qi = 0; answers = []; renderQuiz(); }
    });
  }

  /* ── scale simulator (L3) ── */
  const simForm = $('#simForm');
  if (simForm) {
    const guests = $('#guests');
    const fmtNames = { wedding: 'свадьба', corporate: 'корпоратив', graduation: 'выпускной' };
    function renderSim() {
      const format = simForm.querySelector('input[name=format]:checked').value;
      const g = +guests.value;
      const plus = g >= 160;
      const ceremony = $('#ceremony').checked;
      const roast = $('#roast').checked;
      const sound = simForm.querySelector('input[name=sound]:checked').value;
      $('#guestsOut').textContent = plus ? '160+' : String(g);
      guests.style.setProperty('--p', ((g - 20) / 140 * 100).toFixed(1) + '%');
      guests.setAttribute('aria-valuetext', (plus ? '160 и больше' : g) + ' гостей');

      const team = [];
      team.push(['Я, ведущая', format === 'wedding' ? 'сценарий, тайминг и весь вечер рядом с вами' : 'сценарий под вашу компанию и весь вечер рядом']);
      team.push(['DJ', 'музыка под ваших гостей — от младших до старших']);
      if (ceremony && format === 'wedding') team.push(['Выездная церемония', 'текст пишу сама, плюс репетиция с вами']);
      else if (ceremony) team.push(['Торжественная часть', 'открытие вечера с вашей историей']);
      if (roast) team.push(['Прожарки на гостей', 'заранее собираю истории и пишу персонально']);
      const bigSound = g >= 50;
      if (sound === 'own') team.push(['Звук площадки', 'заранее проверю, что там есть и чего не хватает']);
      else if (bigSound || sound === 'none') team.push(['Звук и свет от техников', g >= 50 ? 'для такого количества гостей — отдельная статья' : 'если у площадки нет своего комплекта']);
      else team.push(['Звук', 'для небольшого зала комплект можем привезти сами']);
      if (g >= 100) team.push(['Координация тайминга', 'чтобы большой зал не ждал и не скучал']);
      $('#simTeam').innerHTML = team.map((t, i) => '<li><span class="team__i">' + String(i + 1).padStart(2, '0') + '</span><span><b>' + t[0] + '</b><small>' + t[1] + '</small></span></li>').join('');

      const focus = [];
      if (ceremony && format === 'wedding') focus.push('Где пройдёт церемония и сколько времени на неё заложить в тайминг');
      if (roast) focus.push('Истории о гостях: кто они, что их смешит, о чём говорят за столом');
      if (g >= 50) focus.push('Акустика зала: чтобы последний ряд слышал так же хорошо, как первый');
      if (g < 40) focus.push('Камерность: программа без «массовок», больше живого общения');
      if (format === 'corporate') focus.push('Корпоративная культура: что для команды смешно, а что — нет');
      if (format === 'graduation') focus.push('Баланс: чтобы было интересно и выпускникам, и родителям, и учителям');
      focus.push('Тайминг вечера: обычно 5–6 часов — самое комфортное время');
      $('#simFocus').innerHTML = focus.map((f) => '<li>' + f + '</li>').join('');

      const notes = [];
      // приоритет: самое важное для текущих настроек — первым; не больше трёх заметок
      if (g >= 50) notes.push([0, 'Когда гостей больше пятидесяти, я советую не экономить на звуке и свете. Если последний ряд не слышит ведущую, никакой сценарий не спасёт. Для больших залов аппарат берут у техников — это отдельная статья, и лучше знать о ней заранее.']);
      if (sound === 'own') notes.push([1, 'Если на площадке свой звук, я заранее уточню, что там стоит и хватит ли его на ваш зал. Бывает, что звук есть, а микрофонов мало.']);
      if (ceremony && format === 'wedding') notes.push([2, 'Выездную церемонию я пишу под вас двоих, заранее. Мне важно, чтобы вы узнали в ней себя, а не услышали красивый текст, который подошёл бы кому угодно.']);
      if (ceremony && format !== 'wedding') notes.push([2, 'Для ' + (format === 'corporate' ? 'корпоратива' : 'выпускного') + ' выездная церемония превращается в торжественное открытие — с историей вашей команды или класса.']);
      if (g <= 30 && format === 'wedding') notes.push([3, 'На камерной свадьбе все друг у друга на виду — поэтому здесь особенно важны такт и живое общение, а не количество активностей.']);
      if (roast) notes.push([4, 'Прожарки — это не пара часов перед праздником. Мне нужно узнать ваших людей, чтобы было смешно, интересно и правда. Поэтому я берусь только за то, что смогу сделать хорошо.']);
      if (sound === 'unknown') notes.push([5, 'Не знаете, что со звуком на площадке? Это частый вопрос, и тут нет ничего страшного. На созвоне разберёмся вместе, что взять и у кого.']);
      notes.push([9, 'По деньгам: ведение начинается от 90 000 ₽. Сколько выйдет у вас, зависит от зала и гостей — это как раз то, что удобно посчитать голосом.']);
      notes.sort((a, b) => a[0] - b[0]);
      $('#simNotes').innerHTML = notes.slice(0, 3).map((t) => '<blockquote class="note"><p>' + t[1] + '</p><footer>Марго</footer></blockquote>').join('');

      // структура бюджета: доли в %, без сумм
      const gf = Math.min(1, Math.max(0, (g - 20) / 140));
      const parts = [
        ['Площадка и банкет', 34 + gf * 10],
        ['Ведение и DJ', 16 - gf * 3 + (roast ? 1.5 : 0)],
        ['Звук и свет', 7 + gf * 7 + (sound === 'none' ? 3 : sound === 'own' ? -2 : 0) + (g >= 50 ? 1 : 0)],
        [format === 'wedding' ? (ceremony ? 'Декор и церемония' : 'Декор и оформление') : 'Оформление площадки', (format === 'wedding' ? 13 : 10) + (ceremony ? 4 : 0) - gf * 2],
        ['Фото и видео', 15 - gf * 3],
        ['Мелочи и запас', 5],
      ];
      const total = parts.reduce((a, p) => a + p[1], 0);
      const shares = parts.map((p) => ({ name: p[0], raw: p[1] / total * 100 }));
      shares.forEach((p) => { p.pct = Math.floor(p.raw); });
      let rest = 100 - shares.reduce((a, p) => a + p.pct, 0);
      shares.slice().sort((a, b) => (b.raw - b.pct) - (a.raw - a.pct)).forEach((p) => { if (rest > 0) { p.pct++; rest--; } });
      const maxPct = Math.max.apply(null, shares.map((p) => p.pct));
      $('#simBudget').innerHTML = shares.map((p) => '<li class="budget__row"><span class="budget__name">' + p.name + '</span><span class="budget__bar" aria-hidden="true"><i style="width:' + (p.pct / maxPct * 100).toFixed(1) + '%"></i></span><span class="budget__pct">' + p.pct + '%</span></li>').join('');

      simForm.dataset.summary = (fmtNames[format]) + ', ' + (plus ? '160+' : g) + ' гостей' + (ceremony ? (format === 'wedding' ? ', выездная церемония' : ', торжественная часть') : '') + (roast ? ', прожарки' : '');
    }
    simForm.addEventListener('input', renderSim);
    simForm.addEventListener('change', renderSim);
    simForm.addEventListener('submit', (e) => e.preventDefault());
    renderSim();
  }

  /* ── reviews ── */
  const reviews = [
    ['Была создана дружеская, тёплая, открытая, семейная атмосфера. Гости сами бежали участвовать! И отдельное спасибо диджеям — на танцпол выбегали и бабушки, и молодёжь.', 'Анастасия и Дмитрий', 'свадьба'],
    ['Без Риты наша свадьба не получилась бы такой, какой она была. Провела свадьбу очень душевно, красиво, весело. Мы до сих пор вспоминаем эти моменты.', 'Елена и Денис', 'свадьба и организация'],
    ['Были задействованы все наши гости от мала до велика. Хотим отметить высокий профессиональный уровень ведущей. Большое спасибо за праздник, который мы запомним на всю жизнь!', 'Валерия и Дмитрий', 'свадьба'],
    ['Была на многих праздниках и свадьбах, и настолько весело, комфортно и интересно мне ещё не было никогда. Многие гости просили контакты Маргариты.', 'Яна и Дмитрий', 'свадьба'],
    ['Она не только смогла развеселить всех гостей и сделать нашу свадьбу трогательной и семейной, но и очень помогала в организации — всё до мелочей было продумано.', 'Ирина и Александр', 'свадьба'],
    ['Мы и все гости в восторге от вашей работы!', 'Светлана', 'праздник'],
  ];
  const track = $('#revTrack');
  if (track) {
    track.innerHTML = reviews.map((r) => '<article class="review"><span class="review__mark" aria-hidden="true">«</span><p>' + r[0] + '</p><footer><b>' + r[1] + '</b>' + r[2] + '</footer></article>').join('');
    const step = () => { const c = track.querySelector('.review'); return c ? c.getBoundingClientRect().width + 24 : 360; };
    $('#revNext').addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    $('#revPrev').addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
  }

  /* ── FAQ ── */
  $$('.faq__q').forEach((btn, i) => {
    const panel = btn.closest('.faq__item').querySelector('.faq__a');
    const id = 'faq-panel-' + i;
    panel.id = id;
    btn.setAttribute('aria-controls', id);
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('.faq__q').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.closest('.faq__item').classList.remove('is-open'); });
      if (!open) { btn.setAttribute('aria-expanded', 'true'); btn.closest('.faq__item').classList.add('is-open'); }
    });
  });

  /* ── booking form ── */
  const formModal = $('#formModal');
  const form = $('#bookForm');
  const success = $('#formSuccess');
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-form]');
    if (!t) return;
    e.preventDefault();
    if (!drawer.hidden) setMenu(false);
    const ctx = $('#formContext');
    let text = '';
    if (t.dataset.plan) text = 'Вы выбрали: ' + t.dataset.plan;
    if (t.hasAttribute('data-from-sim') && simForm) text = 'Ваш вариант: ' + simForm.dataset.summary;
    ctx.textContent = text;
    ctx.hidden = !text;
    form.hidden = false;
    success.hidden = true;
    openModal(formModal);
    setTimeout(() => $('#fName').focus({ preventScroll: true }), 80);
  });

  const phone = $('#fPhone');
  function formatPhone(v) {
    let d = v.replace(/\D/g, '');
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.length > 1) out += ' ' + d.slice(1, 4);
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }
  phone.addEventListener('input', () => { phone.value = formatPhone(phone.value); });
  const tg = $('#fTg');
  tg.addEventListener('blur', () => {
    let v = tg.value.trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^t\.me\//i, '');
    if (v && !v.startsWith('@')) v = '@' + v;
    tg.value = v;
  });

  function setErr(id, msg) {
    const el = document.getElementById(id);
    const box = form.querySelector('[data-error-for="' + id + '"]');
    box.textContent = msg || '';
    if (el.tagName === 'INPUT') { el.classList.toggle('is-invalid', !!msg); el.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  }
  function validate() {
    let ok = true, firstBad = null;
    const name = $('#fName').value.trim();
    if (name.length < 2) { setErr('fName', 'Напишите, пожалуйста, как к вам обращаться'); ok = false; firstBad = firstBad || $('#fName'); } else setErr('fName');
    const digits = phone.value.replace(/\D/g, '');
    if (digits.length !== 11) { setErr('fPhone', 'Нужен номер целиком, например +7 908 140-39-82'); ok = false; firstBad = firstBad || phone; } else setErr('fPhone');
    let v = tg.value.trim().replace(/^https?:\/\/t\.me\//i, '');
    const nick = v.replace(/^@/, '');
    if (!nick) { setErr('fTg', 'Напишите ник — так я точно смогу вам написать'); ok = false; firstBad = firstBad || tg; }
    else if (!/^[a-zA-Z0-9_]{5,32}$/.test(nick)) { setErr('fTg', 'Ник в Telegram — от 5 символов: латинские буквы, цифры и _'); ok = false; firstBad = firstBad || tg; }
    else setErr('fTg');
    if (!$('#fAgree').checked) { setErr('fAgree', 'Без согласия на обработку данных я не смогу вам ответить'); ok = false; } else setErr('fAgree');
    if (firstBad) firstBad.focus();
    return ok;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;
    const name = $('#fName').value.trim();
    $('#successName').textContent = name + '!';
    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    form.reset();
  });
  ['fName', 'fPhone', 'fTg'].forEach((id) => document.getElementById(id).addEventListener('input', () => setErr(id)));
})();
