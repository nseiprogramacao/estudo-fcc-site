(function () {
  var box = document.getElementById('quiz');
  if (!box || !window.QUIZ) return;
  var Q = window.QUIZ, KEY = 'fcc_quiz:' + box.dataset.id, resp = {};
  try { resp = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { resp = {}; }
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(resp)); } catch (e) {} }
  var qs = box.querySelectorAll('fieldset.q');
  function limpar() {
    box.querySelectorAll('.op').forEach(function (o) { o.classList.remove('certa', 'errada'); });
    var r = document.getElementById('qres'); r.textContent = ''; r.className = '';
  }
  qs.forEach(function (q, i) {
    var ins = q.querySelectorAll('input');
    if (resp[i] != null && ins[resp[i]]) ins[resp[i]].checked = true;
    ins.forEach(function (inp) {
      inp.onchange = function () { resp[i] = +inp.value; salvar(); limpar(); };
    });
  });
  document.getElementById('qFim').onclick = function () {
    limpar();
    var certas = 0, comGab = 0, semResp = 0;
    qs.forEach(function (q, i) {
      var g = Q.g[i], ops = q.querySelectorAll('.op');
      if (resp[i] == null) semResp++;
      if (g == null) return;
      comGab++;
      ops[g].classList.add('certa');
      if (resp[i] === g) certas++;
      else if (resp[i] != null) ops[resp[i]].classList.add('errada');
    });
    var r = document.getElementById('qres'), msg = '';
    if (!comGab) {
      msg = 'Este quiz ainda não tem gabarito no site. Marque como concluído por conta própria.';
    } else {
      msg = 'Você acertou ' + certas + ' de ' + comGab + (Q.lic ? '.' : ' (mínimo para passar: ' + Q.min + ').');
      if (semResp) msg += ' ' + semResp + ' sem resposta.';
      if (comGab < qs.length) msg += ' ' + (qs.length - comGab) + ' pergunta(s) sem gabarito não entram na nota.';
      var passou = certas >= Q.min;
      r.className = passou ? 'aprov' : 'reprov';
      if (passou && comGab === qs.length) {
        msg += Q.lic ? ' Tudo certo!' : ' Aprovado!';
        var bf = document.getElementById('bFeito');
        if (bf && !bf.classList.contains('ok')) bf.click();
      } else if (passou) {
        msg += ' Passou nas que têm gabarito; marque como concluído se estiver tudo certo.';
      } else {
        msg += Q.lic ? ' Há respostas erradas. Releia o texto e tente de novo.' : ' Reprovado. Revise e tente de novo.';
      }
    }
    r.textContent = msg;
    r.scrollIntoView({ block: 'center' });
  };
  document.getElementById('qRef').onclick = function () {
    resp = {}; salvar(); limpar();
    box.querySelectorAll('input').forEach(function (i) { i.checked = false; });
    window.scrollTo(0, 0);
  };
})();
