const viewerSupabase = window.guideSupabase;
const viewerEntries = document.querySelector('#entries');
const viewerSearch = document.querySelector('#searchInput');
const viewerNoResults = document.querySelector('#noResults');
const viewerShowMore = document.querySelector('#showMore');
let viewerData = [];
let viewerShowAll = false;

function renderViewerEntries() {
  const keyword = viewerSearch.value.trim().toLowerCase();
  const matches = viewerData.filter((entry) => !keyword || entry.question.toLowerCase().includes(keyword));
  const visible = viewerShowAll ? matches : matches.slice(0, 3);
  viewerEntries.replaceChildren();
  visible.forEach((entry, index) => {
    const article = document.createElement('article');
    article.className = 'qa-entry';
    article.innerHTML = `<div class="entry-number">${String(index + 1).padStart(2, '0')}</div><div class="entry-content"><h3></h3><div class="entry-answer"><p></p></div></div>`;
    article.querySelector('h3').textContent = entry.question;
    article.querySelector('p').textContent = entry.answer;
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
  renderViewerEntries();
}

viewerSearch.addEventListener('input', () => { viewerShowAll = false; renderViewerEntries(); });
viewerShowMore.addEventListener('click', () => { viewerShowAll = !viewerShowAll; renderViewerEntries(); });
loadViewerEntries();
