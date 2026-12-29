const viewerSupabase = window.guideSupabase;
const viewerEntries = document.querySelector('#entries');
const viewerSearch = document.querySelector('#searchInput');
const viewerNoResults = document.querySelector('#noResults');
const viewerShowMore = document.querySelector('#showMore');
let viewerData = [];
let viewerDisplayData = [];
let viewerShowAll = false;
const expandedViewerEntries = new Set();

function renderViewerEntries() {
  const keyword = viewerSearch.value.trim().toLowerCase();
  const matches = viewerDisplayData.filter((entry) => !keyword || entry.question.toLowerCase().includes(keyword));
  const visible = viewerShowAll ? matches : matches.slice(0, 3);
  viewerEntries.replaceChildren();
  visible.forEach((entry, index) => {
    const article = document.createElement('article');
    const isOpen = expandedViewerEntries.has(entry.id);
    article.className = `qa-entry${isOpen ? ' is-open' : ''}`;
    article.innerHTML = `<div class="entry-number">${String(index + 1).padStart(2, '0')}</div><div class="entry-content"><h3></h3><div class="entry-answer" ${isOpen ? '' : 'aria-hidden="true"'}><p class="answer-text"></p></div></div><div class="entry-actions"><button class="entry-toggle" type="button" aria-expanded="${isOpen}" aria-label="${isOpen ? 'Hide' : 'Show'} answer">${isOpen ? '−' : '+'}</button></div>`;
    article.querySelector('h3').textContent = entry.question;
    article.querySelector('.answer-text').textContent = entry.answer;
    article.querySelector('.entry-toggle').addEventListener('click', () => {
      if (expandedViewerEntries.has(entry.id)) expandedViewerEntries.delete(entry.id);
      else expandedViewerEntries.add(entry.id);
      renderViewerEntries();
    });
    viewerEntries.append(article);
  });
  viewerNoResults.hidden = matches.length > 0 || !keyword;
  viewerShowMore.hidden = matches.length <= 3;
  viewerShowMore.querySelector('span').textContent = viewerShowAll ? 'show less' : 'show more';
  viewerShowMore.querySelector('.show-more-arrow').textContent = viewerShowAll ? '↑' : '↓';
}

async function loadViewerEntries() {
  const { data: guide } = await viewerSupabase.from('guides').select('id').eq('slug', 'main').maybeSingle();
  if (!guide) return;
  const { data } = await viewerSupabase.from('qa_entries').select('id, question, answer, sort_order, created_at').eq('guide_id', guide.id).order('sort_order').order('created_at');
  viewerData = data || [];
  viewerDisplayData = viewerData;
  renderViewerEntries();
}

window.setViewerLanguage = async (language) => {
  // Q&A content remains in its original language. Visitors can use their
  // browser's built-in page translation when they want to translate it.
  viewerDisplayData = viewerData;
  renderViewerEntries();
};

viewerSearch.addEventListener('input', () => { viewerShowAll = false; renderViewerEntries(); });
viewerShowMore.addEventListener('click', () => { viewerShowAll = !viewerShowAll; renderViewerEntries(); });
loadViewerEntries();
