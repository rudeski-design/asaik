(function () {
  'use strict';
  var C = window.ASAIK_CONFIG;
  if (!C || !window.supabase) { alert('Configuração do Supabase não encontrada (js/config.js).'); return; }
  var sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);

  /* ===== Conteúdo padrão (usado se o banco ainda estiver vazio) ===== */
  var DEFAULTS = {
    inicio: {
      titulo: 'O caminho da harmonia, praticado em Sergipe',
      texto: 'A ASAIK reúne praticantes de Aikido e promove o trabalho, os valores e a agenda de eventos da arte marcial no estado.',
      botaoPrincipal: 'Quero conhecer',
      botaoSecundario: 'Ver eventos'
    },
    sobre: {
      p1: 'A Associação Sergipana de Aikido, ASAIK, dedica-se a difundir o Aikido no estado de Sergipe, preservando os fundamentos técnicos e filosóficos da arte.',
      p2: 'Nosso foco é a formação de praticantes com disciplina, respeito e equilíbrio, tanto no dojo quanto no dia a dia.'
    },
    aikido: {
      texto: 'O Aikido é uma arte marcial japonesa que utiliza o movimento circular, o equilíbrio e o aproveitamento da força do oponente. Não há competição: o objetivo é a construção do autocontrole e da harmonia.',
      cards: [
        { titulo: 'Equilíbrio', texto: 'Trabalho de postura, centro e movimento fluido.' },
        { titulo: 'Respeito', texto: 'Cortesia com parceiros, instrutores e o espaço do dojo.' },
        { titulo: 'Harmonia', texto: 'Conduzir conflitos com inteligência e serenidade.' }
      ]
    },
    fundador: {
      nome: 'Morihei Ueshiba',
      subtitulo: 'O Fundador do Aikido, conhecido como O-Sensei, ou "grande mestre".',
      fotoUrl: '',
      biografia: 'Morihei Ueshiba nasceu em 14 de dezembro de 1883, em Tanabe, na província de Wakayama, no Japão. Desde jovem dedicou-se às artes marciais, buscando um caminho que unisse técnica, disciplina e espiritualidade.\n\nEle estudou o Daito-ryu Aiki-jujutsu com Sokaku Takeda, base técnica que mais tarde influenciaria profundamente o desenvolvimento do Aikido. Também se aproximou do movimento religioso Omoto-kyo, que marcou sua visão de paz e harmonia.\n\nAo longo de sua vida, transformou essa busca em uma prática voltada à harmonia e ao autocontrole. O nome "Aikido" passou a ser usado para designar esse caminho, em que o praticante busca conduzir o ataque, sem a intenção de ferir.\n\nFaleceu em 26 de abril de 1969, em Iwama, onde havia estabelecido seu dojo e onde sua prática continua sendo lembrada.',
      legado: 'O legado de O-Sensei está na prática diária de milhares de praticantes ao redor do mundo. Na ASAIK, cada treino busca manter viva essa visão de harmonia, respeito e cuidado com o próximo.',
      linhaDoTempo: [
        { ano: '1883', texto: 'Nascimento em Tanabe, Wakayama, Japão.' },
        { ano: 'Juventude', texto: 'Início do contato com as artes marciais tradicionais.' },
        { ano: 'Formação', texto: 'Estudo do Daito-ryu Aiki-jujutsu com Sokaku Takeda.' },
        { ano: 'Espiritualidade', texto: 'Aproximação com o Omoto-kyo e busca pela harmonia.' },
        { ano: 'Consolidação', texto: 'Desenvolvimento e difusão do Aikido, com o dojo em Iwama.' },
        { ano: '1969', texto: 'Falecimento em Iwama, Japão.' }
      ]
    },
    aulas: {
      experimental: '[CONDIÇÕES DA AULA EXPERIMENTAL]',
      linhas: [
        { modalidade: 'Aikido adulto', dias: '[DIAS]', horario: '[HORÁRIO]', nivel: 'Iniciante e avançado' },
        { modalidade: 'Aikido infantil', dias: '[DIAS]', horario: '[HORÁRIO]', nivel: 'Crianças' }
      ]
    },
    eventos: [
      { data: '[DATA]', nome: '[NOME DO EVENTO]', descricao: '[Descrição breve: local, instrutores convidados e público]' },
      { data: '[DATA]', nome: '[NOME DO EVENTO]', descricao: '[Descrição breve: local, instrutores convidados e público]' }
    ],
    galeria: Array.from({ length: 16 }, function (_, i) { return { src: '', alt: 'Foto ' + (i + 1) }; }),
    membros: {
      titulo: 'Área de membros',
      texto: 'Digite o código fornecido pelo administrador para liberar o formulário de matrícula.',
      aviso: 'Esta página é destinada apenas a alunos da academia.',
      enderecoPlaceholder: 'Av/Rua/Travessa, Maria Auxiliadora, 100, Condomínio Morada do Sol, bloco A, Apto 303, Coroa do Meio, Aracaju, SE, Cep: 49036-090',
      graduacoes: 'Branca, Amarela, Roxa, Verde, Azul, Marrom, Preta',
      danOpcoes: '1º Dan, 2º Dan, 3º Dan, 4º Dan, 5º Dan',
      fotoAtiva: true,
      mensagemEnvio: 'Cadastro enviado com sucesso! Em breve a equipe da ASAIK entrará em contato.'
    },
    contato: {
      telefone: '[TELEFONE]', email: '[E-MAIL]', whatsapp: '55000000000',
      instagram: '[USUARIO]', endereco: '[ENDEREÇO COMPLETO] - Aracaju/SE', horario: '[COMPLETAR]'
    }
  };

  function merge(d, s) {
    if (Array.isArray(d)) return Array.isArray(s) ? s : JSON.parse(JSON.stringify(d));
    if (d && typeof d === 'object') {
      var o = {};
      Object.keys(d).forEach(function (k) { o[k] = merge(d[k], s ? s[k] : undefined); });
      return o;
    }
    return (s === undefined || s === null) ? d : s;
  }

  var data = merge(DEFAULTS, {});
  var matriculas = [], codigos = [];
  var atual = 'inicio', pendente = false, filtroMatriculas = '';
  var editandoId = null, fotoFile = null;

  var ICONS = {
    inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    sobre: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    aikido: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6"/><path d="M8 11l4 3 4-3"/><path d="M9 21l3-7 3 7"/>',
    fundador: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    aulas: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    eventos: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    galeria: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 15l5-5 4 4 3-3 6 6"/>',
    contato: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    membros: '<circle cx="9" cy="8" r="4"/><path d="M2 21c.8-3.6 3.6-6 7-6s6.2 2.4 7 6"/>',
    matriculas: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    publicacao: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>'
  };
  function icon(n) { return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>'; }

  var SECOES = [
    { id: 'inicio', label: 'Início' }, { id: 'sobre', label: 'Sobre' }, { id: 'aikido', label: 'Aikido' },
    { id: 'fundador', label: 'Fundador' }, { id: 'aulas', label: 'Aulas' }, { id: 'eventos', label: 'Eventos' },
    { id: 'galeria', label: 'Galeria' }, { id: 'contato', label: 'Contato' }, { id: 'membros', label: 'Membros' },
    { id: 'matriculas', label: 'Matrículas' }, { id: 'publicacao', label: 'Publicação' }
  ];

  /* ===== Utilidades ===== */
  var $ = function (id) { return document.getElementById(id); };
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function getPath(p) { return p.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, data); }
  function setPath(p, v) {
    var k = p.split('.'), o = data;
    for (var i = 0; i < k.length - 1; i++) o = o[k[i]];
    o[k[k.length - 1]] = v;
    marcarPendente();
  }
  window.setPath = setPath;
  function campo(label, path, tipo, ajuda) {
    var v = esc(getPath(path));
    var input = tipo === 'textarea'
      ? '<textarea class="input" oninput="setPath(\'' + path + '\', this.value)">' + v + '</textarea>'
      : '<input class="input" type="' + (tipo || 'text') + '" value="' + v + '" oninput="setPath(\'' + path + '\', this.value)">';
    return '<div><label class="label">' + label + '</label>' + input + (ajuda ? '<p class="hint">' + ajuda + '</p>' : '') + '</div>';
  }
  function card(t, c) { return '<section class="card"><h3 class="card-title">' + t + '</h3>' + c + '</section>'; }
  function marcarPendente() { pendente = true; var s = $('status'); s.textContent = 'Alterações não publicadas'; s.style.color = 'var(--vermilion)'; }
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 4000);
  }
  function dataBR(v) { return v ? new Date(v).toLocaleDateString('pt-BR') : ''; }
  function opcoes(texto, sel, vazio) {
    var html = vazio ? '<option value="">' + vazio + '</option>' : '';
    String(texto || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (it) {
      html += '<option value="' + esc(it) + '"' + (it === sel ? ' selected' : '') + '>' + esc(it) + '</option>';
    });
    return html;
  }
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  function validarImagem(f) {
    if (!EXT[f.type]) { toast('Use JPG, PNG ou WEBP.'); return false; }
    if (f.size > 5 * 1024 * 1024) { toast('Arquivo acima de 5 MB.'); return false; }
    return true;
  }

  /* ===== Supabase: carregar e salvar ===== */
  async function carregarConteudo() {
    var r = await sb.from('site_conteudo').select('dados').eq('id', 'site').maybeSingle();
    if (r.error) { toast('Erro ao carregar conteúdo: ' + r.error.message); return; }
    data = merge(DEFAULTS, (r.data && r.data.dados) || {});
  }
  async function carregarMatriculas() {
    var r = await sb.from('matriculas').select('*').order('enviado_em', { ascending: false });
    if (r.error) { toast('Erro ao carregar matrículas: ' + r.error.message); return; }
    matriculas = r.data || [];
    var paths = matriculas.filter(function (m) { return m.foto_path; }).map(function (m) { return m.foto_path; });
    if (paths.length) {
      var s = await sb.storage.from('fotos').createSignedUrls(paths, 3600);
      var mapa = {};
      (s.data || []).forEach(function (x) { if (x.signedUrl) mapa[x.path] = x.signedUrl; });
      matriculas.forEach(function (m) { m.foto_url = mapa[m.foto_path] || ''; });
    }
  }
  async function carregarCodigos() {
    var r = await sb.from('codigos_matricula')
      .select('id, rotulo, matricula_id, expira_em, revogado_em, ultimo_uso_em, criado_em')
      .order('criado_em', { ascending: false }).limit(50);
    codigos = r.error ? [] : r.data;
  }

  $('salvar').addEventListener('click', async function () {
    var b = this; b.disabled = true;
    var r = await sb.from('site_conteudo').upsert({ id: 'site', dados: data, atualizado_em: new Date().toISOString() });
    b.disabled = false;
    if (r.error) { toast('Erro ao salvar: ' + r.error.message); return; }
    pendente = false;
    var s = $('status'); s.textContent = 'Publicado em ' + new Date().toLocaleTimeString('pt-BR'); s.style.color = '';
    toast('Conteúdo publicado! O site já mostra a nova versão.');
    if (atual === 'publicacao') renderSecao();
  });

  /* ===== Menu ===== */
  function renderMenu() {
    $('menu').innerHTML = SECOES.map(function (s) {
      return '<button class="nav-item' + (s.id === atual ? ' active' : '') + '" type="button" data-id="' + s.id + '">' + icon(s.id) + '<span>' + s.label + '</span></button>';
    }).join('');
  }
  $('menu').addEventListener('click', function (e) { var b = e.target.closest('.nav-item'); if (b) irPara(b.getAttribute('data-id')); });
  function irPara(id) {
    atual = id; renderMenu();
    $('titulo').textContent = SECOES.filter(function (x) { return x.id === id; })[0].label;
    renderSecao(); window.scrollTo(0, 0);
  }
  function renderSecao() { $('conteudo').innerHTML = RENDER[atual](); }
  window.renderSecao = renderSecao;

  /* ===== Seções ===== */
  var RENDER = {
    inicio: function () {
      return card('Tela principal', campo('Título', 'inicio.titulo', 'textarea') + '<div style="height:1rem"></div>' +
        campo('Texto de apresentação', 'inicio.texto', 'textarea') + '<div style="height:1rem"></div><div class="grid2">' +
        campo('Botão principal', 'inicio.botaoPrincipal') + campo('Botão secundário', 'inicio.botaoSecundario') + '</div>');
    },
    sobre: function () {
      return card('Sobre a associação', campo('Primeiro parágrafo', 'sobre.p1', 'textarea') + '<div style="height:1rem"></div>' + campo('Segundo parágrafo', 'sobre.p2', 'textarea'));
    },
    aikido: function () {
      return card('Texto principal', campo('O que é o Aikido', 'aikido.texto', 'textarea')) +
        data.aikido.cards.map(function (c, i) {
          return card('Destaque ' + (i + 1), campo('Título', 'aikido.cards.' + i + '.titulo') + '<div style="height:.8rem"></div>' + campo('Texto', 'aikido.cards.' + i + '.texto', 'textarea'));
        }).join('');
    },
    fundador: function () {
      var linhas = data.fundador.linhaDoTempo.map(function (t, i) {
        return '<div class="grid2" style="align-items:end; margin-bottom:.8rem;">' + campo('Marco', 'fundador.linhaDoTempo.' + i + '.ano') +
          '<div><label class="label">Descrição</label><div style="display:flex; gap:.5rem;"><input class="input" value="' + esc(t.texto) +
          '" oninput="setPath(\'fundador.linhaDoTempo.' + i + '.texto\', this.value)"><button class="btn btn-sm" type="button" onclick="removerItem(\'fundador.linhaDoTempo\',' + i + ')" aria-label="Remover marco">' + icon('trash') + '</button></div></div></div>';
      }).join('');
      return card('Identificação', campo('Nome', 'fundador.nome') + '<div style="height:1rem"></div>' + campo('Subtítulo', 'fundador.subtitulo', 'textarea') +
          '<div style="height:1rem"></div>' + campo('URL da foto', 'fundador.fotoUrl', 'text', 'Use uma imagem de domínio público ou licenciada.')) +
        card('Biografia', campo('Texto biográfico', 'fundador.biografia', 'textarea', 'Deixe uma linha em branco entre os parágrafos.') + '<div style="height:1rem"></div>' + campo('Legado', 'fundador.legado', 'textarea')) +
        card('Linha do tempo', linhas + '<button class="btn btn-sm" type="button" onclick="adicionarItem(\'fundador.linhaDoTempo\')">' + icon('plus') + 'Adicionar marco</button>');
    },
    aulas: function () {
      var linhas = data.aulas.linhas.map(function (l, i) {
        var b = 'aulas.linhas.' + i + '.';
        return '<div class="grid2" style="margin-bottom:1rem; padding-bottom:1rem; border-bottom:1px dashed var(--stone);">' +
          campo('Modalidade', b + 'modalidade') + campo('Dias', b + 'dias') + campo('Horário', b + 'horario') + campo('Nível', b + 'nivel') +
          '<div><button class="btn btn-sm" type="button" onclick="removerItem(\'aulas.linhas\',' + i + ')">' + icon('trash') + 'Remover</button></div></div>';
      }).join('');
      return card('Grade de aulas', linhas + '<button class="btn btn-sm" type="button" onclick="adicionarItem(\'aulas.linhas\')">' + icon('plus') + 'Adicionar modalidade</button>') +
        card('Aula experimental', campo('Condições', 'aulas.experimental', 'textarea'));
    },
    eventos: function () {
      return data.eventos.map(function (ev, i) {
        return card('Evento ' + (i + 1), '<div class="grid2">' + campo('Data', 'eventos.' + i + '.data') + campo('Nome', 'eventos.' + i + '.nome') + '</div>' +
          '<div style="height:.8rem"></div>' + campo('Descrição', 'eventos.' + i + '.descricao', 'textarea') +
          '<div style="margin-top:.8rem"><button class="btn btn-sm" type="button" onclick="removerItem(\'eventos\',' + i + ')">' + icon('trash') + 'Remover evento</button></div>');
      }).join('') + '<button class="btn" type="button" onclick="adicionarItem(\'eventos\')">' + icon('plus') + 'Adicionar evento</button>';
    },
    galeria: function () {
      var slots = data.galeria.map(function (f, i) {
        var prev = f.src ? '<img src="' + esc(f.src) + '" alt="">' : 'Foto ' + (i + 1);
        return '<div class="card" style="margin:0;"><div class="thumb" style="margin-bottom:.6rem;">' + prev + '</div>' +
          '<label class="label">Enviar imagem</label><input type="file" accept="image/jpeg,image/png,image/webp" onchange="enviarGaleria(' + i + ', this)" style="margin-bottom:.5rem; max-width:100%;">' +
          '<label class="label">Descrição</label><input class="input" value="' + esc(f.alt) + '" oninput="setPath(\'galeria.' + i + '.alt\', this.value)" style="margin-bottom:.5rem;">' +
          (f.src ? '<button class="btn btn-sm" type="button" onclick="limparGaleria(' + i + ')">' + icon('trash') + 'Remover</button>' : '') + '</div>';
      }).join('');
      return '<p class="hint" style="margin:0 0 1rem; font-size:.9rem;">Grade 4x4. As imagens são enviadas ao Supabase. Depois de trocar as fotos, clique em "Salvar e publicar".</p>' +
        '<div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr));">' + slots + '</div>';
    },
    contato: function () {
      return card('Canais de contato', '<div class="grid2">' + campo('Telefone', 'contato.telefone') + campo('E-mail', 'contato.email') +
          campo('WhatsApp (somente números com DDI)', 'contato.whatsapp', 'text', 'Ex.: 5579999999999') + campo('Instagram (sem @)', 'contato.instagram') + '</div>') +
        card('Localização', campo('Endereço completo', 'contato.endereco', 'textarea') + '<div style="height:1rem"></div>' + campo('Dias e horários de atendimento', 'contato.horario'));
    },
    membros: function () {
      return card('Textos da página', campo('Título', 'membros.titulo') + '<div style="height:1rem"></div>' +
          campo('Texto de apoio', 'membros.texto', 'textarea') + '<div style="height:1rem"></div>' + campo('Aviso de acesso', 'membros.aviso', 'textarea')) +
        card('Mensagem após envio', campo('Texto de confirmação', 'membros.mensagemEnvio', 'textarea')) +
        card('Campos do cadastro', campo('Graduações (separadas por vírgula)', 'membros.graduacoes', 'text', 'A opção Preta libera o campo de grau dan.') + '<div style="height:1rem"></div>' +
          campo('Graus dan (separados por vírgula)', 'membros.danOpcoes') + '<div style="height:1rem"></div>' +
          campo('Texto de apoio do endereço (placeholder)', 'membros.enderecoPlaceholder', 'textarea') + '<div style="height:1rem"></div>' +
          '<label style="display:flex; gap:.5rem; align-items:center; font-size:.9rem;"><input type="checkbox" ' + (data.membros.fotoAtiva ? 'checked ' : '') + 'onchange="setPath(\'membros.fotoAtiva\', this.checked)"> Permitir foto 3x4 no cadastro</label>');
    },
    matriculas: function () {
      var novo = card('Novo aluno: gerar código de acesso',
        '<div class="toolbar" style="margin:0;"><input class="input" id="novoRotulo" placeholder="Nome do aluno" aria-label="Nome do aluno">' +
        '<button class="btn btn-red btn-sm" type="button" onclick="gerarCodigo(null)">' + icon('key') + 'Gerar código</button></div>' +
        '<p class="hint">O aluno usa o código na Área de membros para preencher o cadastro.</p>');

      var termo = filtroMatriculas.trim().toLowerCase();
      var lista = matriculas.filter(function (m) { return !termo || (m.nome + ' ' + m.telefone + ' ' + m.graduacao).toLowerCase().indexOf(termo) !== -1; });
      var cab = '<div class="toolbar"><input class="input" type="search" placeholder="Buscar por nome, telefone ou graduação" value="' + esc(filtroMatriculas) + '" oninput="filtrarMatriculas(this.value)" aria-label="Buscar matrículas">' +
        '<span class="hint" style="margin:0;">' + lista.length + ' de ' + matriculas.length + ' cadastro(s)</span></div>';
      var tabela;
      if (!matriculas.length) tabela = '<div class="empty-msg">Nenhuma matrícula recebida ainda.</div>';
      else if (!lista.length) tabela = '<div class="empty-msg">Nenhum aluno encontrado para essa busca.</div>';
      else tabela = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Foto</th><th scope="col">Aluno</th><th scope="col">Telefone</th><th scope="col">Graduação</th><th scope="col">Endereço</th><th scope="col"><span class="sr">Ações</span></th></tr></thead><tbody>' +
        lista.map(function (m) {
          var grad = m.graduacao + (m.dan ? ' · ' + m.dan : '');
          var foto = m.foto_url ? '<img src="' + esc(m.foto_url) + '" alt="Foto 3x4 de ' + esc(m.nome) + '">' : 'Sem foto';
          return '<tr><td><div class="miniphoto">' + foto + '</div></td>' +
            '<td><strong>' + esc(m.nome) + '</strong><div class="hint" style="margin:.15rem 0 0;">Enviado em ' + dataBR(m.enviado_em) + '</div></td>' +
            '<td>' + esc(m.telefone) + '</td><td><span class="tag' + (m.graduacao === 'Preta' ? ' preta' : '') + '">' + esc(grad) + '</span></td>' +
            '<td style="max-width:260px;">' + esc(m.endereco) + '</td>' +
            '<td><div class="acoes"><button class="btn btn-sm" type="button" onclick="abrirMatricula(\'' + m.id + '\')">' + icon('edit') + 'Editar</button>' +
            '<button class="btn btn-sm" type="button" onclick="gerarCodigo(\'' + m.id + '\')">' + icon('key') + 'Novo código</button>' +
            '<button class="btn btn-sm" type="button" onclick="excluirMatricula(\'' + m.id + '\')" aria-label="Excluir matrícula">' + icon('trash') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div>';

      var agora = Date.now();
      var cods = codigos.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Rótulo</th><th scope="col">Aluno vinculado</th><th scope="col">Validade</th><th scope="col">Último uso</th><th scope="col">Situação</th><th scope="col"><span class="sr">Ações</span></th></tr></thead><tbody>' +
        codigos.map(function (c) {
          var m = matriculas.filter(function (x) { return x.id === c.matricula_id; })[0];
          var ativo = !c.revogado_em && new Date(c.expira_em).getTime() > agora;
          var sit = c.revogado_em ? 'Revogado' : (ativo ? 'Ativo' : 'Expirado');
          return '<tr><td>' + esc(c.rotulo) + '</td><td>' + (m ? esc(m.nome) : '<span class="hint">Aguardando cadastro</span>') + '</td>' +
            '<td>' + dataBR(c.expira_em) + '</td><td>' + (dataBR(c.ultimo_uso_em) || '-') + '</td>' +
            '<td><span class="tag' + (ativo ? ' ok' : '') + '">' + sit + '</span></td>' +
            '<td>' + (ativo ? '<button class="btn btn-sm" type="button" onclick="revogarCodigo(\'' + c.id + '\')">Revogar</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty-msg">Nenhum código gerado.</div>';

      return novo + cab + tabela + '<h3 class="card-title" style="margin-top:1.5rem;">Códigos de acesso (últimos 50)</h3>' + cods;
    },
    publicacao: function () {
      return card('Configuração do site',
        '<p class="hint" style="margin:0 0 .8rem; font-size:.9rem;">Conteúdo público salvo no Supabase. As matrículas não fazem parte deste JSON.</p>' +
        '<textarea class="input" readonly style="min-height:320px; font-family:Consolas,\'Courier New\',monospace; font-size:.8rem;" id="jsonOut">' + esc(JSON.stringify(data, null, 2)) + '</textarea>' +
        '<div style="margin-top:.8rem"><button class="btn btn-sm" type="button" onclick="selecionarJson()">Selecionar tudo</button></div>');
    }
  };

  /* ===== Listas ===== */
  var NOVOS = {
    'fundador.linhaDoTempo': function () { return { ano: '[ANO]', texto: '[DESCRIÇÃO]' }; },
    'aulas.linhas': function () { return { modalidade: '', dias: '[DIAS]', horario: '[HORÁRIO]', nivel: '' }; },
    'eventos': function () { return { data: '[DATA]', nome: '[NOME DO EVENTO]', descricao: '' }; }
  };
  window.adicionarItem = function (p) { getPath(p).push(NOVOS[p]()); marcarPendente(); renderSecao(); };
  window.removerItem = function (p, i) { getPath(p).splice(i, 1); marcarPendente(); renderSecao(); };
  window.selecionarJson = function () { var t = $('jsonOut'); t.focus(); t.select(); };
  window.filtrarMatriculas = function (v) {
    filtroMatriculas = v;
    var pos = document.activeElement && document.activeElement.selectionStart;
    renderSecao();
    var n = document.querySelector('#conteudo input[type="search"]');
    if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} }
  };

  /* ===== Galeria (bucket público) ===== */
  window.enviarGaleria = async function (i, input) {
    var f = input.files && input.files[0];
    if (!f || !validarImagem(f)) { input.value = ''; return; }
    toast('Enviando imagem...');
    var path = 'site/' + crypto.randomUUID() + '.' + EXT[f.type];
    var up = await sb.storage.from('galeria').upload(path, f, { contentType: f.type });
    if (up.error) { toast('Erro no envio: ' + up.error.message); return; }
    var antigo = caminhoGaleria(data.galeria[i].src);
    data.galeria[i].src = sb.storage.from('galeria').getPublicUrl(path).data.publicUrl;
    if (antigo) sb.storage.from('galeria').remove([antigo]);
    marcarPendente(); renderSecao(); toast('Imagem enviada. Clique em "Salvar e publicar".');
  };
  window.limparGaleria = function (i) {
    var antigo = caminhoGaleria(data.galeria[i].src);
    if (antigo) sb.storage.from('galeria').remove([antigo]);
    data.galeria[i].src = ''; marcarPendente(); renderSecao();
  };
  function caminhoGaleria(url) {
    var m = String(url || '').split('/storage/v1/object/public/galeria/');
    return m.length === 2 ? decodeURIComponent(m[1]) : '';
  }

  /* ===== Códigos de matrícula ===== */
  window.gerarCodigo = async function (matriculaId) {
    var rotulo;
    if (matriculaId) {
      var m = matriculas.filter(function (x) { return x.id === matriculaId; })[0];
      if (!confirm('Gerar um novo código para ' + m.nome + '? O código anterior deixará de funcionar.')) return;
      rotulo = m.nome;
    } else {
      rotulo = ($('novoRotulo').value || '').trim();
      if (!rotulo) { toast('Informe o nome do aluno.'); $('novoRotulo').focus(); return; }
    }
    var r = await sb.rpc('gerar_codigo_matricula', { p_rotulo: rotulo, p_matricula_id: matriculaId });
    if (r.error) { toast('Erro ao gerar código: ' + r.error.message); return; }
    $('codigoPara').textContent = 'Aluno: ' + rotulo;
    $('codigoTxt').textContent = r.data;
    $('codigoBg').classList.add('open');
    await carregarCodigos(); renderSecao();
  };
  window.revogarCodigo = async function (id) {
    if (!confirm('Revogar este código? O aluno não conseguirá mais usá-lo.')) return;
    var r = await sb.rpc('revogar_codigo_matricula', { p_id: id });
    if (r.error) { toast('Erro: ' + r.error.message); return; }
    await carregarCodigos(); renderSecao(); toast('Código revogado.');
  };
  $('codigoCopiar').addEventListener('click', function () {
    navigator.clipboard.writeText($('codigoTxt').textContent).then(function () { toast('Código copiado.'); });
  });
  $('codigoFechar').addEventListener('click', function () { $('codigoBg').classList.remove('open'); $('codigoTxt').textContent = ''; });

  /* ===== Edição de matrícula ===== */
  var modal = $('modalBg'), form = $('formMatricula'), eGrad = $('e-grad'), eDan = $('e-dan'), eFoto = $('e-foto'), ePrev = $('e-fotoPrev');
  function syncDanModal() {
    var preta = eGrad.value === 'Preta';
    $('e-danWrap').style.display = preta ? '' : 'none';
    eDan.required = preta; if (!preta) eDan.value = '';
  }
  eGrad.addEventListener('change', syncDanModal);
  function setPrev(src) { ePrev.innerHTML = src ? '<img src="' + esc(src) + '" alt="Foto 3x4">' : 'Sem foto'; }

  window.abrirMatricula = function (id) {
    var m = matriculas.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    editandoId = id; fotoFile = null;
    $('e-nome').value = m.nome; $('e-tel').value = m.telefone; $('e-end').value = m.endereco;
    eGrad.innerHTML = opcoes(data.membros.graduacoes, m.graduacao, 'Selecione');
    eDan.innerHTML = opcoes(data.membros.danOpcoes, m.dan, 'Selecione o grau');
    eFoto.value = ''; setPrev(m.foto_url); syncDanModal();
    modal.classList.add('open'); $('e-nome').focus();
  };
  function fecharModal() { modal.classList.remove('open'); editandoId = null; fotoFile = null; }
  $('modalFechar').addEventListener('click', fecharModal);
  $('modalCancelar').addEventListener('click', fecharModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) fecharModal(); });

  eFoto.addEventListener('change', function () {
    var f = eFoto.files && eFoto.files[0];
    if (!f) { fotoFile = null; return; }
    if (!validarImagem(f)) { eFoto.value = ''; return; }
    fotoFile = f;
    var rd = new FileReader(); rd.onload = function (ev) { setPrev(ev.target.result); }; rd.readAsDataURL(f);
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var m = matriculas.filter(function (x) { return x.id === editandoId; })[0];
    if (!m) return;
    var btn = $('modalSalvar'); btn.disabled = true;
    var upd = {
      nome: $('e-nome').value.trim(), telefone: $('e-tel').value.trim(), graduacao: eGrad.value,
      dan: eGrad.value === 'Preta' ? eDan.value : null, endereco: $('e-end').value.trim()
    };
    var antigo = null;
    try {
      if (fotoFile) {
        var path = 'admin/' + crypto.randomUUID() + '.' + EXT[fotoFile.type];
        var up = await sb.storage.from('fotos').upload(path, fotoFile, { contentType: fotoFile.type });
        if (up.error) throw up.error;
        upd.foto_path = path; antigo = m.foto_path;
      }
      var r = await sb.from('matriculas').update(upd).eq('id', m.id);
      if (r.error) throw r.error;
      if (antigo) await sb.storage.from('fotos').remove([antigo]);
      fecharModal(); await carregarMatriculas(); renderSecao();
      toast('Matrícula atualizada no banco.');
    } catch (err) { toast('Erro: ' + err.message); }
    btn.disabled = false;
  });

  window.excluirMatricula = async function (id) {
    var m = matriculas.filter(function (x) { return x.id === id; })[0];
    if (!m || !confirm('Excluir definitivamente a matrícula de ' + m.nome + '? Essa ação não pode ser desfeita.')) return;
    var r = await sb.from('matriculas').delete().eq('id', id);
    if (r.error) { toast('Erro: ' + r.error.message); return; }
    if (m.foto_path) await sb.storage.from('fotos').remove([m.foto_path]);
    await carregarMatriculas(); await carregarCodigos(); renderSecao(); toast('Matrícula excluída.');
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (modal.classList.contains('open')) fecharModal(); $('codigoBg').classList.remove('open'); }
  });

  /* ===== Acesso ===== */
  async function entrar(session) {
    $('usuario').textContent = session.user.email;
    $('login').classList.remove('active'); $('admin').classList.add('active');
    $('conteudo').innerHTML = '<p class="hint">Carregando dados...</p>';
    await Promise.all([carregarConteudo(), carregarMatriculas(), carregarCodigos()]);
    irPara(atual);
  }
  function mostrarLogin() { $('admin').classList.remove('active'); $('login').classList.add('active'); }

  $('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = $('loginBtn'), erro = $('loginErro');
    btn.disabled = true; erro.hidden = true;
    var r = await sb.auth.signInWithPassword({ email: $('email').value.trim(), password: $('senha').value });
    btn.disabled = false; $('senha').value = '';
    if (r.error) { erro.textContent = 'E-mail ou senha inválidos.'; erro.hidden = false; return; }
    entrar(r.data.session);
  });
  $('logout').addEventListener('click', async function () {
    if (pendente && !confirm('Há alterações não publicadas. Deseja sair mesmo assim?')) return;
    pendente = false; await sb.auth.signOut(); mostrarLogin();
  });
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') mostrarLogin(); });
  window.addEventListener('beforeunload', function (e) { if (pendente) { e.preventDefault(); e.returnValue = ''; } });

  sb.auth.getSession().then(function (r) { if (r.data.session) entrar(r.data.session); });
})();
