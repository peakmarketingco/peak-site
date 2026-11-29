(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var d = document, body = d.body;

  /* ---------- star field (static, drawn once) ---------- */
  var cv = d.getElementById('stars');
  if (cv){
    var ctx = cv.getContext('2d'), lastW = 0;
    function paint(){
      var W = innerWidth, H = Math.max(innerHeight, screen.height || 0, 700), DPR = Math.min(devicePixelRatio||1, 2);
      if (W === lastW) return; lastW = W;
      cv.width = W*DPR; cv.height = H*DPR; cv.style.width = '100%'; cv.style.height = '100%';
      ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
      var n = W < 700 ? 45 : 90, seed = 7;
      function rnd(){ seed = (seed*16807) % 2147483647; return seed/2147483647; }
      for (var i=0;i<n;i++){
        var x=rnd()*W, y=rnd()*H, r=0.4+rnd()*1.0, a=0.10+rnd()*0.30, o=rnd()<0.05;
        ctx.beginPath(); ctx.arc(x,y,r,0,6.2832);
        ctx.fillStyle = o ? 'rgba(248,48,0,'+a+')' : 'rgba(255,255,255,'+a+')'; ctx.fill();
      }
    }
    paint();
    addEventListener('resize', paint, {passive:true});
  }

  /* ---------- nav, progress, menu ---------- */
  var nav = d.querySelector('.nav'), prog = d.querySelector('.progress');
  function onScroll(){
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (prog){
      var h = d.documentElement.scrollHeight - innerHeight;
      prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(y/h,1) : 0) + ')';
    }
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  var burger = d.querySelector('.burger');
  if (burger){
    burger.addEventListener('click', function(){
      var open = body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.style.overflow = open ? 'hidden' : '';
    });
    d.querySelectorAll('.menu a').forEach(function(a){
      a.addEventListener('click', function(){ body.classList.remove('menu-open'); body.style.overflow=''; });
    });
  }

  /* ---------- reveal ---------- */
  var items = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.08});
    items.forEach(function(el){ io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }
  setTimeout(function(){
    items.forEach(function(el){
      if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight*1.3) el.classList.add('in');
    });
  }, 1000);

  /* ---------- counters ---------- */
  var counters = d.querySelectorAll('[data-count]');
  function run(el){
    var to = parseFloat(el.getAttribute('data-count'));
    var dec = (el.getAttribute('data-dec')||'0')|0;
    var suf = el.getAttribute('data-suf')||'';
    var pre = el.getAttribute('data-pre')||'';
    var dur = 1100, t0 = null;
    if (reduce){ el.textContent = pre + to.toFixed(dec) + suf; return; }
    function step(t){
      if (!t0) t0 = t;
      var p = Math.min((t-t0)/dur, 1);
      var e = 1 - Math.pow(1-p, 3);
      el.textContent = pre + (to*e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (false){
    if ('IntersectionObserver' in window){
      var io2 = new IntersectionObserver(function(es){
        es.forEach(function(e){ if (e.isIntersecting){ run(e.target); io2.unobserve(e.target); } });
      }, {threshold:0.5});
      counters.forEach(function(el){ io2.observe(el); });
    } else counters.forEach(run);
  }

  /* ---------- card glow ---------- */
  d.querySelectorAll('.card,.scard').forEach(function(c){
    c.addEventListener('pointermove', function(e){
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX-r.left)+'px');
      c.style.setProperty('--my', (e.clientY-r.top)+'px');
    }, {passive:true});
  });

  /* ---------- work filters ---------- */
  var chips = d.querySelectorAll('.chip[data-filter]');
  if (chips.length){
    chips.forEach(function(ch){
      ch.addEventListener('click', function(){
        chips.forEach(function(c){ c.setAttribute('aria-pressed', c===ch ? 'true':'false'); });
        var f = ch.getAttribute('data-filter');
        d.querySelectorAll('.work-grid .card, .work-grid .crow').forEach(function(card){
          var ok = (f === 'all' || card.getAttribute('data-cat') === f);
          card.style.display = ok ? '' : 'none';
          if (ok){ card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
        });
      });
    });
  }


  /* ---------- year ---------- */
  d.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
})();
