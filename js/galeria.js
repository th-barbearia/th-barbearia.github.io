// Th Barbearia — galeria de fotos com filtros e foto ampliada
(function () {
  'use strict';

  var figuras = Array.prototype.slice.call(document.querySelectorAll('[data-grade] figure'));
  var botoesFiltro = Array.prototype.slice.call(document.querySelectorAll('[data-filtro]'));
  var contagem = document.querySelector('[data-contagem]');
  var lightbox = document.querySelector('[data-lightbox]');
  var imgGrande = document.querySelector('[data-lightbox-img]');
  var legenda = document.querySelector('[data-lightbox-legenda]');
  var contador = document.querySelector('[data-lightbox-contador]');
  var miniaturas = document.querySelector('[data-miniaturas]');
  var visiveis = figuras.slice();
  var indice = 0;

  function aplicarFiltro(filtro) {
    visiveis = figuras.filter(function (fig) {
      var mostrar = filtro === 'todas' || fig.getAttribute('data-categoria') === filtro;
      fig.classList.toggle('oculto', !mostrar);
      return mostrar;
    });
    if (contagem) {
      contagem.textContent = visiveis.length === 1
        ? '1 foto'
        : visiveis.length + ' fotos';
    }
  }

  botoesFiltro.forEach(function (botao) {
    botao.addEventListener('click', function () {
      botoesFiltro.forEach(function (b) { b.classList.remove('sel'); });
      botao.classList.add('sel');
      aplicarFiltro(botao.getAttribute('data-filtro'));
    });
  });

  function mostrarFoto(i) {
    if (!visiveis.length) return;
    indice = (i + visiveis.length) % visiveis.length;
    var fig = visiveis[indice];
    var img = fig.querySelector('img');
    imgGrande.src = img.src;
    imgGrande.alt = img.alt;
    legenda.textContent = fig.getAttribute('data-legenda') || img.alt;
    contador.textContent = (indice + 1) + ' / ' + visiveis.length;
    miniaturas.innerHTML = '';
    visiveis.forEach(function (f, j) {
      var mini = document.createElement('img');
      mini.src = f.querySelector('img').src;
      mini.alt = f.getAttribute('data-legenda') || '';
      if (j === indice) mini.classList.add('sel');
      mini.addEventListener('click', function () { mostrarFoto(j); });
      miniaturas.appendChild(mini);
    });
  }

  function abrir(fig) {
    var i = visiveis.indexOf(fig);
    if (i < 0) return;
    lightbox.classList.add('aberto');
    document.body.style.overflow = 'hidden';
    mostrarFoto(i);
  }
  function fechar() {
    lightbox.classList.remove('aberto');
    document.body.style.overflow = '';
  }

  figuras.forEach(function (fig) {
    fig.addEventListener('click', function () { abrir(fig); });
  });
  document.querySelector('[data-fechar]').addEventListener('click', fechar);
  document.querySelector('[data-anterior]').addEventListener('click', function () { mostrarFoto(indice - 1); });
  document.querySelector('[data-proxima]').addEventListener('click', function () { mostrarFoto(indice + 1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) fechar(); });
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('aberto')) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'ArrowLeft') mostrarFoto(indice - 1);
    if (e.key === 'ArrowRight') mostrarFoto(indice + 1);
  });

  // Deslize no celular
  var toqueX = null;
  lightbox.addEventListener('touchstart', function (e) { toqueX = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    if (toqueX === null) return;
    var dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 40) mostrarFoto(indice + (dx < 0 ? 1 : -1));
    toqueX = null;
  }, { passive: true });

  aplicarFiltro('todas');
})();
