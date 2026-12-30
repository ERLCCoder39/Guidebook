const viewerSupabase = window.guideSupabase;
const viewerEntries = document.querySelector('#entries');
const viewerSearch = document.querySelector('#searchInput');
const viewerNoResults = document.querySelector('#noResults');
const viewerShowMore = document.querySelector('#showMore');
let viewerData = [];
let viewerDisplayData = [];
let viewerShowAll = false;
let viewerGuideId = null;
let viewerRealtimeChannel = null;
let viewerSnapshot = '';
const expandedViewerEntries = new Set();

function renderViewerEntries() {
  const keyword = viewerSearch.value.trim().toLowerCase();
  const matches = viewerDisplayData.filter((entry) => !keyword || entry.question.toLowerCase().includes(keyword));
  const hasMany = matches.length >= 4;
  viewerEntries.classList.toggle('has-many', hasMany);
  const visible = viewerShowAll || hasMany ? matches : matches.slice(0, 3);
  viewerEntries.replaceChildren();
  visible.forEach((entry, index) => {
    const article = document.createElement('article');
    const isOpen = expandedViewerEntries.has(entry.id);
    article.className = `qa-entry${isOpen ? ' is-open' : ''}`;
    article.innerHTML = `<div class="entry-number" aria-hidden="true">•</div><div class="entry-content"><h3></h3><div class="entry-answer" ${isOpen ? '' : 'aria-hidden="true"'}><p class="answer-text"></p></div></div><div class="entry-actions"><button class="entry-toggle" type="button" aria-expanded="${isOpen}" aria-label="${isOpen ? 'Hide' : 'Show'} answer">${isOpen ? '−' : '+'}</button></div>`;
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
  viewerGuideId = guide.id;
  const { data } = await viewerSupabase.from('qa_entries').select('id, question, answer, sort_order, created_at').eq('guide_id', guide.id).order('sort_order').order('created_at');
  const nextSnapshot = JSON.stringify(data || []);
  if (viewerSnapshot === nextSnapshot) return;
  viewerSnapshot = nextSnapshot;
  viewerData = data || [];
  viewerDisplayData = viewerData;
  viewerShowAll = viewerData.length >= 4;
  renderViewerEntries();
  if (!viewerRealtimeChannel) {
    viewerRealtimeChannel = viewerSupabase
      .channel(`public-qa-${viewerGuideId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'qa_entries', filter: `guide_id=eq.${viewerGuideId}` }, loadViewerEntries)
      .subscribe();
  }
}

// Realtime handles instant updates when enabled; this fallback keeps the
// visitor page current even when the Realtime publication has not been added.
setInterval(() => {
  if (!document.hidden) loadViewerEntries();
}, 3000);

window.setViewerLanguage = async (language) => {
  // Q&A content remains in its original language. Visitors can use their
  // browser's built-in page translation when they want to translate it.
  viewerDisplayData = viewerData;
  renderViewerEntries();
};

viewerSearch.addEventListener('input', () => { viewerShowAll = false; renderViewerEntries(); });
viewerShowMore.addEventListener('click', () => { viewerShowAll = !viewerShowAll; renderViewerEntries(); });
loadViewerEntries();
