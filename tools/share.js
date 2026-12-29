/* 共有ボタン・結果カード画像・計測(訪問は gtag の page_view、使われた回数=app_use、共有=app_share) */
(function () {
  function track(name, app, extra) {
    try {
      if (typeof gtag === "function") {
        var p = { app: app };
        for (var k in (extra || {})) p[k] = extra[k];
        gtag("event", name, p);
      }
    } catch (e) {}
  }

  function wrap(ctx, text, maxW) {
    var lines = [], cur = "";
    String(text).split("\n").forEach(function (para) {
      cur = "";
      for (var i = 0; i < para.length; i++) {
        var t = cur + para[i];
        if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = para[i]; } else { cur = t; }
      }
      lines.push(cur);
    });
    return lines;
  }

  // opt: {bg, fg, accent, kicker, big, bigSize, body[], foot}
  function drawCard(opt) {
    var W = 1080, H = 1350, pad = 80;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var font = '-apple-system, "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif';
    ctx.fillStyle = opt.bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = opt.accent; ctx.fillRect(0, 0, W, 28); ctx.fillRect(0, H - 28, W, 28);
    ctx.textBaseline = "top";
    var y = 120;
    ctx.fillStyle = opt.accent; ctx.font = "bold 44px " + font;
    wrap(ctx, opt.kicker || "", W - pad * 2).forEach(function (l) { ctx.fillText(l, pad, y); y += 60; });
    y += 30;
    ctx.fillStyle = opt.fg;
    var size = opt.bigSize || 120;
    ctx.font = "bold " + size + "px " + font;
    wrap(ctx, opt.big || "", W - pad * 2).forEach(function (l) { ctx.fillText(l, pad, y); y += size * 1.25; });
    y += 40;
    ctx.font = "40px " + font;
    (opt.body || []).forEach(function (b) {
      wrap(ctx, b, W - pad * 2).forEach(function (l) { ctx.fillText(l, pad, y); y += 62; });
      y += 18;
    });
    ctx.fillStyle = opt.accent; ctx.font = "bold 34px " + font;
    ctx.fillText(opt.foot || "lil-tplab.tech/tools/", pad, H - 110);
    return c;
  }

  function showPreview(canvas, box) {
    if (!box) return;
    box.innerHTML = "";
    canvas.style.width = "100%"; canvas.style.height = "auto"; canvas.style.borderRadius = "12px";
    canvas.style.border = "1px solid #d5dae0";
    box.appendChild(canvas);
  }

  function shareCanvas(canvas, text, fileName, app) {
    canvas.toBlob(function (blob) {
      var file = null;
      try { file = new File([blob], fileName, { type: "image/png" }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: text, url: location.href.split("?")[0] })
          .then(function () { track("app_share", app, { method: "share" }); })
          .catch(function () {});
      } else {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = fileName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        track("app_share", app, { method: "download" });
      }
    }, "image/png");
  }

  window.AppShare = { track: track, drawCard: drawCard, showPreview: showPreview, shareCanvas: shareCanvas };
})();
