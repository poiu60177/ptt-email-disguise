// PTT Email Disguise - content.js v1.1
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const url = location.href;
  const isIndex   = /\/bbs\/[^/]+\/index\d*\.html/.test(url);
  const isArticle = /\/bbs\/[^/]+\/M\.\d+\.[A-Z]\.[0-9A-F]+\.html/.test(url);
  const boardMatch = url.match(/\/bbs\/([^/]+)\//);
  const boardName  = boardMatch ? boardMatch[1] : 'PTT';

  // ── 先讀設定，再決定要不要執行 ──────────────────────
  chrome.storage.sync.get({ pluginEnabled: true, darkMode: false }, (settings) => {
    if (!settings.pluginEnabled) return; // 外掛關閉，直接離開
    if (settings.darkMode) injectDarkMode();

    if (isIndex)        buildEmailList();
    else if (isArticle) buildArticleView();
  });

  // ── 夜間模式 CSS ─────────────────────────────────────
  function injectDarkMode() {
    const style = document.createElement('style');
    style.id = 'ptt-dark-mode';
    style.textContent = `
      body { background: #121212 !important; color: #e8eaed !important; }
      #ptt-email-shell { background: #121212; }
      #ptt-sidebar { background: #121212; }
      #ptt-main {
        background: #1e1e1e !important;
        box-shadow: 0 1px 2px rgba(0,0,0,0.4) !important;
      }
      #ptt-topbar, #ptt-search-box { background: #1e1e1e !important; }
      #ptt-search-box {
        background: #2d2d2d !important;
        color: #e8eaed !important;
      }
      #ptt-list-header { border-color: #3c3c3c; }
      .ptt-tab { color: #9aa0a6; }
      .ptt-tab.active { color: #8ab4f8; border-bottom-color: #8ab4f8; }
      .ptt-email-row { border-color: #2d2d2d; }
      .ptt-email-row:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.5); }
      .ptt-email-row.unread { background: #1e1e1e; }
      .ptt-email-row.read   { background: #1e1e1e; }
      .ptt-email-row.unread .ptt-sender,
      .ptt-email-row.unread .ptt-subject { color: #e8eaed; }
      .ptt-email-row.read .ptt-sender,
      .ptt-email-row.read .ptt-subject   { color: #9aa0a6; }
      .ptt-snippet { color: #9aa0a6; }
      .ptt-snippet .ptt-subject-inline { color: #c8c8c8; }
      .ptt-date { color: #9aa0a6; }
      .ptt-nav-item { color: #e8eaed; }
      .ptt-nav-item.active { background: #004a77; }
      .ptt-nav-item:hover:not(.active) { background: #2d2d2d; }
      #ptt-compose-btn {
        background: #1e1e1e;
        color: #e8eaed;
        box-shadow: 0 1px 3px rgba(0,0,0,0.5);
      }
      #ptt-article-view { background: #1e1e1e; }
      #ptt-article-header { border-color: #3c3c3c; }
      #ptt-article-title { color: #e8eaed; }
      .ptt-article-meta { color: #9aa0a6; }
      #ptt-article-body { color: #c8c8c8; }
      .ptt-comment-section { border-color: #3c3c3c; }
      .ptt-comment { color: #c8c8c8; }
      #ptt-back-btn { color: #9aa0a6; }
      #ptt-back-btn:hover { background: #2d2d2d; }
    `;
    document.head.appendChild(style);
  }

  // ════════════════════════════════════════════════════
  //  信件列表頁
  // ════════════════════════════════════════════════════
  function buildEmailList() {
    const rows    = $$('.r-ent');
    const articles = rows.map(parseArticleRow).filter(Boolean);

    const allPageBtns = $$('.btn.wide');
    const prevLink = allPageBtns.find(a => a.textContent.includes('上'))?.href || null;
    const nextLink = allPageBtns.find(a => a.textContent.includes('下'))?.href || null;

    const shell = createShell(boardName);
    document.body.appendChild(shell);

    const list = $('#ptt-email-list', shell);
    if (articles.length === 0) {
      list.innerHTML = '<div style="padding:48px;text-align:center;color:#5f6368;">沒有文章</div>';
    } else {
      articles.forEach(art => list.appendChild(createEmailRow(art)));
    }

    $('#ptt-main', shell).appendChild(createPagination(prevLink, nextLink));
  }

  function parseArticleRow(el) {
    const titleEl = $('.title a', el);
    if (!titleEl) return null;
    return {
      title:  titleEl.textContent.trim(),
      href:   titleEl.href,
      author: $('.meta .author', el)?.textContent.trim() || '(unknown)',
      date:   $('.meta .date',   el)?.textContent.trim() || '',
      push:   $('.nrec',         el)?.textContent.trim() || ''
    };
  }

  function createEmailRow(art) {
    const div = document.createElement('div');
    div.className = 'ptt-email-row ' + (Math.random() > 0.4 ? 'unread' : 'read');

    let pushClass = 'ptt-push-normal';
    let pushLabel = art.push || '　';
    if (art.push === '爆')                       { pushClass = 'ptt-push-hot'; pushLabel = '🔥'; }
    else if (art.push === 'XX' || parseInt(art.push) < 0) { pushClass = 'ptt-push-boo'; }

    const isStarred = Math.random() > 0.85;
    div.innerHTML = `
      <span class="ptt-star ${isStarred ? '' : 'empty'}">${isStarred ? '★' : '☆'}</span>
      <span class="ptt-push-count ${pushClass}">${pushLabel || '&nbsp;&nbsp;'}</span>
      <span class="ptt-sender">${escHtml(art.author)}</span>
      <span class="ptt-snippet">
        <span class="ptt-subject-inline">${escHtml(art.title)}</span>
        <span> — 點擊閱讀全文</span>
      </span>
      <span class="ptt-date">${escHtml(art.date)}</span>
    `;
    div.addEventListener('click', () => { location.href = art.href; });
    return div;
  }

  function createPagination(prevHref, nextHref) {
    const footer = document.createElement('div');
    footer.style.cssText = 'display:flex;align-items:center;justify-content:flex-end;padding:8px 16px;border-top:1px solid #e8eaed;gap:4px;';
    const mkBtn = (label, href) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.disabled = !href;
      b.style.cssText = `border:none;background:none;color:${href ? '#1a73e8' : '#c0c0c0'};font-size:13px;cursor:${href ? 'pointer' : 'default'};padding:6px 12px;border-radius:4px;`;
      if (href) b.addEventListener('click', () => location.href = href);
      return b;
    };
    footer.appendChild(mkBtn('‹ 較舊', prevHref));
    footer.appendChild(mkBtn('較新 ›', nextHref));
    return footer;
  }

  // ════════════════════════════════════════════════════
  //  文章內頁
  // ════════════════════════════════════════════════════
  function buildArticleView() {
    const mainContent = $('#main-content');
    if (!mainContent) return;

    // ── 先讀資料，再 append shell（避免 display:none 影響 textContent） ──
    const metaMap = {};
    $$('.article-metaline', mainContent).forEach(m => {
      const tag = $('.article-meta-tag',   m)?.textContent.replace(':', '').trim() || '';
      const val = $('.article-meta-value', m)?.textContent.trim() || '';
      if (tag) metaMap[tag] = val;
    });

    const author = metaMap['作者'] || metaMap['Author'] || '未知';
    const board  = metaMap['看板'] || metaMap['Board']  || boardName;
    const title  = metaMap['標題'] || metaMap['Title']  || document.title;
    const time   = metaMap['時間'] || metaMap['Date']   || '';

    const pushData = $$('.push', mainContent).map(p => ({
      type:    $('.push-tag',        p)?.textContent.trim() || '→',
      user:    $('.push-userid',     p)?.textContent.trim() || '',
      content: $('.push-content',    p)?.textContent.replace(/^:/, '').trim() || '',
      time:    $('.push-ipdatetime', p)?.textContent.trim() || ''
    }));

    const cloned = mainContent.cloneNode(true);
    $$([ '.article-metaline', '.article-metaline-right', '.f2',
         '#article-polling', '.push' ].join(','), cloned)
      .forEach(e => e.remove());
    const bodyText = cloned.textContent.trim();

    // ── 建 Shell ──
    const shell = createShell(board);
    document.body.appendChild(shell);

    const main = $('#ptt-main', shell);
    const avatarLetter = (author[0] || 'P').toUpperCase();
    const backHref = `https://www.ptt.cc/bbs/${board}/index.html`;

    main.innerHTML = `
      <div style="display:flex;align-items:center;padding:8px 16px;border-bottom:1px solid #e8eaed;">
        <button id="ptt-back-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          收件匣
        </button>
      </div>
      <div id="ptt-article-view">
        <div id="ptt-article-header">
          <h1 id="ptt-article-title">${escHtml(title)}</h1>
          <div class="ptt-article-meta">
            <div class="ptt-avatar">${escHtml(avatarLetter)}</div>
            <div>
              <div>
                <strong>${escHtml(author.split(' ')[0])}</strong>
                <span style="color:#5f6368;font-size:12px;"> &lt;${escHtml(author.split(' ')[0])}@ptt.cc&gt;</span>
              </div>
              <div style="font-size:12px;color:#5f6368;">收件者：我 &nbsp;·&nbsp; ${escHtml(time)}</div>
            </div>
            <div style="margin-left:auto;display:flex;gap:12px;color:#5f6368;font-size:20px;">
              <span title="回覆" style="cursor:pointer;">↩</span>
              <span title="轉寄" style="cursor:pointer;">→</span>
            </div>
          </div>
        </div>
        <div id="ptt-article-body">${escHtml(bodyText)}</div>
        ${pushData.length > 0 ? buildComments(pushData) : ''}
      </div>
    `;

    $('#ptt-back-btn', shell).addEventListener('click', () => { location.href = backHref; });
  }

  function buildComments(pushData) {
    const items = pushData.map(p => {
      let cls = 'ptt-comment-neutral', label = p.type;
      if (p.type === '推') { cls = 'ptt-comment-push'; label = '👍 推'; }
      else if (p.type === '噓') { cls = 'ptt-comment-boo'; label = '👎 噓'; }
      return `
        <div class="ptt-comment">
          <span class="${cls}">${escHtml(label)}</span>
          <span style="color:#202124;font-weight:600;margin:0 6px;">${escHtml(p.user)}</span>
          <span style="color:#202124;">${escHtml(p.content)}</span>
          <span style="color:#9aa0a6;margin-left:auto;font-size:12px;white-space:nowrap;">${escHtml(p.time)}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="ptt-comment-section">
        <div style="font-size:13px;color:#5f6368;margin-bottom:12px;">${pushData.length} 則回覆</div>
        ${items}
      </div>
    `;
  }

  // ════════════════════════════════════════════════════
  //  Shell
  // ════════════════════════════════════════════════════
  function createShell(board) {
    // 動態注入隱藏規則：只有外掛真正執行時才隱藏原始頁面
    const hideStyle = document.createElement('style');
    hideStyle.textContent = `
      body {
        background: #f6f8fc !important;
        font-family: 'Google Sans', Roboto, Arial, sans-serif !important;
        color: #202124 !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      #topbar-container, .board-title, .r-list-sep { display: none !important; }
      body > *:not(#ptt-email-shell) { display: none !important; }
    `;
    document.head.appendChild(hideStyle);

    const shell = document.createElement('div');
    shell.id = 'ptt-email-shell';

    const sidebar = document.createElement('div');
    sidebar.id = 'ptt-sidebar';
    sidebar.innerHTML = `
      <button id="ptt-compose-btn">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <rect x="4" y="8" width="28" height="20" rx="2" fill="#4285f4" opacity="0.15" stroke="#4285f4" stroke-width="1.5"/>
          <path d="M4 10 L18 20 L32 10" stroke="#c5221f" stroke-width="2" fill="none"/>
          <circle cx="28" cy="28" r="8" fill="#1a73e8"/>
          <path d="M24 28h8M28 24v8" stroke="white" stroke-width="2" stroke-linecap="round"/>
        </svg>
        撰寫新文章
      </button>
      <nav>
        ${navItem('📥', '收件匣', board, true, '99+')}
        ${navItem('⭐', '已加星號', '', false)}
        ${navItem('🕐', '延後處理', '', false)}
        ${navItem('📤', '已傳送', '', false)}
        ${navItem('📝', '草稿', '', false, '3')}
        <div style="border-top:1px solid #e8eaed;margin:8px 0;"></div>
        ${navItem('🗑️', '垃圾桶', '', false)}
        <div style="padding:8px 16px;font-size:12px;color:#5f6368;font-weight:500;margin-top:8px;">看板</div>
        ${navItem('📊', board, '', false)}
        ${navItem('🏠', 'Gossiping', '', false)}
        ${navItem('💻', 'Soft_Job', '', false)}
        ${navItem('💰', 'Stock', '', false)}
      </nav>
    `;

    const main = document.createElement('div');
    main.id = 'ptt-main';

    if (isIndex) {
      main.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;padding:8px 16px;background:#f6f8fc;">
          <div id="ptt-search-box">
            <svg width="20" height="20" fill="none" stroke="#5f6368" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <span style="color:#5f6368;font-size:14px;">搜尋郵件</span>
          </div>
        </div>
        <div id="ptt-list-header">
          <div class="ptt-tab active">主要</div>
          <div class="ptt-tab">社交</div>
          <div class="ptt-tab">促銷</div>
        </div>
        <div id="ptt-email-list"></div>
      `;
    }

    shell.appendChild(sidebar);
    shell.appendChild(main);
    return shell;
  }

  function navItem(icon, label, board, active, badge) {
    const href = board ? `https://www.ptt.cc/bbs/${board}/index.html` : '#';
    return `
      <div class="ptt-nav-item ${active ? 'active' : ''}"
           onclick="if('${escHtml(href)}'!=='#')location.href='${escHtml(href)}'"
           style="cursor:pointer">
        <span>${icon}</span>
        <span>${escHtml(label)}</span>
        ${badge ? `<span class="ptt-nav-badge">${badge}</span>` : ''}
      </div>
    `;
  }

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

})();
