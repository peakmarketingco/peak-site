(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var d = document, body = d.body;

  /* ---------- star field ---------- */
  var cv = d.getElementById('stars');
  if (cv && !reduce){
    var ctx = cv.getContext('2d', {alpha:true}), W=0, H=0, DPR=1, stars=[], raf=0, last=0, px=0, py=0, tx=0, ty=0, scrollY=0;
    function size(){
      DPR = Math.min(devicePixelRatio||1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W*DPR; cv.height = H*DPR;
      cv.style.width = W+'px'; cv.style.height = H+'px';
      ctx.setTransform(DPR,0,0,DPR,0,0);
      build();
    }
    function build(){
      var n = W < 700 ? 46 : (W < 1200 ? 90 : 130);
      stars = [];
      for (var i=0;i<n;i++){
        var depth = Math.random();
        stars.push({
          x: Math.random()*W,
          y: Math.random()*H,
          r: 0.4 + depth*1.5,
          a: 0.12 + Math.random()*0.55,
          tw: 0.4 + Math.random()*1.6,
          ph: Math.random()*Math.PI*2,
          z: 0.15 + depth*1.25,
          o: Math.random() < 0.055
        });
      }
    }
    function draw(t){
      if (t - last < 33) { raf = requestAnimationFrame(draw); return; }
      last = t;
      ctx.clearRect(0,0,W,H);
      px += (tx-px)*0.06; py += (ty-py)*0.06;
      for (var i=0;i<stars.length;i++){
        var s = stars[i];
        var tw = 0.75 + Math.sin(t*0.0009*s.tw + s.ph)*0.25;
        var ox = px*s.z*14, oy = (py*s.z*10) + (scrollY*0.04*s.z);
        var x = s.x + ox, y = s.y + oy;
        y = ((y % H) + H) % H;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, 6.2832);
        ctx.fillStyle = s.o ? 'rgba(248,48,0,'+(s.a*tw)+')' : 'rgba(255,255,255,'+(s.a*tw)+')';
        ctx.fill();
        if (s.r > 1.25){
          ctx.beginPath();
          ctx.arc(x, y, s.r*3.6, 0, 6.2832);
          ctx.fillStyle = s.o ? 'rgba(248,48,0,'+(s.a*tw*0.10)+')' : 'rgba(200,220,255,'+(s.a*tw*0.07)+')';
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    }
    addEventListener('resize', size, {passive:true});
    addEventListener('pointermove', function(e){
      tx = (e.clientX/innerWidth - 0.5)*2; ty = (e.clientY/innerHeight - 0.5)*2;
    }, {passive:true});
    addEventListener('scroll', function(){ scrollY = window.pageYOffset; }, {passive:true});
    d.addEventListener('visibilitychange', function(){
      if (d.hidden){ cancelAnimationFrame(raf); raf=0; }
      else if (!raf){ raf = requestAnimationFrame(draw); }
    });
    size(); raf = requestAnimationFrame(draw);
  }

  /* ---------- ambient glow follows pointer ---------- */
  var amb = d.querySelector('.ambient');
  if (amb && !reduce && matchMedia('(pointer:fine)').matches){
    var gx=50, gy=40, cx=50, cy=40, moving=false;
    addEventListener('pointermove', function(e){
      gx = e.clientX/innerWidth*100; gy = e.clientY/innerHeight*100;
      if(!moving){ moving=true; tick(); }
    }, {passive:true});
    function tick(){
      cx += (gx-cx)*0.08; cy += (gy-cy)*0.08;
      amb.style.setProperty('--gx', cx.toFixed(2)+'%');
      amb.style.setProperty('--gy', cy.toFixed(2)+'%');
      if (Math.abs(gx-cx)>0.2 || Math.abs(gy-cy)>0.2) requestAnimationFrame(tick);
      else moving=false;
    }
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
  if (counters.length){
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
        d.querySelectorAll('.work-grid .card').forEach(function(card){
          var ok = (f === 'all' || card.getAttribute('data-cat') === f);
          card.style.display = ok ? '' : 'none';
          if (ok){ card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
        });
      });
    });
  }


  var sw = d.querySelector('.swap');
  if (sw && !reduce){
    var words = sw.getAttribute('data-words').split('|'), wi = 0;
    setInterval(function(){
      sw.classList.add('out');
      setTimeout(function(){ wi=(wi+1)%words.length; sw.textContent=words[wi]; sw.classList.remove('out'); }, 340);
    }, 2300);
  }
  var orbEl = d.querySelector('.orb');
  if (orbEl && !reduce && matchMedia('(pointer:fine)').matches){
    addEventListener('pointermove', function(e){
      var x=(e.clientX/innerWidth-.5), y=(e.clientY/innerHeight-.5);
      orbEl.style.transform='translate('+(x*-18).toFixed(1)+'px,'+(y*-14).toFixed(1)+'px)';
    }, {passive:true});
  }
  if (!reduce && matchMedia('(pointer:fine)').matches){
    d.querySelectorAll('.btn-p').forEach(function(b){
      b.addEventListener('pointermove', function(e){
        var r=b.getBoundingClientRect();
        b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.12).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.2-2).toFixed(1)+'px)';
      });
      b.addEventListener('pointerleave', function(){ b.style.transform=''; });
    });
  }
  /* ---------- year ---------- */
  d.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
})();
