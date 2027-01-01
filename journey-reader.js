(() => {
  const dialog = document.querySelector('#journey-reader');
  const content = document.querySelector('#reader-content');
  const scroll = document.querySelector('#reader-scroll');
  const close = document.querySelector('#reader-close');
  const label = document.querySelector('#reader-label');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const stories = ['art', 'business', 'development', 'ai'];
  const projects = ['gongnong', 'cup', 'companion', 'outreach', 'omg', 'flow'];
  let origin;
  let request = 0;
  let controller;

  function destination(url) {
    if (url.origin !== location.origin) return null;
    const story = stories.findIndex(id => url.pathname === `/journey/${id}.html`);
    if (story !== -1) return { kind: 'story', index: story, ids: stories };
    const project = projects.indexOf(url.hash.slice(1));
    if (url.pathname === '/projects.html' && project !== -1) {
      return { kind: 'project', index: project, ids: projects };
    }
    return null;
  }

  function stopMedia() {
    content.querySelectorAll('video, audio').forEach(media => media.pause());
  }

  function heading(text) {
    const title = document.createElement('h1');
    title.id = 'reader-title';
    title.textContent = text;
    return title;
  }

  function projectArticle(doc, id) {
    // Keep each article's ID and classes so its charts, labels and video styles still work.
    const source = doc.getElementById(id);
    if (!source?.matches('.p-case')) throw Error('project');
    const article = document.importNode(source, true);
    article.classList.add('project-reading');
    article.querySelectorAll('script').forEach(node => node.remove());
    const title = article.querySelector('h2');
    if (!title) throw Error('title');
    const h1 = heading(title.textContent);
    title.replaceWith(h1);
    article.querySelectorAll('h3').forEach(sectionTitle => {
      const h2 = document.createElement('h2');
      for (const attribute of sectionTitle.attributes) h2.setAttribute(attribute.name, attribute.value);
      h2.replaceChildren(...sectionTitle.childNodes);
      sectionTitle.replaceWith(h2);
    });

    const preview = document.querySelector(`.project-preview[href="/projects.html#${id}"]`);
    const summary = preview?.closest('.story-project')?.querySelector('.story-content h4');
    if (summary && !article.querySelector('.case-lead')) {
      const lead = document.createElement('p');
      lead.className = 'project-reading-lead';
      lead.textContent = summary.textContent;
      h1.after(lead);
    }
    // Keep authored figures in reading order and reuse a preview only where one is missing.
    if (id !== 'cup' && id !== 'omg' && preview && !article.querySelector('.case-figure, .work-shots')) {
      const figure = preview.querySelector('figure').cloneNode(true);
      figure.classList.add('project-reading-visual');
      figure.querySelector('figcaption > span:last-child')?.remove();
      (article.querySelector('.p-stack') || h1).after(figure);
    }
    const evidence = article.querySelector('.work-visual');
    if (evidence) article.querySelector('.p-case-grid')?.after(evidence);
    return article;
  }

  function storyArticle(doc) {
    const source = doc.querySelector('.journey-article');
    if (!source) throw Error('story');
    const article = source.cloneNode(true);
    article.querySelectorAll('script, .detail, nav').forEach(node => node.remove());
    const title = article.querySelector('h1');
    if (!title) throw Error('title');
    title.id = 'reader-title';
    // The dialog already provides its own width and padding.
    article.classList.remove('journey-article');
    return article;
  }

  function navigation(url, selection) {
    const isProject = selection.kind === 'project';
    const noun = isProject ? '프로젝트' : '이야기';
    const nav = document.createElement('nav');
    nav.className = 'reader-nav';
    nav.setAttribute('aria-label', `다른 ${noun}`);
    for (const [index, text] of [[selection.index - 1, `← 이전 ${noun}`], [selection.index + 1, `다음 ${noun} →`]]) {
      if (index < 0 || index >= selection.ids.length) continue;
      const link = document.createElement('a');
      link.href = isProject ? `/projects.html#${selection.ids[index]}` : `/journey/${selection.ids[index]}.html`;
      link.textContent = text;
      link.setAttribute('aria-controls', dialog.id);
      nav.append(link);
    }
    const direct = document.createElement('a');
    direct.href = url.pathname + url.hash;
    direct.dataset.readerDirect = '';
    direct.textContent = '독립 페이지 ↗';
    nav.append(direct);
    return nav;
  }

  async function open(url, trigger) {
    const selection = destination(url);
    if (!selection) return;
    const token = ++request;
    controller?.abort();
    controller = new AbortController();
    stopMedia();
    const isProject = selection.kind === 'project';
    const noun = isProject ? '프로젝트' : '이야기';
    content.classList.toggle('reader-project', isProject);
    label.textContent = `${isProject ? 'PROJECT' : 'MY JOURNEY'} ${String(selection.index + 1).padStart(2, '0')} / ${String(selection.ids.length).padStart(2, '0')}`;
    close.setAttribute('aria-label', `${noun} 설명 닫기`);
    content.replaceChildren(heading(`${noun}를 불러오는 중`));
    content.setAttribute('aria-busy', 'true');
    if (!dialog.open) {
      document.querySelectorAll('.cup-home-film video').forEach(video => video.pause());
      origin = trigger;
      dialog.showModal();
      document.documentElement.classList.add('reader-open');
    }
    scroll.scrollTop = 0;
    close.focus({ preventScroll: true });
    try {
      const response = await fetch(url.pathname, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw Error('load');
      const html = await response.text();
      // A closed reader or a newer selection must never be overwritten by an old response.
      if (token !== request || !dialog.open) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const article = isProject ? projectArticle(doc, selection.ids[selection.index]) : storyArticle(doc);
      content.replaceChildren(article, navigation(url, selection));
      scroll.scrollTop = 0;
    } catch (error) {
      if (token !== request || !dialog.open) return;
      const fallback = document.createElement('a');
      fallback.href = url.pathname + url.hash;
      fallback.dataset.readerDirect = '';
      fallback.textContent = '상세 페이지에서 읽기 →';
      content.replaceChildren(heading(`${noun}를 열지 못했습니다.`), fallback);
    } finally {
      if (token === request) content.removeAttribute('aria-busy');
    }
  }

  document.querySelectorAll('a[href]').forEach(link => {
    if (destination(new URL(link.href))) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', dialog.id);
    }
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute('data-reader-direct') || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (!destination(url)) return;
    event.preventDefault();
    open(url, link);
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    ++request;
    controller?.abort();
    stopMedia();
    content.replaceChildren();
    content.removeAttribute('aria-busy');
    document.documentElement.classList.remove('reader-open');
    if (origin?.isConnected) origin.focus({ preventScroll: true });
  });
})();
