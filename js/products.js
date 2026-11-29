/* PRODUCTS SCREEN LOGIC (owner: Obash)
   Draws the watch and clock grid from the JSON and runs search, the collection and technology checkboxes, the price slider and the order select.
   The address keeps in step (#/products?line=luxury,smart&tech=quartz&q=pulse), so a filtered view can be shared or bookmarked. */
window.AW = window.AW || {};

AW.products = (function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function init(params) {
    var $grid = $('#productGrid');
    if (!$grid.length) return;

    AW.data.load().then(function (d) {
      var watches = d.watches, lineups = d.lineups, techs = d.technologies || [];
      var prices = watches.map(function (w) { return w.price; });
      var min = Math.min.apply(null, prices), max = Math.max.apply(null, prices);
      var $boxes = $('[data-line]'), $tboxes = $(), $range = $('#priceRange'), $out = $('#priceOut'), $sort = $('#sortBy');
      var $search = $('#prodSearch'), $clear = $('#prodSearchClear');
      var lastKey = null, timer = null, typing = null;

      // ref number (the same one the popup shows) and a lowercase text each watch is searched in
      var meta = {};
      watches.forEach(function (w, i) {
        var ref = 'AW-' + (i + 1 < 10 ? '0' : '') + (i + 1), l = lineups.filter(function (x) { return x.id === w.lineup; })[0], t = techs.filter(function (x) { return x.id === w.technology; })[0];
        meta[w.id] = { ref: 'Ref. ' + ref, hay: [w.name, l ? l.name : '', w.type, t ? t.name : '', w.movement, w.case, w.year, 'ref', ref].join(' ').toLowerCase() };
      });

      // sidebar extras: how many watches each collection holds, and the ends of the price slider
      lineups.forEach(function (l) {
        var n = watches.filter(function (w) { return w.lineup === l.id; }).length;
        $('[data-count="' + l.id + '"]').text('(' + (n < 10 ? '0' : '') + n + ')');
      });
      // technology checkboxes: only the technologies we actually have, each with its count
      var techHtml = techs.map(function (t) {
        var n = watches.filter(function (w) { return w.technology === t.id; }).length;
        return n ? '<label class="pf-check check-lux"><input class="form-check-input" type="checkbox" data-tech="' + t.id + '"><span class="pf-name">' + esc(t.name) + '</span><span class="pf-n">(' + (n < 10 ? '0' : '') + n + ')</span></label>' : '';
      }).join('');
      $('#techBoxes').html(techHtml);
      $tboxes = $('[data-tech]');
      $('#pfTech').prop('hidden', !$tboxes.length);

      $('#priceMin').text(AW.fmt(min)); $('#priceMax').text(AW.fmt(max));

      // start from the address: #/products?line=luxury,smart&q=pulse
      var start = (params && params.get('line') || '').split(',');
      var startTech = (params && params.get('tech') || '').split(',');
      $boxes.each(function () { this.checked = start.indexOf($(this).data('line')) > -1; });
      $tboxes.each(function () { this.checked = startTech.indexOf($(this).data('tech')) > -1; });
      $search.val(params && params.get('q') || '');

      // the price slider is logarithmic (a smartwatch and a tourbillon sit far apart), the top always means "all prices"
      function cap() {
        var v = +$range.val();
        if (v >= 100) return max;
        var p = min * Math.pow(max / min, v / 100), step = p >= 10000 ? 500 : p >= 1000 ? 100 : 10;
        return Math.ceil(p / step) * step;
      }
      function selected() { return $boxes.filter(':checked').map(function () { return $(this).data('line'); }).get(); }
      function selectedTech() { return $tboxes.filter(':checked').map(function () { return $(this).data('tech'); }).get(); }

      function card(w, i, reveal) {
        return '<article' + (reveal ? ' class="reveal-seq" style="--i:' + (i % 3) + '"' : '') + '>' +
          '<a class="watch-card" href="#/products?line=' + w.lineup + '" data-watch="' + w.id + '">' +
          '<div class="watch-img"><img src="' + w.image + '" alt="' + esc(w.name) + '" loading="lazy"></div>' +
          '<div class="watch-text"><h3 class="watch-name">' + esc(w.name) + '</h3>' +
          '<div class="prod-meta"><span class="prod-ref">' + meta[w.id].ref + '</span><span class="prod-price">' + AW.fmt(w.price) + '</span></div></div>' +
          '</a></article>';
      }

      function update(mode) {      // mode: 'first' (with the load animation), 'fade' (checkbox, sort), 'now' (slider drag, typing)
        var lines = selected(), tsel = selectedTech(), top = cap(), sort = $sort.val();
        var q = $.trim($search.val()), words = q.toLowerCase().split(/\s+/).filter(Boolean);
        $clear.prop('hidden', !$search.val());
        $out.text(+$range.val() >= 100 ? 'All prices' : 'Up to ' + AW.fmt(top));

        var list = watches.filter(function (w) {
          return (!lines.length || lines.indexOf(w.lineup) > -1) && (!tsel.length || tsel.indexOf(w.technology) > -1) && w.price <= top &&
            words.every(function (t) { return meta[w.id].hay.indexOf(t) > -1; });
        });
        if (sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
        else if (sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
        else if (sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });

        var count = list.length + (list.length === 1 ? ' piece' : ' pieces');
        $('#prodCount').text(count);
        $('#pfApply').text(list.length ? 'Show ' + count : 'No pieces match');
        var active = lines.length + tsel.length + (+$range.val() < 100 ? 1 : 0);      // what the phone's Filters bar reports
        $('#pfActive').text(active ? ' \u00b7 ' + active : '');
        var one = lines.length === 1 ? lineups.filter(function (l) { return l.id === lines[0]; })[0] : null;
        var oneT = !one && tsel.length === 1 ? techs.filter(function (t) { return t.id === tsel[0]; })[0] : null;
        $('#prodSub').text(one ? one.line : oneT ? oneT.name + ' \u00b7 ' + oneT.line : 'All collections');
        try {
          var parts = []; if (lines.length) parts.push('line=' + lines.join(',')); if (tsel.length) parts.push('tech=' + tsel.join(',')); if (q) parts.push('q=' + encodeURIComponent(q));
          var h = '#/products' + (parts.length ? '?' + parts.join('&') : '');
          if (location.hash !== h) history.replaceState(null, '', h);
        } catch (e) {}

        var key = list.map(function (w) { return w.id; }).join('|');
        if (key === lastKey) return;                    // same watches in the same order: nothing to redraw
        lastKey = key;

        function draw(reveal) {
          $grid.html(list.length
            ? list.map(function (w, i) { return card(w, i, reveal); }).join('')
            : '<div class="prod-empty"><p>Nothing matches' + (q ? ' “' + esc(q) + '”' : ' these filters') + '.</p><button class="link-line" type="button" data-reset>Clear filters</button></div>');
          $grid.removeClass('is-swap');
          if (reveal) AW.motion.refresh(document.getElementById('app'));
        }
        clearTimeout(timer);
        if (mode === 'fade' && !AW.motion.reduced) { $grid.addClass('is-swap'); timer = setTimeout(draw, 160); }
        else draw(mode === 'first');
      }

      function reset() { $boxes.add($tboxes).prop('checked', false); $range.val(100); $sort.val('default'); $search.val(''); update('fade'); }

      $boxes.add($tboxes).add($sort).off('change.aw').on('change.aw', function () { update('fade'); });
      $range.off('input.aw').on('input.aw', function () { update('now'); });
      $search.off('.aw')
        .on('input.aw', function () { $clear.prop('hidden', !this.value); clearTimeout(typing); typing = setTimeout(function () { update('now'); }, 140); })
        .on('keydown.aw', function (e) { if (e.key === 'Escape' && this.value) { this.value = ''; update('now'); } });
      $clear.off('click.aw').on('click.aw', function () { $search.val('').trigger('focus'); update('now'); });
      $('#pfReset').off('click.aw').on('click.aw', reset);
      $('#pfApply').off('click.aw').on('click.aw', function () {            // phones: close the panel and look at the results
        var el = document.getElementById('pfBody');
        if (window.bootstrap && el) bootstrap.Collapse.getOrCreateInstance(el, { toggle: false }).hide();
        // a shorter list can leave you down in the footer: bring the results back under the pinned bar
        var top = $('.prod-main').offset().top - $('.pf').outerHeight() - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 58) - 8;
        if (window.scrollY > top) window.scrollTo({ top: top, behavior: AW.motion.reduced ? 'auto' : 'smooth' });
      });
      $grid.off('click.aw')
        .on('click.aw', '.watch-card', function (e) { e.preventDefault(); AW.popup.open($(this).data('watch')); })
        .on('click.aw', '[data-reset]', reset);

      update('first');
    });
  }
  return { init: init };
})();
