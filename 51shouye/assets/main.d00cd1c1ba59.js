
(function(){
  'use strict';

  /* 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav.classList.toggle('open', !expanded);
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* Toast */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
  }

  /* 回到顶部 */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    if(window.scrollY > 420){ toTop.classList.add('show'); }
    else { toTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

  /* 搜索与标签筛选 */
  var searchInput = document.getElementById('featureSearch');
  var clearBtn = document.getElementById('clearSearch');
  var tagBtns = Array.prototype.slice.call(document.querySelectorAll('.tag-btn'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.feature-card'));
  var resultNote = document.getElementById('resultNote');
  var emptyNote = document.getElementById('emptyNote');
  var activeTag = '全部';

  function applyFilter(){
    var kw = searchInput.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute('data-tags') || '').split(' ');
      var text = (card.getAttribute('data-text') || '').toLowerCase() + ' ' + card.textContent.toLowerCase();
      var tagMatch = (activeTag === '全部') || tags.indexOf(activeTag) !== -1;
      var kwMatch = kw === '' || text.indexOf(kw) !== -1;
      var show = tagMatch && kwMatch;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    resultNote.textContent = '共 ' + cards.length + ' 条要点，当前显示 ' + visible + ' 条。';
    emptyNote.classList.toggle('show', visible === 0);
  }

  searchInput.addEventListener('input', applyFilter);
  clearBtn.addEventListener('click', function(){
    searchInput.value = '';
    activeTag = '全部';
    tagBtns.forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-tag') === '全部' ? 'true' : 'false'); });
    applyFilter();
    searchInput.focus();
  });
  tagBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      activeTag = btn.getAttribute('data-tag');
      tagBtns.forEach(function(b){ b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      applyFilter();
    });
  });

  /* 点赞与收藏状态 */
  document.querySelectorAll('.like-btn').forEach(function(btn){
    var base = parseInt(btn.getAttribute('data-count'), 10) || 0;
    btn.addEventListener('click', function(){
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      var next = pressed ? base : base + 1;
      btn.setAttribute('aria-pressed', String(!pressed));
      btn.textContent = '赞 ' + next;
      showToast(pressed ? '已取消点赞' : '已点赞，感谢支持');
    });
  });

  document.querySelectorAll('.fav-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      btn.textContent = pressed ? '收藏' : '已收藏 ✓';
      showToast(pressed ? '已取消收藏' : '已收藏该要点');
    });
  });

  /* FAQ 展开折叠 */
  document.querySelectorAll('.faq-q').forEach(function(btn){
    btn.addEventListener('click', function(){
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panel = btn.nextElementSibling;
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.classList.toggle('open', !expanded);
    });
  });

  /* 复制链接 */
  var copyBtn = document.getElementById('copyLinkBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('页面链接已复制');
      }).catch(function(){
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      try{
        var tmp = document.createElement('textarea');
        tmp.value = url;
        tmp.setAttribute('readonly','');
        tmp.style.position = 'absolute';
        tmp.style.left = '-9999px';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        showToast('页面链接已复制');
      } catch(err){
        showToast('复制失败，请手动复制地址栏链接');
      }
    }
  });

  /* 反馈弹窗 */
  var modal = document.getElementById('modal');
  var reportBtn = document.getElementById('reportBtn');
  var modalOk = document.getElementById('modalOk');
  var modalClose = document.getElementById('modalClose');
  function openModal(){
    modal.classList.add('open');
    modalOk.focus();
  }
  function closeModal(){
    modal.classList.remove('open');
    reportBtn.focus();
  }
  reportBtn.addEventListener('click', openModal);
  modalOk.addEventListener('click', function(){
    closeModal();
    showToast('已记录你的反馈');
  });
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){
    if(e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();
