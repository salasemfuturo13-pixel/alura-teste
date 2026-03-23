// Script Alurk - Automação de Tarefas Educacionais
// Autor: Mainer ® Data Mainer
// Decodificado e reformatado

(function() {
  function waitForBody() {
    'use strict';
    if (!document.body) {
      setTimeout(waitForBody, 100);
      return;
    }
    if (document.getElementById('alurk-panel')) return;
    init();
    setInterval(function() {
      if (!document.getElementById('alurk-panel') && document.body) init();
    }, 2000);

    function init() {
      if (document.getElementById('alurk-panel')) return;
      
      var running = 0, done = 0, errors = 0, darkActive = false;

      // Carregar preferências
      try { darkActive = sessionStorage.getItem('alurk_dark') === '1'; } catch (e) {}
      var autoRunning = false;
      try { autoRunning = sessionStorage.getItem('alurk_auto') === '1'; } catch (e) {}

      function toggleDark() {
        darkActive = !darkActive;
        try { sessionStorage.setItem('alurk_dark', darkActive ? '1' : '0'); } catch (e) {}
        aplicarDark();
        var b = document.getElementById('alurk-dark-btn');
        if (b) b.textContent = darkActive ? 'Desativar Modo Escuro' : 'Ativar Modo Escuro';
      }

      function aplicarDark() {
        var ex = document.getElementById('alurk-dark');
        if (darkActive) {
          if (ex) return;
          var s = document.createElement('style');
          s.id = 'alurk-dark';
          s.textContent = 'html,body,div,section,main,article,aside,header,footer,nav{background:#0a0a0f!important}p,span,h1,h2,h3,h4,li,td,th,label{color:#d0c8ff!important}a{color:#a78bfa!important}';
          document.head.appendChild(s);
        } else {
          if (ex) ex.remove();
        }
      }

      if (!document.getElementById('alurk-style')) {
        var st = document.createElement('style');
        st.id = 'alurk-style';
        st.textContent = '#alurk-panel{position:fixed;top:40px;right:40px;z-index:2147483647;width:200px;padding:18px;border-radius:18px;background:#0d0d0d;box-shadow:0 0 25px #a855f7;text-align:center;color:#d8b4fe;cursor:grab;font-family:Arial,sans-serif}' +
          '#alurk-panel.grabbing{cursor:grabbing}' +
          '#alurk-title{font-size:18px;font-weight:bold;margin-bottom:12px;background:linear-gradient(90deg,#a855f7,#e9d5ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent}' +
          '.al-btn{width:100%;padding:8px;margin:6px 0;border:none;border-radius:10px;background:#7e22ce;color:#f3e8ff;font-weight:bold;cursor:pointer;font-size:13px;font-family:Arial,sans-serif;transition:.2s;display:block}' +
          '.al-btn:hover{box-shadow:0 0 12px #c084fc;transform:scale(1.05)}' +
          '.al-btn.running{background:#be123c!important}' +
          '.al-btn:disabled{opacity:.4;cursor:not-allowed;transform:none!important}' +
          '#alurk-credit{margin-top:12px;font-size:10px;opacity:.6}' +
          '#alurk-log{background:rgba(0,0,0,.6);border-radius:8px;padding:6px;font-family:monospace;font-size:9px;text-align:left;max-height:90px;overflow-y:auto;margin-top:8px;line-height:1.8;display:none}';
        document.head.appendChild(st);
      }

      var panel = document.createElement('div');
      panel.id = 'alurk-panel';
      panel.innerHTML = '<div id="alurk-title">Alurk</div>' +
        '<button class="al-btn" id="alurk-auto-btn">Fazer Automático</button>' +
        '<button class="al-btn" id="alurk-step-btn">Fazer Normal</button>' +
        '<button class="al-btn" id="alurk-dark-btn">' + (darkActive ? 'Desativar Modo Escuro' : 'Ativar Modo Escuro') + '</button>' +
        '<div id="alurk-log"></div>' +
        '<div id="alurk-credit">Made by Mainer ® Data Mainer</div>';
      document.body.appendChild(panel);

      aplicarDark();

      var logEl = document.getElementById('alurk-log');
      var autoBtn = document.getElementById('alurk-auto-btn');
      var stepBtn = document.getElementById('alurk-step-btn');

      var ox = 0, oy = 0, drag = false;
      
      // Funções de drag
      panel.addEventListener('mousedown', function(e) {
        if (e.target.tagName === 'BUTTON') return;
        drag = true;
        ox = e.clientX - panel.offsetLeft;
        oy = e.clientY - panel.offsetTop;
        panel.classList.add('grabbing');
      });
      
      document.addEventListener('mouseup', function() {
        drag = false;
        panel.classList.remove('grabbing');
      });
      
      document.addEventListener('mousemove', function(e) {
        if (!drag) return;
        panel.style.right = 'auto';
        panel.style.left = (e.clientX - ox) + 'px';
        panel.style.top = (e.clientY - oy) + 'px';
      });

      // Touch support
      panel.addEventListener('touchstart', function(e) {
        if (e.target.tagName === 'BUTTON') return;
        var t = e.touches[0];
        ox = t.clientX - panel.offsetLeft;
        oy = t.clientY - panel.offsetTop;
        drag = true;
      }, {passive: true});
      
      panel.addEventListener('touchmove', function(e) {
        if (!drag) return;
        e.preventDefault();
        var t = e.touches[0];
        panel.style.right = 'auto';
        panel.style.left = (t.clientX - ox) + 'px';
        panel.style.top = (t.clientY - oy) + 'px';
      }, {passive: false});
      
      panel.addEventListener('touchend', function() {
        drag = false;
      }, {passive: true});

      function sl(ms) {
        return new Promise(function(r) { setTimeout(r, ms); });
      }

      function lg(msg, type) {
        logEl.style.display = 'block';
        var d = document.createElement('div');
        d.style.color = {ok: '#86efac', er: '#f87171', wn: '#fcd34d', in: '#a78bfa'}[type] || '#a78bfa';
        d.textContent = msg;
        logEl.appendChild(d);
        logEl.scrollTop = logEl.scrollHeight;
      }

      // Palavras para detecção
      var CERTO = ['muito bem', 'correto', 'parabens', 'exato', 'isso mesmo', 'acertou', 'perfeito', 'excelente'];
      var ERRADO = ['vamos pensar', 'que tal tentar', 'quase', 'tente novamente', 'nao foi', 'incorreto', 'errado'];
      
      function ehCerto(s) {
        var m = (s || '').toLowerCase();
        return CERTO.some(function(p) { return m.includes(p); });
      }
      
      function ehErrado(s) {
        var m = (s || '').toLowerCase();
        return ERRADO.some(function(p) { return m.includes(p); });
      }

      function b64decode(s) {
        try { return decodeURIComponent(escape(atob(s))); }
        catch (e) {
          try { return atob(s); }
          catch (x) { return null; }
        }
      }
      
      function ehBase64(s) {
        return s && s.length > 0 && s.length % 4 === 0 && /^[A-Za-z0-9+/]+=*$/.test(s.trim());
      }
      
      function decodeCamadas(b64) {
        var cur = b64;
        for (var i = 0; i < 5; i++) {
          var d = b64decode(cur);
          if (!d) break;
          if (!ehBase64(d.trim())) return d;
          cur = d.trim();
        }
        return cur;
      }
      
      function decodeSort(b64) {
        var raw = decodeCamadas(b64);
        if (!raw) return null;
        raw = raw.trim();
        if (/^[\d,\s]+$/.test(raw)) 
          return {tipo: 'num', lista: raw.split(',').map(function(s) { return s.trim(); }).filter(Boolean)};
        if (raw.indexOf('.,') !== -1) {
          var p = raw.split(/\.,/);
          return {tipo: 'frase', lista: p.map(function(s, i) { 
            var t = s.trim(); 
            return i < p.length - 1 ? t + '.' : t; 
          }).filter(Boolean)};
        }
        return {tipo: 'txt', lista: raw.split(',').map(function(s) { return s.trim(); }).filter(Boolean)};
      }

      function achaBoataoNav() {
        var next = document.querySelector('a[class*="control__button"][class*="next"]');
        if (next && next.offsetParent && next.href && !next.href.endsWith('#')) return next;
        var prox = Array.from(document.querySelectorAll('a[class*="task-actions-button"],button[class*="task-actions-button"]')).find(function(el) {
          if (!el.offsetParent) return false;
          var t = (el.textContent || '').trim().toLowerCase();
          return t.includes('pró­xima') || t.includes('proxima') || t.includes('next');
        });
        if (prox) return prox;
        var fin = document.querySelector('a[class*="modal__button--action"]');
        if (fin && fin.offsetParent) return fin;
        var mAtual = location.pathname.match(/\/task\/(\d+)\//);
        if (mAtual) {
          var id = parseInt(mAtual[1]);
          var arr = Array.from(document.querySelectorAll('a[href*="/task/"]')).filter(function(a) {
            var mm = a.href.match(/\/task\/(\d+)\//);
            return mm && parseInt(mm[1]) > id;
          }).sort(function(a, b) {
            return parseInt(a.href.match(/\/task\/(\d+)\//)[1]) - parseInt(b.href.match(/\/task\/(\d+)\//)[1]);
          });
          if (arr.length) return arr[0];
        }
        return null;
      }

      function achaBoataoSubmeter() {
        return Array.from(document.querySelectorAll('a,button')).find(function(b) {
          if (!b.offsetParent || b.closest('[class*="chatbot"]')) return false;
          if (b.tagName === 'BUTTON' && b.disabled) return false;
          var t = (b.textContent || '').trim().toLowerCase();
          return t === 'submeter resposta' || t === 'responder' || t === 'confirmar' || t.includes('submeter');
        }) || null;
      }

      async function avancar() {
        for (var t = 0; t < 5; t++) {
          var el = achaBoataoNav();
          if (el) {
            lg('navegando...', 'in');
            if (el.href && el.href.length > 10 && !el.href.endsWith('#')) 
              location.href = el.href;
            else 
              el.click();
            return true;
          }
          await sl(60);
        }
        return false;
      }

      function gerarUrl() {
        var slug = (location.pathname.match(/\/(course|curso)\/([^/]+)/) || [, 'projeto'])[1].slice(0, 50);
        var body = (document.body.innerText || '').toLowerCase();
        var tipo = 'projeto';
        if (body.includes('portf')) tipo = 'portfolio';
        else if (body.includes('landing')) tipo = 'landing-page';
        else if (body.includes('canva')) tipo = 'canva-projeto';
        else if (body.includes('blog')) tipo = 'blog';
        else if (body.includes('api')) tipo = 'api';
        return 'https://github.com/aluno/' + slug + '-' + tipo;
      }

      async function fazerVideo() {
        var vids = Array.from(document.querySelectorAll('video')).filter(function(v) { return v.offsetParent; });
        if (!vids.length) return;
        for (var v of vids) {
          try {
            if (v.readyState < 1) 
              await new Promise(function(r) {
                v.addEventListener('loadedmetadata', r, {once: true});
                setTimeout(r, 1500);
              });
            v.muted = true;
            v.volume = 0;
            if (isFinite(v.duration) && v.duration > 0) v.currentTime = v.duration - 0.5;
            ['timeupdate', 'ended'].forEach(function(e) {
              try { v.dispatchEvent(new Event(e, {bubbles: true})); } catch (x) {}
            });
            try { await v.play(); } catch (x) {}
            await sl(100);
            v.pause();
            done++;
            lg('video ok', 'ok');
          } catch (e) {
            errors++;
            lg('video err', 'er');
          }
        }
      }

      async function fazerSortblocks() {
        var el = document.querySelector('[data-correct-order]');
        if (!el) return false;
        var decoded = decodeSort(el.getAttribute('data-correct-order'));
        if (!decoded || !decoded.lista.length) return false;
        lg('sort [' + decoded.tipo + '] x' + decoded.lista.length, 'ok');

        var todosfCards = Array.from(document.querySelectorAll('button.block')).filter(function(b) { return b.offsetParent; });
        if (!todosfCards.length) {
          todosfCards = Array.from(document.querySelectorAll('[class*="block"],[class*="card"],[class*="item"]')).filter(function(b) {
            return b.offsetParent && (b.tagName === 'BUTTON' || b.tagName === 'LI' || b.tagName === 'DIV');
          });
        }

        lg('cards encontrados: ' + todosfCards.length, 'in');
        var jaClicados = [];

        for (var i = 0; i < decoded.lista.length; i++) {
          var alvo = decoded.lista[i];
          var pool = todosfCards.filter(function(b) { return jaClicados.indexOf(b) === -1; });
          var card = null;
          card = pool.find(function(b) { return (b.getAttribute('data-text') || '').trim() === alvo; });
          if (!card) card = pool.find(function(b) { return (b.getAttribute('data-id') || '').trim() === alvo; });
          if (!card) card = pool.find(function(b) { return (b.getAttribute('data-value') || '').trim() === alvo; });
          if (!card) card = pool.find(function(b) { return (b.textContent || '').trim() === alvo; });
          if (!card) {
            var al = alvo.toLowerCase();
            card = pool.find(function(b) {
              var dt = (b.getAttribute('data-text') || '').trim().toLowerCase();
              var di = (b.getAttribute('data-id') || '').trim().toLowerCase();
              var tv = (b.textContent || '').trim().toLowerCase();
              return dt === al || di === al || tv === al || dt.startsWith(al) || al.startsWith(dt) || tv.startsWith(al) || al.startsWith(tv);
            });
          }
          if (!card && decoded.tipo === 'num') {
            card = pool.find(function(b) {
              var tv = (b.textContent || '').trim();
              return tv === alvo || tv.includes(alvo);
            });
          }
          if (card) {
            jaClicados.push(card);
            card.click();
            lg('  [' + i + '] ' + alvo.slice(0, 24), 'in');
            await sl(600);
          } else {
            lg('  nao achou: "' + alvo.slice(0, 24) + '"', 'wn');
            if (i === 0) {
              pool.slice(0, 5).forEach(function(b, j) {
                lg('  card' + j + ': dt="' + (b.getAttribute('data-text') || '').slice(0, 15) + '" id="' + (b.getAttribute('data-id') || '') + '" txt="' + (b.textContent || '').trim().slice(0, 15) + '"', 'wn');
              });
            }
          }
        }
        await sl(700);
        var sub = Array.from(document.querySelectorAll('a,button')).find(function(b) {
          if (!b.offsetParent) return false;
          var t = (b.textContent || '').trim().toLowerCase();
          return t === 'submeter resposta' || t.includes('submeter');
        });
        if (sub) {
          sub.click();
          lg('sort ok', 'ok');
          await sl(500);
        }
        done++;
        return true;
      }

      async function fazerQuestao() {
        var section = document.querySelector('[data-task-type]');
        if (!section) return;
        var tipo = section.getAttribute('data-task-type') || '';
        if (tipo === 'sortblocks') {
          try {
            await fazerSortblocks();
          } catch (e) {
            errors++;
            lg('sort err: ' + e.message, 'er');
          }
          return;
        }
        if (tipo === 'singlechoice' || tipo === 'multiplechoice' || tipo.includes('choice')) {
          var opts = Array.from(document.querySelectorAll('li[data-feedback-message]')).filter(function(li) { return li.offsetParent; });
          if (!opts.length) return;
          var correta = opts.find(function(o) { return ehCerto(o.getAttribute('data-feedback-message') || ''); }) ||
            opts.find(function(o) {
              var f = o.getAttribute('data-feedback-message') || '';
              return !ehErrado(f) && f.length > 5;
            }) || opts[0];
          correta.click();
          await sl(80);
          var sub = achaBoataoSubmeter();
          if (sub) {
            sub.click();
            lg('choice ok', 'ok');
            await sl(100);
          }
          done++;
          return;
        }
        if (tipo === 'filltheblank' || tipo === 'text' || tipo === 'open') {
          var campos = Array.from(document.querySelectorAll('textarea,input[type=text],input[type=url],input:not([type])')).filter(function(e) {
            return e.offsetParent && !e.closest('[class*="chatbot"]');
          });
          if (!campos.length) return;
          for (var c of campos) {
            var ph = (c.placeholder || c.name || '').toLowerCase();
            var val = (ph.includes('github') || ph.includes('url') || ph.includes('http') || ph.includes('link')) ? gerarUrl() : 'Concluído';
            try {
              var proto = c.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
              Object.getOwnPropertyDescriptor(proto, 'value').set.call(c, val);
            } catch (x) {
              c.value = val;
            }
            ['input', 'change'].forEach(function(e) {
              try { c.dispatchEvent(new Event(e, {bubbles: true})); } catch (x) {}
            });
          }
          await sl(60);
          var sub = achaBoataoSubmeter();
          if (sub) {
            sub.click();
            lg('texto ok', 'ok');
            await sl(100);
          }
          done++;
          return;
        }
        var opts = Array.from(document.querySelectorAll('li[data-feedback-message]')).filter(function(li) { return li.offsetParent; });
        if (opts.length) {
          var correta = opts.find(function(o) { return ehCerto(o.getAttribute('data-feedback-message') || ''); }) || opts[0];
          correta.click();
          await sl(80);
          var sub = achaBoataoSubmeter();
          if (sub) {
            sub.click();
            lg('choice ok', 'ok');
            await sl(100);
          }
          done++;
        }
      }

      async function fazerProjeto() {
        var section = document.querySelector('[data-task-type]');
        var tipo = section ? section.getAttribute('data-task-type') : '';
        if (tipo === 'singlechoice' || tipo === 'sortblocks' || tipo === 'multiplechoice') return;
        var campo = null;
        var labels = Array.from(document.querySelectorAll('label')).filter(function(l) {
          var t = (l.textContent || '').toLowerCase();
          return (t.includes('link') || t.includes('projeto') || t.includes('url')) && l.offsetParent;
        });
        for (var lbl of labels) {
          var inp = lbl.querySelector('input,textarea');
          if (!inp) {
            var fi = lbl.getAttribute('for');
            if (fi) inp = document.getElementById(fi);
          }
          if (inp && inp.offsetParent) {
            campo = inp;
            break;
          }
        }
        if (!campo) 
          campo = Array.from(document.querySelectorAll('input[type=url],input[type=text],input:not([type])')).find(function(e) {
            return e.offsetParent && !e.closest('[class*="chatbot"]') && e.name !== 'termResponse';
          });
        if (!campo) return;
        var url = gerarUrl();
        if ((document.body.innerText || '').toLowerCase().includes('canva')) 
          url = 'https://www.canva.com/design/exemplo/view';
        try {
          var proto = campo.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(proto, 'value').set.call(campo, url);
        } catch (x) {
          campo.value = url;
        }
        ['input', 'change', 'keyup'].forEach(function(e) {
          try { campo.dispatchEvent(new Event(e, {bubbles: true})); } catch (x) {}
        });
        campo.focus();
        await sl(60);
        campo.blur();
        await sl(80);
        lg('projeto: ' + url, 'ok');
        var naoAut = null;
        for (var t = 0; t < 5; t++) {
          var radios = document.querySelectorAll('input[name="termResponse"]');
          for (var r = 0; r < radios.length; r++) {
            if (radios[r].value === 'false') {
              naoAut = radios[r];
              break;
            }
          }
          if (naoAut) break;
          await sl(60);
        }
        if (naoAut) {
          try {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked').set.call(naoAut, true);
          } catch (x) {
            naoAut.checked = true;
          }
          naoAut.click();
          ['change', 'input', 'click'].forEach(function(e) {
            try { naoAut.dispatchEvent(new Event(e, {bubbles: true})); } catch (x) {}
          });
          lg('nao autorizou ok', 'ok');
          await sl(100);
        }
        var enviar = document.querySelector('[class*="project-link-term-button"]');
        if (!enviar) 
          enviar = Array.from(document.querySelectorAll('a,button')).find(function(b) {
            if (!b.offsetParent || b.closest('[class*="chatbot"]') || b.disabled) return false;
            var t = (b.textContent || '').trim().toLowerCase();
            return t === 'enviar' || t === 'enviar link';
          });
        if (enviar && !enviar.disabled) {
          enviar.click();
          lg('enviou link', 'ok');
          await sl(100);
        }
        done++;
      }

      async function fazerLicao() {
        await sl(100);
        await fazerVideo();
        await fazerQuestao();
        await fazerProjeto();
      }

      function pararAuto() {
        running = 0;
        try { sessionStorage.removeItem('alurk_auto'); } catch (e) {}
        autoBtn.textContent = 'Fazer Automático';
        autoBtn.classList.remove('running');
        stepBtn.disabled = false;
      }

      async function rodarCiclo() {
        try {
          await fazerLicao();
          if (!running) return;
          var ok = await avancar();
          if (!ok) {
            pararAuto();
            lg('fim do curso!  ok:' + done, 'ok');
          }
        } catch (e) {
          lg('ERRO: ' + e.message, 'er');
          pararAuto();
        }
      }

      async function modoAutomatico() {
        if (running) {
          pararAuto();
          return;
        }
        running = 1;
        try { sessionStorage.setItem('alurk_auto', '1'); } catch (e) {}
        autoBtn.textContent = '⏹ Parar';
        autoBtn.classList.add('running');
        stepBtn.disabled = true;
        lg('iniciando...', 'ok');
        await rodarCiclo();
      }

      async function modoNormal() {
        if (running) return;
        running = 1;
        stepBtn.disabled = true;
        autoBtn.disabled = true;
        try {
          await fazerLicao();
          lg('licao ok', 'ok');
          await sl(150);
          await avancar();
        } catch (e) {
          lg('ERRO: ' + e.message, 'er');
        }
        running = 0;
        stepBtn.disabled = false;
        autoBtn.disabled = false;
      }

      autoBtn.onclick = modoAutomatico;
      stepBtn.onclick = modoNormal;
      document.getElementById('alurk-dark-btn').onclick = toggleDark;

      if (autoRunning) {
        running = 1;
        autoBtn.textContent = '⏹ Parar';
        autoBtn.classList.add('running');
        stepBtn.disabled = true;
        lg('retomando...', 'ok');
        setTimeout(rodarCiclo, 800);
      }
    }
  }

  waitForBody();
})();
