(function () {
  var I = window.INDICE || [];
  var q = document.getElementById('q'), sel = document.getElementById('fc'), out = document.getElementById('res');
  function n(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function cont(h, t) { return h.split(t).length - 1; }
  var cursos = [];
  I.forEach(function (i) {
    if (cursos.indexOf(i.c) < 0) cursos.push(i.c);
    i.nt = n(i.t); i.nx = n(i.x); i.nk = n(i.k);
  });
  cursos.forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o);
  });

  function destacar(txt, termos) {
    var s = esc(txt);
    try { s = s.replace(new RegExp('(' + termos.map(escRe).join('|') + ')', 'gi'), '<mark>$1</mark>'); } catch (e) {}
    return s;
  }
  function trechosCodigo(i, termos) {
    var achados = [];
    i.k.split('\u0001').forEach(function (bloco) {
      var L = bloco.split('\n');
      for (var j = 0; j < L.length && achados.length < 3; j++) {
        var nl = n(L[j]);
        if (termos.some(function (t) { return nl.indexOf(t) >= 0; })) {
          achados.push(L.slice(Math.max(0, j - 1), j + 2).join('\n'));
          j += 2;
        }
      }
    });
    return achados;
  }
  function fichaDoc(bruto, termo, res) {
    var t = termo.replace(/^<\/?|\/?>$/g, '');
    if (!t) return '';
    var refs = (window.REF || []).filter(function (e) { return e.k.indexOf(t) >= 0; }).slice(0, 6);
    var refHtml = refs.map(function (e) {
      return '<div class="ficha"><h2><code>' + esc(e.t) + '</code> <small>' + esc(e.l) + '</small></h2>' +
        (e.r ? '<p>' + esc(e.r) + '</p>' : '') + '<p><a href="' + e.u + '">Ler a documenta\u00e7\u00e3o completa</a></p></div>';
    }).join('');
    var re = new RegExp('(^|[^\\w-])' + escRe(t) + '(?![\\w-])');
    var formas = {}, frases = [], vistas = {}, porCurso = {};
    res.forEach(function (r) {
      porCurso[r.i.c] = (porCurso[r.i.c] || 0) + 1;
      r.i.k.split('\u0001').forEach(function (b) {
        b.split('\n').forEach(function (l) {
          var lt = l.trim().replace(/\s+/g, ' ');
          if (lt.length < 3 || lt.length > 110 || !re.test(n(lt))) return;
          formas[lt] = (formas[lt] || 0) + 1;
        });
      });
      r.i.x.split(/(?<=[.!?])\s+/).forEach(function (f) {
        if (f.length > 30 && f.length < 260 && re.test(n(f)) && !vistas[f]) {
          vistas[f] = 1;
          frases.push({ f: f, p: (r.i.nt.indexOf(t) >= 0 ? 0 : 1000) + f.length });
        }
      });
    });
    frases.sort(function (a, b) { return a.p - b.p; });
    var lista = Object.keys(formas).sort(function (a, b) { return formas[b] - formas[a] || a.length - b.length; }).slice(0, 8);
    if (!lista.length && !frases.length) return refHtml;
    var h = '<div class="ficha"><h2><code>' + esc(bruto) + '</code></h2>';
    if (frases.length) {
      h += '<h3>Como é explicado nos cursos</h3>';
      frases.slice(0, 2).forEach(function (x) { h += '<p>' + destacar(x.f, [bruto.replace(/^<\/?|\/?>$/g, '')]) + '</p>'; });
    }
    if (lista.length) {
      h += '<h3>Formas de usar nos cursos</h3>';
      lista.forEach(function (l) {
        h += '<pre><code>' + destacar(l, [bruto.replace(/^<\/?|\/?>$/g, '')]) + '</code></pre><span class="vezes">' +
          formas[l] + (formas[l] === 1 ? ' vez' : ' vezes') + '</span>';
      });
    }
    var cursoTop = Object.keys(porCurso).sort(function (a, b) { return porCurso[b] - porCurso[a]; })[0] || '';
    var py = /python/i.test(cursoTop);
    var url = py ? 'https://docs.python.org/pt-br/3/search.html?q=' + encodeURIComponent(t)
                 : 'https://developer.mozilla.org/pt-BR/search?q=' + encodeURIComponent(t);
    h += '<p><a href="' + url + '" target="_blank" rel="noopener">Ver na documentação oficial ' + (py ? '(Python)' : '(MDN)') + '</a></p></div>';
    return refHtml + h;
  }
  function buscar() {
    var brutos = q.value.trim().split(/\s+/).filter(Boolean);
    var termos = brutos.map(n);
    if (!termos.length) { out.innerHTML = '<p class="mut">Digite algo para pesquisar nos cursos.</p>'; return; }
    var res = [];
    I.forEach(function (i) {
      if (sel.value && i.c !== sel.value) return;
      var tudo = i.nt + ' ' + i.nx + ' ' + i.nk;
      if (!termos.every(function (t) { return tudo.indexOf(t) >= 0; })) return;
      var sc = 0;
      termos.forEach(function (t) {
        if (i.nt.indexOf(t) >= 0) sc += 10;
        sc += Math.min(10, cont(i.nk, t) * 2) + Math.min(10, cont(i.nx, t));
      });
      res.push({ i: i, s: sc });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    var html = (brutos.length === 1 ? fichaDoc(brutos[0], termos[0], res) : '') + '<p class="mut">' + res.length + ' resultado(s)' + (res.length > 60 ? ' (mostrando os 60 melhores)' : '') + '</p>';
    res.slice(0, 60).forEach(function (r) {
      var i = r.i, cod = trechosCodigo(i, termos), corpo = '';
      cod.forEach(function (c) { corpo += '<pre><code>' + destacar(c, brutos) + '</code></pre>'; });
      if (!cod.length) {
        var pos = i.nx.indexOf(termos[0]);
        if (pos >= 0) corpo = '<p class="mut">&hellip;' + destacar(i.x.substr(Math.max(0, pos - 60), 180), brutos) + '&hellip;</p>';
      }
      html += '<div class="res"><a href="' + i.u + '">' + esc(i.t) + '</a> <small>' + esc(i.c) + ' &rsaquo; ' + esc(i.b) + '</small>' + corpo + '</div>';
    });
    out.innerHTML = html;
  }
  var tempo;
  q.oninput = function () { clearTimeout(tempo); tempo = setTimeout(buscar, 200); };
  sel.onchange = buscar;
  q.value = new URLSearchParams(location.search).get('q') || '';
  buscar();
})();
