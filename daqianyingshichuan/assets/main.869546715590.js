
(function () {
  "use strict";

  var toastTimer = null;
  function showToast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("show");
    }, 2200);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById("navToggle");
  var siteNav = document.getElementById("siteNav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    siteNav.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A" && window.innerWidth < 1024) {
        siteNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && siteNav.classList.contains("open")) {
        siteNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* 2. 作品筛选 + 搜索 */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var cards = Array.prototype.slice.call(document.querySelectorAll("#workGrid .work-card"));
  var searchInput = document.getElementById("workSearch");
  var resultNote = document.getElementById("resultNote");
  var emptyNote = document.getElementById("emptyNote");
  var activeFilter = "all";

  function applyFilter() {
    var kw = (searchInput && searchInput.value ? searchInput.value : "").trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var type = card.getAttribute("data-type") || "";
      var text = (card.getAttribute("data-text") || "").toLowerCase();
      var titleText = (card.textContent || "").toLowerCase();
      var matchType = activeFilter === "all" || type === activeFilter;
      var matchKw = kw === "" || text.indexOf(kw) > -1 || titleText.indexOf(kw) > -1;
      var show = matchType && matchKw;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (resultNote) {
      var label = activeFilter === "all" ? "全部类型" : activeFilter;
      resultNote.textContent = "共 " + cards.length + " 个案例，当前筛选：" + label + "，匹配 " + visible + " 个。";
    }
    if (emptyNote) {
      emptyNote.classList.toggle("show", visible === 0);
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
      chip.setAttribute("aria-pressed", "true");
      activeFilter = chip.getAttribute("data-filter") || "all";
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        applyFilter();
        showToast("已按关键词筛选案例");
      }
    });
  }
  applyFilter();

  /* 3. 点赞 */
  Array.prototype.forEach.call(document.querySelectorAll(".js-like"), function (btn) {
    btn.addEventListener("click", function () {
      var numEl = btn.querySelector(".like-num");
      var count = parseInt(btn.getAttribute("data-count") || "0", 10);
      var liked = btn.getAttribute("aria-pressed") === "true";
      if (liked) {
        count = Math.max(0, count - 1);
        btn.setAttribute("aria-pressed", "false");
        btn.classList.remove("is-on");
        btn.innerHTML = "♥ 点赞 <span class=\"like-num\">" + count + "</span>";
      } else {
        count = count + 1;
        btn.setAttribute("aria-pressed", "true");
        btn.classList.add("is-on");
        btn.innerHTML = "♥ 已赞 <span class=\"like-num\">" + count + "</span>";
        showToast("感谢你的点赞");
      }
      btn.setAttribute("data-count", String(count));
      if (numEl) numEl.textContent = String(count);
    });
  });

  /* 4. 收藏状态切换 */
  Array.prototype.forEach.call(document.querySelectorAll(".js-fav"), function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") === "true";
      if (on) {
        btn.setAttribute("aria-pressed", "false");
        btn.classList.remove("is-on");
        btn.textContent = "☆ 收藏";
      } else {
        btn.setAttribute("aria-pressed", "true");
        btn.classList.add("is-on");
        btn.textContent = "★ 已收藏";
        showToast("已加入收藏夹");
      }
    });
  });

  /* 5. FAQ 展开折叠 */
  Array.prototype.forEach.call(document.querySelectorAll(".faq-q"), function (q) {
    q.addEventListener("click", function () {
      var expanded = q.getAttribute("aria-expanded") === "true";
      var panel = q.nextElementSibling;
      q.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.classList.toggle("open", !expanded);
    });
  });

  /* 6. 复制链接 */
  var copyBtn = document.getElementById("copyLinkBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      function done() { showToast("链接已复制到剪贴板"); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(function () {
          fallbackCopy(url, done);
        });
      } else {
        fallbackCopy(url, done);
      }
      copyBtn.textContent = "已复制链接";
      setTimeout(function () { copyBtn.textContent = "复制本页链接"; }, 2000);
    });
  }
  function fallbackCopy(text, cb) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      cb();
    } catch (err) {
      showToast("复制失败，请手动复制地址栏链接");
    }
  }

  /* 7. 分享提示 */
  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      if (navigator.share) {
        navigator.share({
          title: "大仟影视传媒",
          text: "大仟影视传媒品牌影像制作服务",
          url: window.location.href
        }).catch(function () { /* 用户取消分享时忽略 */ });
      } else {
        showToast("请复制本页链接后分享给同事");
      }
    });
  }

  /* 8. 反馈弹窗 */
  var modal = document.getElementById("modal");
  var reportBtn = document.getElementById("reportBtn");
  var modalOk = document.getElementById("modalOk");
  var modalClose = document.getElementById("modalClose");

  function openModal() {
    if (!modal) return;
    modal.classList.add("open");
    if (modalOk) modalOk.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    if (reportBtn) reportBtn.focus();
  }
  if (reportBtn) reportBtn.addEventListener("click", openModal);
  if (modalOk) modalOk.addEventListener("click", function () {
    closeModal();
    showToast("反馈已提交，谢谢");
  });
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal();
  });

  /* 9. 回到顶部 */
  var toTop = document.getElementById("toTop");
  function toggleToTop() {
    if (!toTop) return;
    if (window.pageYOffset > 380) {
      toTop.classList.add("show");
    } else {
      toTop.classList.remove("show");
    }
  }
  window.addEventListener("scroll", toggleToTop, { passive: true });
  toggleToTop();
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* 导航高亮当前锚点 */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var sections = navLinks.map(function (a) {
    var id = a.getAttribute("href").slice(1);
    return document.getElementById(id);
  }).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) {
            var isActive = a.getAttribute("href") === "#" + entry.target.id;
            a.style.background = isActive ? "#e8f2fa" : "";
            a.style.color = isActive ? "#123a5c" : "";
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { observer.observe(s); });
  }
})();
