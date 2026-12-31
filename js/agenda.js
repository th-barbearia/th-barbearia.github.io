// Th Barbearia — agendamento: serviço, dia, período, nome e mensagem pronta
(function () {
  'use strict';

  var SERVICOS = { corte: 'corte', barba: 'barba', combo: 'corte + barba' };
  var estado = { servico: '', dia: null, periodo: '' };

  var botoesServico = Array.prototype.slice.call(document.querySelectorAll('[data-servico]'));
  var caixaDias = document.querySelector('[data-dias]');
  var botoesPeriodo = Array.prototype.slice.call(document.querySelectorAll('[data-periodo]'));
  var campoNome = document.querySelector('[data-nome]');
  var campoMensagem = document.querySelector('[data-mensagem]');
  var aviso = document.querySelector('[data-aviso]');

  function dizer(texto, tipo) {
    aviso.textContent = texto || '';
    aviso.className = 'aviso' + (tipo ? ' ' + tipo : '');
  }

  function selecionar(botoes, ativo) {
    botoes.forEach(function (b) { b.classList.toggle('sel', b === ativo); });
  }

  // Dias: hoje + próximos 6 dias, com datas reais
  var DIAS_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function rotuloDia(data, deslocamento) {
    var dd = String(data.getDate()).padStart(2, '0');
    var mm = String(data.getMonth() + 1).padStart(2, '0');
    if (deslocamento === 0) return 'Hoje (' + dd + '/' + mm + ')';
    if (deslocamento === 1) return 'Amanhã (' + dd + '/' + mm + ')';
    var nome = DIAS_SEMANA[data.getDay()];
    return nome.charAt(0).toUpperCase() + nome.slice(1) + ' (' + dd + '/' + mm + ')';
  }
  function textoDia(data, deslocamento) {
    var dd = String(data.getDate()).padStart(2, '0');
    var mm = String(data.getMonth() + 1).padStart(2, '0');
    if (deslocamento === 0) return 'hoje (' + dd + '/' + mm + ')';
    if (deslocamento === 1) return 'amanhã (' + dd + '/' + mm + ')';
    return DIAS_SEMANA[data.getDay()] + ' (' + dd + '/' + mm + ')';
  }

  var botoesDia = [];
  for (var i = 0; i < 7; i++) {
    (function (deslocamento) {
      var data = new Date();
      data.setDate(data.getDate() + deslocamento);
      var botao = document.createElement('button');
      botao.className = 'chip';
      botao.textContent = rotuloDia(data, deslocamento);
      botao.addEventListener('click', function () {
        estado.dia = { data: data, texto: textoDia(data, deslocamento) };
        selecionar(botoesDia, botao);
        atualizarMensagem();
      });
      caixaDias.appendChild(botao);
      botoesDia.push(botao);
    })(i);
  }

  botoesServico.forEach(function (botao) {
    botao.addEventListener('click', function () {
      estado.servico = botao.getAttribute('data-servico');
      selecionar(botoesServico, botao);
      atualizarMensagem();
    });
  });
  botoesPeriodo.forEach(function (botao) {
    botao.addEventListener('click', function () {
      estado.periodo = botao.getAttribute('data-periodo');
      selecionar(botoesPeriodo, botao);
      atualizarMensagem();
    });
  });
  campoNome.addEventListener('input', atualizarMensagem);

  function montarMensagem() {
    var nome = campoNome.value.trim();
    var partes = ['Olá, Th Barbearia!'];
    var pedido = 'Quero agendar';
    if (estado.servico) pedido += ' ' + SERVICOS[estado.servico];
    if (estado.dia) pedido += ' para ' + estado.dia.texto;
    if (estado.periodo) pedido += ', de preferência pela ' + estado.periodo;
    partes.push(pedido + '.');
    if (nome) partes.push('Meu nome é ' + nome + '.');
    partes.push('Pode confirmar o horário? Obrigado!');
    return partes.join(' ');
  }
  function atualizarMensagem() {
    campoMensagem.value = montarMensagem();
    dizer('');
  }

  // Serviço pré-selecionado vindo da página inicial (?servico=corte|barba|combo)
  var params = new URLSearchParams(window.location.search);
  var servicoUrl = params.get('servico');
  if (servicoUrl && SERVICOS[servicoUrl]) {
    estado.servico = servicoUrl;
    botoesServico.forEach(function (b) {
      b.classList.toggle('sel', b.getAttribute('data-servico') === servicoUrl);
    });
  }

  // Nome preenchido a partir do perfil salvo
  if (window.TH) {
    var usuario = window.TH.lerUsuario();
    if (usuario && usuario.nome) campoNome.value = usuario.nome;
  }

  document.querySelector('[data-copiar]').addEventListener('click', function () {
    var texto = campoMensagem.value;
    function sucesso() { dizer('Mensagem copiada ✓ Agora é só colar e enviar.', 'ok'); }
    function manual() {
      campoMensagem.removeAttribute('readonly');
      campoMensagem.select();
      try {
        if (document.execCommand('copy')) { sucesso(); }
        else { dizer('Selecione a mensagem acima e copie manualmente.', 'erro'); }
      } catch (e) {
        dizer('Selecione a mensagem acima e copie manualmente.', 'erro');
      }
      campoMensagem.setAttribute('readonly', '');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(sucesso, manual);
    } else {
      manual();
    }
  });

  document.querySelector('[data-salvar]').addEventListener('click', function () {
    if (!estado.servico || !estado.dia || !estado.periodo) {
      dizer('Escolha serviço, dia e período para salvar o pedido.', 'erro');
      return;
    }
    if (window.TH) {
      window.TH.salvarPedido({
        servico: SERVICOS[estado.servico],
        dia: estado.dia.texto,
        periodo: estado.periodo,
        nome: campoNome.value.trim(),
        mensagem: campoMensagem.value,
        criadoEm: new Date().toISOString()
      });
    }
    dizer('Pedido salvo ✓ Ele aparece em “Meus pedidos” no seu perfil.', 'ok');
  });

  document.querySelector('[data-limpar]').addEventListener('click', function () {
    estado = { servico: '', dia: null, periodo: '' };
    [botoesServico, botoesDia, botoesPeriodo].forEach(function (lista) {
      lista.forEach(function (b) { b.classList.remove('sel'); });
    });
    campoNome.value = '';
    atualizarMensagem();
    dizer('Escolhas limpas.', 'ok');
  });

  atualizarMensagem();
})();
