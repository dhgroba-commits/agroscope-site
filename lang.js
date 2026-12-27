/* AgroScope - detector y selector de idioma (es / en).
   Cargar en <head>, sin defer/async, DESPUES de los <link rel="alternate" hreflang>. */
(function () {
  'use strict';

  var KEY = 'agroscope-lang';
  var BOTS = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|lighthouse/i;
  var LANG_PARAM = /[?&]lang=(es|en)(?=&|$)/i;

  var actual = /^en/i.test(document.documentElement.lang || '') ? 'en' : 'es';

  function leer() {
    try {
      var v = window.localStorage.getItem(KEY);
      return (v === 'es' || v === 'en') ? v : null;
    } catch (e) { return null; }
  }

  function guardar(v) {
    try {
      window.localStorage.setItem(KEY, v);
      return true;
    } catch (e) { return false; }
  }

  /* Sin almacenamiento no se puede recordar la eleccion del selector:
     redirigir solo devolveria al usuario al idioma del navegador. */
  function hayAlmacenamiento() {
    try {
      window.localStorage.setItem(KEY + '-test', '1');
      window.localStorage.removeItem(KEY + '-test');
      return true;
    } catch (e) { return false; }
  }

  function delNavegador() {
    var lista = navigator.languages;
    var primero = (lista && lista.length ? lista[0] : navigator.language) || '';
    if (!primero) { return actual; }
    return /^es/i.test(primero) ? 'es' : 'en';
  }

  function sinIndex(ruta) {
    return ruta.replace(/index\.html$/, '');
  }

  function queryLimpia() {
    var partes = window.location.search.replace(/^\?/, '').split('&');
    var quedan = [];
    for (var i = 0; i < partes.length; i++) {
      if (partes[i] && !/^lang=/i.test(partes[i])) { quedan.push(partes[i]); }
    }
    return quedan.length ? '?' + quedan.join('&') : '';
  }

  function redirigir(idioma) {
    /* Abierto como archivo local, las rutas del dominio no existen. */
    if (window.location.protocol === 'file:') { return; }
    var link = document.querySelector('link[rel="alternate"][hreflang="' + idioma + '"]');
    if (!link) { return; }
    var ruta;
    try { ruta = new URL(link.href).pathname; } catch (e) { return; }
    if (sinIndex(ruta) === sinIndex(window.location.pathname)) { return; }
    /* La pagina puede consultarlo para no pisar esta redireccion con otra. */
    window.agroscopeLangRedirect = true;
    window.location.replace(ruta + queryLimpia() + window.location.hash);
  }

  var explicito = LANG_PARAM.exec(window.location.search);

  if (explicito) {
    var pedido = explicito[1].toLowerCase();
    guardar(pedido);
    if (pedido !== actual) { redirigir(pedido); }
  } else if (!/[?&]lang=/i.test(window.location.search) &&
             !BOTS.test(navigator.userAgent || '') &&
             hayAlmacenamiento()) {
    var preferido = leer() || delNavegador();
    if (preferido !== actual) { redirigir(preferido); }
  }

  function alElegir() {
    guardar(this.getAttribute('data-lang'));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var i;
    var enlaces = document.querySelectorAll('a[data-lang]');
    for (i = 0; i < enlaces.length; i++) {
      enlaces[i].addEventListener('click', alElegir);
      /* boton del medio: abre en pestana nueva sin disparar "click" */
      enlaces[i].addEventListener('auxclick', alElegir);
    }
    var campos = document.querySelectorAll('input[name="idioma"]');
    for (i = 0; i < campos.length; i++) {
      campos[i].value = actual;
    }
  });
})();
