// Th Barbearia — funções compartilhadas entre as páginas
(function () {
  'use strict';

  var CHAVE_USUARIO = 'thBarbeariaUsuario';
  var CHAVE_PEDIDOS = 'thBarbeariaPedidos';

  function lerUsuario() {
    try {
      var bruto = localStorage.getItem(CHAVE_USUARIO);
      return bruto ? JSON.parse(bruto) : null;
    } catch (e) { return null; }
  }
  function salvarUsuario(u) {
    try { localStorage.setItem(CHAVE_USUARIO, JSON.stringify(u)); } catch (e) {}
  }
  function apagarUsuario() {
    try { localStorage.removeItem(CHAVE_USUARIO); } catch (e) {}
  }
  function lerPedidos() {
    try {
      var bruto = localStorage.getItem(CHAVE_PEDIDOS);
      var lista = bruto ? JSON.parse(bruto) : [];
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return []; }
  }
  function salvarPedido(pedido) {
    var lista = lerPedidos();
    lista.unshift(pedido);
    try { localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(lista)); } catch (e) {}
    return lista;
  }
  function iniciais(nome) {
    var partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return 'TH';
    var letras = partes[0].charAt(0);
    if (partes.length > 1) letras += partes[partes.length - 1].charAt(0);
    return letras.toUpperCase();
  }

  // Expõe para agenda.js e perfil.js
  window.TH = {
    lerUsuario: lerUsuario,
    salvarUsuario: salvarUsuario,
    apagarUsuario: apagarUsuario,
    lerPedidos: lerPedidos,
    salvarPedido: salvarPedido,
    iniciais: iniciais
  };

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-ano]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
    var usuario = lerUsuario();
    if (usuario && usuario.nome) {
      document.querySelectorAll('[data-perfil-link]').forEach(function (el) {
        el.textContent = iniciais(usuario.nome) + ' · Perfil';
      });
    }
  });
})();
