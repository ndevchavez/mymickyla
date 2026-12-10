/* ==========================================================================
   Pixel sunflowers
   Every flower is drawn cell by cell onto tiny canvases, one canvas per
   growth stage (soil, stem, each leaf, bud, petals, centre). The stages are
   stacked as <img> layers and brought to life with CSS keyframes, so the
   whole garden costs no image downloads and no animation library.
   ========================================================================== */
(function (global) {
  'use strict';

  var PAL = {
    petal: '#E2B13C', petalLt: '#F3D37E', petalDk: '#C4932F', petalBack: '#A97B2B',
    core: '#6B4A2B', coreDk: '#45301C', coreLt: '#8E6539',
    stem: '#6F7A45', stemDk: '#535C33', stemLt: '#8C9859',
    leaf: '#7E8B4D', leafDk: '#5B6738', leafLt: '#A0AC66',
    bud: '#6F7A45', budLt: '#8E9A55', budDk: '#535C33',
    soil: '#8E7656', soilDk: '#6E5A40', seed: '#4A3A28'
  };

  // Right-facing leaf; the bottom-left "cc" touches the stem.
  var LEAF = ['......bbb.', '...bbbaaab', '.bbbaaabb.', 'bccbbbbb..', 'cc........'];
  var LEAF_COL = { a: PAL.leafLt, b: PAL.leaf, c: PAL.leafDk };
  var cache = {};

  function surface(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    return {
      url: function () { return c.toDataURL('image/png'); },
      px: function (x, y, col) {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        g.fillStyle = col; g.fillRect(x, y, 1, 1);
      }
    };
  }

  function rng(seed) {
    var s = (seed % 2147483646) + 1;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function design(o) {
    var key = JSON.stringify(o);
    if (cache[key]) return cache[key];

    var R = o.R, n = o.petals, rot = o.rot, bend = o.bend;
    var W = Math.max(24, 2 * R + 4); if (W % 2) W++;
    var cx = W / 2, cy = R + 1.5;
    var yTop = Math.floor(cy);
    var H = yTop + o.stem + 3;
    var yBot = H - 2;
    var Rc = Math.max(3, R * 0.44);

    function off(y) {
      var t = (y - yTop) / (yBot - yTop);
      return Math.round(Math.sin(t * Math.PI) * bend);
    }

    /* soil mound + the seed it starts from */
    var soil = surface(W, H), x, y;
    for (x = cx - 4; x < cx + 4; x++) soil.px(x, H - 1, PAL.soilDk);
    for (x = cx - 3; x < cx + 3; x++) soil.px(x, H - 2, PAL.soil);
    soil.px(cx - 1, H - 3, PAL.seed); soil.px(cx, H - 3, PAL.seed);

    /* stem */
    var stem = surface(W, H);
    for (y = yTop; y <= yBot; y++) {
      var x0 = cx - 1 + off(y);
      stem.px(x0, y, (y % 7 === 3) ? PAL.stemLt : PAL.stem);
      stem.px(x0 + 1, y, PAL.stemDk);
    }

    /* leaves: each on its own layer so they can unfurl one by one */
    var span = yBot - yTop;
    var leaves = o.leaves.map(function (L) {
      var frac = L[0], right = L[1] === 'r';
      var ay = Math.round(yBot - frac * span);
      var sx = cx - 1 + off(ay);
      var ax = right ? sx + 2 : sx - 1;
      var leaf = surface(W, H);
      for (var r = 0; r < LEAF.length; r++) {
        for (var c = 0; c < LEAF[r].length; c++) {
          var ch = LEAF[r].charAt(c);
          if (ch !== '.') leaf.px(right ? ax + c : ax - c, ay - 4 + r, LEAF_COL[ch]);
        }
      }
      return {
        url: leaf.url(),
        ox: ((right ? ax : ax + 1) / W * 100).toFixed(2) + '%',
        oy: ((ay + 1) / H * 100).toFixed(2) + '%',
        // the stem is revealed bottom-up; unfurl as the stem passes the leaf
        t: (0.4 + 1.4 * (span / H) * frac + 0.08).toFixed(2) + 's'
      };
    });

    /* head: bud, petals (front + back ring) and seed centre */
    function geo(px, py) {
      var dx = px + 0.5 - cx, dy = py + 0.5 - cy;
      return { dx: dx, dy: dy, d: Math.sqrt(dx * dx + dy * dy), t: Math.atan2(dy, dx) + rot };
    }
    function front(g) {
      return g.d <= Rc + (R - Rc) * (0.36 + 0.64 * Math.pow(Math.abs(Math.cos(n / 2 * g.t)), 0.75));
    }
    function back(g) {
      return g.d <= Rc + (R - Rc) * 0.9 * (0.36 + 0.64 * Math.pow(Math.abs(Math.cos(n / 2 * (g.t + Math.PI / n))), 0.75));
    }
    function isPetal(px, py) { var g = geo(px, py); return g.d <= R + 0.5 && front(g); }

    var bud = surface(W, H), pet = surface(W, H), core = surface(W, H);
    for (y = 0; y <= yTop + R + 1; y++) {
      for (x = 0; x < W; x++) {
        var g = geo(x, y);
        if (g.d <= 3.4) {
          bud.px(x, y, (g.dx + g.dy < -1.5) ? PAL.budLt : (g.dx + g.dy > 2 ? PAL.budDk : PAL.bud));
        } else if (g.d <= 4.6 && Math.abs(Math.cos(2 * g.t)) > 0.9) {
          bud.px(x, y, PAL.petal);
        }

        if (g.d > Rc - 0.6 && g.d <= R + 0.5) {
          if (front(g)) {
            var edge = !isPetal(x + 1, y) || !isPetal(x - 1, y) || !isPetal(x, y + 1) || !isPetal(x, y - 1);
            var col = PAL.petal;
            if (g.d < Rc + 1.3) col = PAL.petalDk;
            else if (edge) col = PAL.petalDk;
            else if (g.dx + g.dy < -R * 0.35) col = PAL.petalLt;
            pet.px(x, y, col);
          } else if (back(g)) {
            pet.px(x, y, PAL.petalBack);
          }
        }

        if (g.d <= Rc + 0.25) {
          var cc;
          if (g.d > Rc - 0.85) cc = PAL.coreDk;
          else if ((x * 7 + y * 13) % 5 === 0) cc = PAL.coreDk;
          else if (g.dx + g.dy < -Rc * 0.5) cc = PAL.coreLt;
          else cc = ((x + y) & 1) ? PAL.core : '#7A5531';
          core.px(x, y, cc);
        }
      }
    }

    var D = {
      W: W, H: H,
      soil: soil.url(), stem: stem.url(), leaves: leaves,
      bud: bud.url(), petals: pet.url(), core: core.url(),
      hx: (cx / W * 100).toFixed(2) + '%', hy: (cy / H * 100).toFixed(2) + '%'
    };
    cache[key] = D;
    return D;
  }

  function layer(cls, url, style) {
    return '<img class="sf-l ' + cls + '" src="' + url + '" alt="" draggable="false"' +
      (style ? ' style="' + style + '"' : '') + '>';
  }

  /**
   * create({ R, stem, petals, rot, bend, leaves, delay })
   * Returns a .sf element; add the class "bloom" to make it grow.
   */
  function create(opts) {
    var o = {
      R: opts.R || 10,
      stem: opts.stem || 50,
      petals: opts.petals || 12,
      rot: opts.rot || 0,
      bend: opts.bend || 0,
      leaves: opts.leaves || [[0.3, 'r'], [0.55, 'l']]
    };
    var D = design(o);
    var r = rng(Math.round((o.stem * 31 + o.R * 7 + o.rot * 1000)));
    var el = document.createElement('div');
    el.className = 'sf';
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--cw', D.W);
    el.style.setProperty('--ch', D.H);
    el.style.setProperty('--d', (opts.delay || 0).toFixed(2) + 's');
    el.style.setProperty('--sw', (5.6 + r() * 2.4).toFixed(2) + 's');
    el.style.setProperty('--nw', (3.8 + r() * 1.8).toFixed(2) + 's');
    el.style.setProperty('--sa', (1.1 + r() * 1.1).toFixed(2) + 'deg');

    var head = 'transform-origin:' + D.hx + ' ' + D.hy;
    var html = '<div class="sf-sway">' +
      layer('sf-soil', D.soil) +
      layer('sf-stem', D.stem);
    D.leaves.forEach(function (L) {
      html += layer('sf-leaf', L.url, 'transform-origin:' + L.ox + ' ' + L.oy + ';--lt:' + L.t);
    });
    html += '<div class="sf-head" style="' + head + '">' +
      layer('sf-bud', D.bud, head) +
      layer('sf-petals', D.petals, head) +
      layer('sf-core', D.core, head) +
      '</div></div>';
    el.innerHTML = html;
    return el;
  }

  /* A repeatable strip of pixel grass. */
  function grass() {
    var w = 32, h = 8, s = surface(w, h), r = rng(7), x, y;
    for (x = 0; x < w; x++) {
      s.px(x, h - 1, PAL.leafDk); s.px(x, h - 2, PAL.leafDk); s.px(x, h - 3, PAL.leaf);
      var blade = 1 + Math.floor(r() * 4);
      var col = r() < 0.3 ? PAL.leafLt : (r() < 0.5 ? PAL.leaf : PAL.stem);
      for (y = 0; y < blade; y++) s.px(x, h - 4 - y, col);
    }
    return s.url();
  }

  /* One drifting petal. */
  function petal() {
    var s = surface(4, 3);
    s.px(1, 0, PAL.petalLt); s.px(2, 0, PAL.petalLt);
    s.px(0, 1, PAL.petal); s.px(1, 1, PAL.petal); s.px(2, 1, PAL.petal); s.px(3, 1, PAL.petalDk);
    s.px(1, 2, PAL.petalDk); s.px(2, 2, PAL.petalDk);
    return s.url();
  }

  /* A seedling for the opening screen. */
  function sprout() {
    var s = surface(14, 14), y;
    for (y = 4; y < 12; y++) { s.px(6, y, PAL.stem); s.px(7, y, PAL.stemDk); }
    ['..aab', '.abbb', 'bbb..'].forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) {
        var ch = row.charAt(c); if (ch === '.') continue;
        var col = ch === 'a' ? PAL.leafLt : PAL.leaf;
        s.px(8 + c, 4 + r, col);          // right leaf
        s.px(5 - c, 6 + r, col);          // left leaf, lower
      }
    });
    s.px(6, 3, PAL.budLt); s.px(7, 3, PAL.bud); s.px(6, 2, PAL.petal); s.px(7, 2, PAL.petalLt);
    for (var x = 3; x < 11; x++) s.px(x, 13, PAL.soilDk);
    for (x = 4; x < 10; x++) s.px(x, 12, PAL.soil);
    return s.url();
  }

  global.Sunflower = { create: create, grass: grass, petal: petal, sprout: sprout };
})(window);
