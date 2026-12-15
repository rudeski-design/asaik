(function () {
  'use strict';
  var C = window.ASAIK_CONFIG;
  if (!C || !window.supabase) return;
  var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: false } });
  var $ = function (id) { return document.getElementById(id); };
  var D = null;

  function get(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  function opcoes(sel, texto, vazio) {
    var itens = String(texto || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!itens.length) return;
    sel.innerHTML = '';
    sel.appendChild(el('option', { value: '' }, vazio));
    itens.forEach(function (it) { sel.appendChild(el('option', { value: it }, it)); });
  }

  /* Divide o texto em trechos normais e em negrito.
     1) Se o texto tiver **trecho**, usa essa marcação.
     2) Senão, usa os trechos que já estavam em <strong> no HTML original. */
  function trechos(texto, destaques) {
    var out = [];
    if (texto.indexOf('**') !== -1) {
      texto.split('**').forEach(function (t, i) {
        if (t) out.push({ t: t, b: i % 2 === 1 });
      });
      return out;
    }
    var pos = 0;
    (destaques || []).forEach(function (d) {
      var idx = texto.indexOf(d, pos);
      if (idx < 0) return;
      if (idx > pos) out.push({ t: texto.slice(pos, idx), b: false });
      out.push({ t: d, b: true });
      pos = idx + d.length;
    });
    if (pos < texto.length) out.push({ t: texto.slice(pos), b: false });
    return out;
  }

  /* Preenche um elemento com segurança (sem innerHTML).
     comQuebra: aceita \n ou | como separador de linha (usado no título do início). */
  function preencherTexto(n, v, comQuebra) {
    var destaques = Array.prototype.map.call(n.querySelectorAll('strong'), function (s) {
      return s.textContent.trim();
    }).filter(Boolean);

    var partes = comQuebra
      ? v.split(/\r?\n|\|/).map(function (s) { return s.trim(); }).filter(Boolean)
      : [v];

    n.textContent = '';
    partes.forEach(function (parte, i) {
      if (i > 0) {
        n.appendChild(document.createTextNode(' '));
        /*n.appendChild(el('br', { class: 'quebra-desk' }));*/
        n.appendChild(el('br'));

      }
      trechos(parte, destaques).forEach(function (s) {
        if (s.b) n.appendChild(el('strong', { class: 'destaque' }, s.t));
        else n.appendChild(document.createTextNode(s.t));
      });
    });
  }

  /* ===== Conteúdo do site ===== */
  async function carregar() {
    var r = await sb.from('site_conteudo').select('dados').eq('id', 'site').maybeSingle();
    D = r.data && r.data.dados;
    if (r.error || !D || !Object.keys(D).length) return;

    document.querySelectorAll('[data-k]').forEach(function (n) {
      var chave = n.getAttribute('data-k');
      var v = get(D, chave);
      if (typeof v !== 'string' || !v.trim()) return;
      if (chave === 'inicio.titulo') preencherTexto(n, v, true);
      else preencherTexto(n, v, false);
    });

    if (D.aulas && Array.isArray(D.aulas.linhas)) {
      var tb = $('s-aulas'); tb.innerHTML = '';
      D.aulas.linhas.forEach(function (l) {
        var tr = el('tr', { style: 'border-bottom:1px solid var(--stone);' });
        [l.modalidade, l.dias, l.horario, l.nivel].forEach(function (v) { tr.appendChild(el('td', { style: 'padding:.9rem;' }, v || '')); });
        tb.appendChild(tr);
      });
    }

    if (Array.isArray(D.eventos)) {
      var ev = $('s-eventos'); ev.innerHTML = '';
      D.eventos.forEach(function (e) {
        var a = el('article', { class: 'card' });
        a.appendChild(el('p', { style: 'font-size:.8rem; letter-spacing:.1em; color:var(--vermilion); margin:0 0 .5rem; text-transform:uppercase;' }, e.data));
        a.appendChild(el('h3', { style: 'font-size:1.2rem; margin:0 0 .6rem;' }, e.nome));
        a.appendChild(el('p', { style: 'color:var(--muted); line-height:1.6; margin:0 0 1rem;' }, e.descricao));
        a.appendChild(el('a', { class: 'btn', href: '#contato', style: 'font-size:.8rem;' }, 'Saber mais'));
        ev.appendChild(a);
      });
    }

    var ct = D.contato;
    if (ct) {
      /* WhatsApp: mantém só os dígitos e garante o DDI 55 quando faltar.
         Aceita "79999899242" (11 dígitos) ou "5579999899242" (13 dígitos). */
      var w = String(ct.whatsapp || '').replace(/\D/g, '');
      if (w && (w.length === 10 || w.length === 11)) w = '55' + w;
      if (w) {
        var msgWhats = 'Olá! Entrei pelo site e gostaria de informações';
        $('s-whats').href = 'https://wa.me/' + w + '?text=' + encodeURIComponent(msgWhats);
      }
      if (ct.instagram) { var ig = $('s-insta'); var u = ct.instagram.replace(/^@/, ''); ig.href = 'https://instagram.com/' + encodeURIComponent(u); ig.textContent = 'Instagram @' + u; }
      if (ct.endereco) {
        var mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ct.endereco);
        $('s-end').textContent = ct.endereco; $('s-end').href = mapa; $('s-mapa').href = mapa;
      }
    }

    var fd = D.fundador;
    if (fd) {
      if (fd.fotoUrl) {
        var box = $('s-fotoFund'); box.innerHTML = ''; box.style.padding = '0'; box.style.border = '0';
        box.appendChild(el('img', { src: fd.fotoUrl, alt: 'Fotografia de ' + (fd.nome || 'Morihei Ueshiba'), style: 'width:100%; height:100%; object-fit:cover;' }));
      }
      if (fd.biografia) {
        var bio = $('s-bio'); bio.innerHTML = '';
        fd.biografia.split(/\n\s*\n/).forEach(function (p) { if (p.trim()) bio.appendChild(el('p', null, p.trim())); });
      }
      if (Array.isArray(fd.linhaDoTempo)) {
        var tl = $('s-timeline'); tl.innerHTML = '';
        fd.linhaDoTempo.forEach(function (t) {
          var li = el('li'); li.appendChild(el('strong', null, t.ano)); li.appendChild(document.createTextNode(t.texto || '')); tl.appendChild(li);
        });
      }
    }

    if (Array.isArray(D.galeria) && window.ASAIK_renderGallery) window.ASAIK_renderGallery(D.galeria);

    var mb = D.membros;
    if (mb) {
      opcoes($('m-grad'), mb.graduacoes, 'Selecione');
      opcoes($('m-dan'), mb.danOpcoes, 'Selecione o grau');
      if (mb.enderecoPlaceholder) $('m-end').placeholder = mb.enderecoPlaceholder;
      $('fotoField').hidden = mb.fotoAtiva === false;
      if (mb.mensagemEnvio) $('matriculaOk').textContent = mb.mensagemEnvio;
    }
  }
  carregar().catch(function () {});

  /* ===== Área de membros: código de acesso ===== */
  var codigoAtual = '';
  var gate = $('codigoForm'), form = $('matriculaForm'), msg = $('codigoMsg'), ok = $('matriculaOk'), fotoPrev = $('fotoPrev');
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

  function erro(t) { msg.textContent = t; msg.hidden = false; }

  gate.addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = gate.querySelector('button'); var cod = $('m-codigo').value.trim();
    msg.hidden = true; ok.hidden = true; btn.disabled = true;
    var r = await sb.rpc('obter_matricula_por_codigo', { p_codigo: cod });
    btn.disabled = false;
    if (r.error || !r.data) { erro('Código inválido ou expirado. Solicite um novo código ao administrador.'); return; }
    codigoAtual = cod;
    form.reset();
    var d = r.data;
    if (!d.novo) {
      $('m-nome').value = d.nome || ''; $('m-tel').value = d.telefone || ''; $('m-end').value = d.endereco || '';
      $('m-grad').value = d.graduacao || '';
      $('m-grad').dispatchEvent(new Event('change'));
      if (d.dan) $('m-dan').value = d.dan;
      setTimeout(function () { if (d.tem_foto) fotoPrev.textContent = 'Foto já cadastrada. Envie outra apenas se quiser trocar.'; }, 10);
    }
    $('formModo').textContent = d.novo ? 'Primeiro cadastro: preencha seus dados.' : 'Confira e corrija seus dados, se necessário.';
    gate.hidden = true; form.hidden = false; $('m-nome').focus();
  });

  $('trocarCodigo').addEventListener('click', function () {
    codigoAtual = ''; form.reset(); form.hidden = true; gate.hidden = false; $('m-codigo').value = ''; $('m-codigo').focus();
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!form.reportValidity() || !codigoAtual) return;
    var btn = $('enviarBtn'); btn.disabled = true; btn.textContent = 'Enviando...';
    try {
      var fotoPath = null;
      var f = $('m-foto').files && $('m-foto').files[0];
      if (f && !$('fotoField').hidden) {
        if (!EXT[f.type] || f.size > 5 * 1024 * 1024) throw new Error('Foto inválida: use JPG, PNG ou WEBP de até 5 MB.');
        fotoPath = 'alunos/' + crypto.randomUUID() + '.' + EXT[f.type];
        var up = await sb.storage.from('fotos').upload(fotoPath, f, { contentType: f.type });
        if (up.error) throw new Error('Não foi possível enviar a foto.');
      }
      var grad = $('m-grad').value;
      var r = await sb.rpc('enviar_matricula', {
        p_codigo: codigoAtual, p_nome: $('m-nome').value.trim(), p_telefone: $('m-tel').value.trim(),
        p_graduacao: grad, p_dan: grad === 'Preta' ? $('m-dan').value : '', p_endereco: $('m-end').value.trim(),
        p_foto_path: fotoPath, p_consentimento: $('m-consent').checked
      });
      if (r.error) throw new Error(/expirado|inválido/i.test(r.error.message) ? 'Código inválido ou expirado. Solicite um novo ao administrador.' : 'Não foi possível enviar. Tente novamente.');
      codigoAtual = ''; form.reset(); form.hidden = true; gate.hidden = false; $('m-codigo').value = '';
      ok.hidden = false; ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) { erro(err.message); msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    btn.disabled = false; btn.textContent = 'Enviar cadastro';
  });
})();
