(function () {
  var KEY = 'fcc_progresso';
  var armazenamentoOk = true;
  try { localStorage.setItem('fcc_teste', '1'); localStorage.removeItem('fcc_teste'); }
  catch (e) { armazenamentoOk = false; }

  function ler() {
    try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); }
    catch (e) { return new Set(); }
  }
  var feitos = ler();
  function salvar() {
    try { localStorage.setItem(KEY, JSON.stringify(Array.from(feitos))); }
    catch (e) { aviso(); }
  }
  function aviso() {
    if (document.getElementById('aviso')) return;
    var d = document.createElement('div');
    d.id = 'aviso';
    d.textContent = 'O navegador não está deixando guardar o progresso. Tente abrir pelo Edge ou Chrome, ' +
      'ou use "Exportar progresso" na página inicial para não perder nada.';
    document.body.insertBefore(d, document.body.firstChild);
  }
  if (!armazenamentoOk) aviso();

  function texto(f, t) { return f + ' de ' + t + ' passos concluídos'; }
  function pct(f, t) { return (t ? Math.round(100 * f / t) : 0) + '%'; }

  function atualizar() {
    document.querySelectorAll('a[data-id]').forEach(function (a) {
      a.classList.toggle('feito', feitos.has(a.dataset.id));
    });

    // página inicial: cartões dos cursos
    if (window.FCC) {
      document.querySelectorAll('[data-curso]').forEach(function (c) {
        var d = window.FCC.find(function (x) { return x.id === c.dataset.curso; });
        if (!d) return;
        var f = d.ids.filter(function (i) { return feitos.has(i); }).length;
        c.querySelector('.prog').textContent = texto(f, d.ids.length);
        c.querySelector('.barra i').style.width = pct(f, d.ids.length);
      });
    }

    // página do curso: total e blocos
    var topo = document.getElementById('topo');
    if (topo) {
      var todos = document.querySelectorAll('a[data-id]'), f = 0;
      todos.forEach(function (a) { if (feitos.has(a.dataset.id)) f++; });
      topo.querySelector('.prog').textContent = texto(f, todos.length);
      topo.querySelector('.barra i').style.width = pct(f, todos.length);
      document.querySelectorAll('details').forEach(function (d) {
        var ls = d.querySelectorAll('a[data-id]'), n = 0;
        ls.forEach(function (a) { if (feitos.has(a.dataset.id)) n++; });
        d.querySelector('summary small').textContent = texto(n, ls.length);
      });
    }

    // página do passo: botão de concluído
    var bf = document.getElementById('bFeito');
    if (bf) {
      var ok = feitos.has(bf.dataset.id);
      bf.textContent = ok ? '\u2713 Conclu\u00eddo (desfazer)' : 'Marcar como conclu\u00eddo';
      bf.classList.toggle('ok', ok);
      bf.classList.toggle('sec', !ok);
    }
  }

  function iniciar() {
    atualizar();

    // botão "Continuar / Começar" na página do curso
    var bc = document.getElementById('bCont');
    if (bc) {
      var prox = document.querySelector('a[data-id]:not(.feito)');
      if (prox) {
        bc.href = prox.getAttribute('href');
        bc.textContent = feitos.size && document.querySelector('a[data-id].feito') ? 'Continuar' : 'Come\u00e7ar';
        document.querySelectorAll('details').forEach(function (d) { d.open = false; });
        var d = prox.closest('details');
        if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); }
      } else {
        bc.outerHTML = '<span>\ud83c\udf89 Curso conclu\u00eddo!</span>';
      }
    }

    // botões da página do passo
    var bf = document.getElementById('bFeito');
    if (bf) bf.onclick = function () {
      var id = bf.dataset.id;
      if (feitos.has(id)) feitos.delete(id); else feitos.add(id);
      salvar(); atualizar();
    };
    var bp = document.getElementById('bProx');
    if (bp) bp.onclick = function () {
      feitos.add(bp.dataset.id); salvar();
      location.href = bp.dataset.next;
    };

    // exportar / importar (página inicial)
    var be = document.getElementById('bExp');
    if (be) be.onclick = function () {
      var blob = new Blob([JSON.stringify({ concluidos: Array.from(feitos).sort() }, null, 1)],
        { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'progresso.json';
      a.click();
      URL.revokeObjectURL(a.href);
    };
    var fi = document.getElementById('fImp');
    if (fi) fi.onchange = function () {
      var arq = fi.files[0];
      if (!arq) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          var lista = Array.isArray(d) ? d : (d.concluidos || []);
          lista.forEach(function (i) { if (typeof i === 'string') feitos.add(i); });
          salvar(); atualizar();
          alert('Progresso importado: ' + lista.length + ' passos.');
        } catch (e) { alert('Esse arquivo não parece ser um progresso válido.'); }
      };
      r.readAsText(arq);
      fi.value = '';
    };
  }
  iniciar();
})();
