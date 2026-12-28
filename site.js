{
  const $ = s => document.querySelector(s), S = window.SITE || {}, V = window.VIDEOS || [];
  const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };

  // Prévias mudas: só carregam e tocam quando estão na tela
  const olho = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '100px' });
  const previa = v => {
    if (parado) return el('img', { src: `videos/${v.id}.jpg`, alt: '', className: v.formato });
    const e = el('video', { muted: true, loop: true, playsInline: true, preload: 'none', poster: `videos/${v.id}.jpg`, className: v.formato });
    e.dataset.src = `videos/${v.id}-previa.mp4`; olho.observe(e); return e;
  };

  const player = $('#player'), tela = player.querySelector('.tela');
  const abrir = v => {
    player.className = v.formato; $('#ptitulo').textContent = v.titulo; $('#pcliente').textContent = v.cliente;
    const yt = (v.youtube || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
    tela.replaceChildren(yt
      ? el('iframe', { src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`, allow: 'autoplay; fullscreen; encrypted-media', allowFullscreen: true, title: v.titulo })
      : el('video', { src: `videos/${v.id}.mp4`, poster: `videos/${v.id}.jpg`, controls: true, autoplay: true, playsInline: true }));
    player.showModal();
  };
  player.addEventListener('close', () => { if (!player.open) tela.replaceChildren(); });
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  $('#fechar').onclick = () => player.close();

  const card = v => {
    const b = el('button', { type: 'button', className: 'card ' + v.formato, onclick: () => abrir(v) },
      el('span', { className: 'quadro' }, previa(v), el('i', { className: 'toca' }), el('span', { className: 'tempo', textContent: v.duracao })),
      el('b', { textContent: v.titulo }), el('small', { textContent: [v.cliente, v.descricao].filter(Boolean).join(' · ') }));
    b.setAttribute('aria-label', `Assistir: ${v.titulo}, ${v.duracao}`); return b;
  };

  for (const s of ['youtube', 'reels', 'direct']) {
    const lista = V.filter(v => v.secao === s), bloco = $('#' + s);
    bloco.hidden = !lista.length;
    bloco.lastElementChild.append(...lista.map(card));
  }
  $('#destaque').append(...V.filter(v => v.secao === 'destaque').map(v => el('div', { className: 'solo' },
    el('div', {}, el('h3', { textContent: v.titulo }), el('p', { textContent: v.descricao }), el('p', { textContent: v.cliente })), card(v))));
  // Duas metades iguais para a esteira andar sem emenda; cada metade cobre telas largas
  const meia = V.length ? Array(Math.max(1, Math.ceil(6 / V.length))).fill(V).flat() : [];
  $('#esteira').append(...[...meia, ...meia].map(previa));

  $('#status').hidden = !S.disponivel;
  if (S.clientes?.length) {
    $('#clientes').hidden = false;
    $('#clientes ul').append(...S.clientes.map(c => el('li', {}, el('a', { href: c.link, target: '_blank', rel: 'noopener' },
      el('img', { src: `clientes/${c.foto}`, alt: '', width: 240, height: 240 }), c.nome))));
  }
  if (S.depoimentos?.length) {
    $('#depoimentos').hidden = false;
    $('.falas').append(...S.depoimentos.map(d => el('blockquote', {}, d.texto, el('footer', { textContent: [d.nome, d.cargo].filter(Boolean).join(', ') }))));
  }

  const zap = S.whatsapp && `https://wa.me/${S.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Oi, Pablo! Vi o seu portfólio e quero fazer um orçamento.')}`;
  const icone = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  const canais = [['Faça o seu orçamento', zap], ['Instagram', S.instagram && `https://instagram.com/${S.instagram.replace('@', '')}`],
    ['E-mail', S.email && `mailto:${S.email}`], ['YouTube', S.youtube]].filter(c => c[1]);
  $('#canais').append(...canais.map(([n, href], i) => el('a', { className: 'btn g ' + (i ? 'claro' : 'escuro'), href, textContent: n, target: '_blank', rel: 'noopener' })));
  if (zap) {
    $('#canais a').insertAdjacentHTML('afterbegin', icone);
    $('#zap').hidden = false; $('#zap').href = zap; $('#zap').textContent = 'Faça o seu orçamento'; $('#zap').insertAdjacentHTML('afterbegin', icone);
  }
  $('#aviso').hidden = !!canais.length || !['localhost', '127.0.0.1', ''].includes(location.hostname);
}
