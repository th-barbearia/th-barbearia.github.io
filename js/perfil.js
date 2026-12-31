// Th Barbearia — perfil: conta só com nome e Gmail, salva no navegador
(function () {
  'use strict';

  var form = document.querySelector('[data-form]');
  var campoNome = document.querySelector('[data-nome]');
  var campoGmail = document.querySelector('[data-gmail]');
  var botaoSubmit = document.querySelector('[data-submit]');
  var botaoCancelar = document.querySelector('[data-cancelar]');
  var aviso = document.querySelector('[data-aviso]');
  var caixaPerfil = document.querySelector('[data-perfil]');
  var editando = false;

  function dizer(texto, tipo) {
    aviso.textContent = texto || '';
    aviso.className = 'aviso' + (tipo ? ' ' + tipo : '');
  }
  function gmailValido(valor) {
    return /^[^\s@]+@gmail\.com$/i.test(String(valor || '').trim());
  }

  function mostrarPerfil(usuario) {
    form.classList.add('oculto');
    caixaPerfil.classList.remove('oculto');
    document.querySelector('[data-avatar]').textContent = window.TH.iniciais(usuario.nome);
    document.querySelector('[data-nome-user]').textContent = usuario.nome;
    document.querySelector('[data-gmail-user]').textContent = usuario.gmail;
    var caixaPedidos = document.querySelector('[data-pedidos]');
    var pedidos = window.TH.lerPedidos();
    caixaPedidos.innerHTML = '';
    if (!pedidos.length) {
      var vazio = document.createElement('p');
      vazio.textContent = 'Nenhum pedido ainda. Toque em “Agendar horário” para fazer o primeiro.';
      vazio.style.color = 'var(--muted)';
      caixaPedidos.appendChild(vazio);
    }
    pedidos.forEach(function (p) {
      var div = document.createElement('div');
      div.className = 'pedido';
      var titulo = document.createElement('strong');
      var quando = p.horario ? ' às ' + p.horario : (p.periodo ? ', pela ' + p.periodo : '');
      titulo.textContent = p.servico + ' — ' + p.dia + quando;
      div.appendChild(titulo);
      var detalhe = document.createElement('small');
      detalhe.textContent = p.mensagem || '';
      div.appendChild(detalhe);
      caixaPedidos.appendChild(div);
    });
  }

  function mostrarForm(usuario) {
    caixaPerfil.classList.add('oculto');
    form.classList.remove('oculto');
    campoNome.value = usuario ? usuario.nome : '';
    campoGmail.value = usuario ? usuario.gmail : '';
    botaoSubmit.textContent = editando ? 'Salvar alterações' : 'Criar conta';
    botaoCancelar.classList.toggle('oculto', !editando);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = campoNome.value.trim();
    var gmail = campoGmail.value.trim().toLowerCase();
    if (nome.length < 2) {
      dizer('Escreva seu nome para criar a conta.', 'erro');
      campoNome.focus();
      return;
    }
    if (!gmailValido(gmail)) {
      dizer('Use um Gmail válido, terminando em @gmail.com.', 'erro');
      campoGmail.focus();
      return;
    }
    var usuario = { nome: nome, gmail: gmail };
    window.TH.salvarUsuario(usuario);
    editando = false;
    dizer('');
    mostrarPerfil(usuario);
    document.querySelectorAll('[data-perfil-link]').forEach(function (el) {
      el.textContent = window.TH.iniciais(nome) + ' · Perfil';
    });
  });

  document.querySelector('[data-editar]').addEventListener('click', function () {
    editando = true;
    dizer('');
    mostrarForm(window.TH.lerUsuario());
  });
  botaoCancelar.addEventListener('click', function () {
    editando = false;
    dizer('');
    var usuario = window.TH.lerUsuario();
    if (usuario) mostrarPerfil(usuario); else mostrarForm(null);
  });
  document.querySelector('[data-sair]').addEventListener('click', function () {
    window.TH.apagarUsuario();
    editando = false;
    document.querySelectorAll('[data-perfil-link]').forEach(function (el) {
      el.textContent = 'Perfil';
    });
    mostrarForm(null);
    dizer('Você saiu da conta neste aparelho.', 'ok');
  });

  var usuarioSalvo = window.TH.lerUsuario();
  if (usuarioSalvo && usuarioSalvo.nome && usuarioSalvo.gmail) {
    mostrarPerfil(usuarioSalvo);
  } else {
    mostrarForm(null);
  }
})();
