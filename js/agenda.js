// Th Barbearia — agendamento: serviço, dia, horário (de 1 em 1 hora, das 10h às 20h), nome e mensagem pronta
(function () {
  'use strict';

  var SERVICOS = { corte: 'corte', barba: 'barba', combo: 'corte + barba' };
  // Funcionamento das 10h às 20h: horários de início de 1 em 1 hora, último às 19:00
  var HORARIOS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
  var estado = { servico: '', dia: null, horario: '' };

  var botoesServico = Array.prototype.slice.call(document.querySelectorAll('[data-servico]'));
  var caixaDias = document.querySelector('[data-dias]');
  var caixaHorarios = document.querySelector('[data-horarios]');
  var campoNome = document.querySelector('[data-nome]');
  var campoMensagem = document.querySelector('[data-mensagem]');
  var aviso = document.querySelector('[data-aviso]');
  var avisoHorario = document.querySelector('[data-aviso-horario]');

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

  // Horários de 1 em 1 hora; se o dia for hoje, os que já passaram ficam desabilitados
  var botoesHorario = [];
  HORARIOS.forEach(function (horario) {
    var botao = document.createElement('button');
    botao.className = 'chip';
    botao.textContent = horario;
    botao.setAttribute('data-horario', horario);
    botao.addEventListener('click', function () {
      if (botao.disabled) return;
      estado.horario = horario;
      selecionar(botoesHorario, botao);
      atualizarMensagem();
    });
    caixaHorarios.appendChild(botao);
    botoesHorario.push(botao);
  });

  function atualizarHorarios() {
    var agora = new Date();
    var ehHoje = estado.dia && estado.dia.deslocamento === 0;
    var disponiveis = 0;
    botoesHorario.forEach(function (botao) {
      var horario = botao.getAttribute('data-horario');
      var hora = parseInt(horario.split(':')[0], 10);
      var passou = ehHoje && (hora < agora.getHours() ||
        (hora === agora.getHours() && agora.getMinutes() > 0));
      botao.disabled = !!passou;
      botao.classList.toggle('desabilitado', !!passou);
      if (passou) {
        botao.classList.remove('sel');
        if (estado.horario === horario) estado.horario = '';
      } else {
        disponiveis++;
      }
    });
    if (ehHoje && disponiveis === 0) {
      avisoHorario.textContent = 'Os horários de hoje já passaram. Escolha outro dia para agendar.';
      avisoHorario.className = 'aviso erro';
    } else {
      avisoHorario.textContent = '';
      avisoHorario.className = 'aviso';
    }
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
        estado.dia = { data: data, deslocamento: deslocamento, texto: textoDia(data, deslocamento) };
        selecionar(botoesDia, botao);
        atualizarHorarios();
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
  campoNome.addEventListener('input', atualizarMensagem);

  function montarMensagem() {
    var nome = campoNome.value.trim();
    var partes = ['Olá, Th Barbearia!'];
    var pedido = 'Quero agendar';
    if (estado.servico) pedido += ' ' + SERVICOS[estado.servico];
    if (estado.dia) pedido += ' para ' + estado.dia.texto;
    if (estado.horario) pedido += ' às ' + estado.horario;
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
    if (!estado.servico || !estado.dia || !estado.horario) {
      dizer('Escolha serviço, dia e horário para salvar o pedido.', 'erro');
      return;
    }
    if (window.TH) {
      window.TH.salvarPedido({
        servico: SERVICOS[estado.servico],
        dia: estado.dia.texto,
        horario: estado.horario,
        nome: campoNome.value.trim(),
        mensagem: campoMensagem.value,
        criadoEm: new Date().toISOString()
      });
    }
    dizer('Pedido salvo ✓ Ele aparece em “Meus pedidos” no seu perfil.', 'ok');
  });

  document.querySelector('[data-limpar]').addEventListener('click', function () {
    estado = { servico: '', dia: null, horario: '' };
    [botoesServico, botoesDia, botoesHorario].forEach(function (lista) {
      lista.forEach(function (b) { b.classList.remove('sel'); });
    });
    campoNome.value = '';
    atualizarHorarios();
    atualizarMensagem();
    dizer('Escolhas limpas.', 'ok');
  });

  atualizarHorarios();
  atualizarMensagem();
})();
