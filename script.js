const supabaseClient = window.guideSupabase;
const GUIDE_SLUG = 'main';
const BOOTSTRAP_ADMIN_EMAILS = new Set(['jason.w36554@gmail.com', 'jflo.2115@gmail.com']);

const mainView = document.querySelector('#mainView');
const authView = document.querySelector('#authView');
const mainNav = document.querySelector('#mainNav');
const signInNav = document.querySelector('#signInNav');
const addPanelWrap = document.querySelector('#addPanelWrap');
const addTrigger = document.querySelector('#addTrigger');
const addPanel = document.querySelector('#addPanel');
const form = document.querySelector('#questionForm');
const questionInput = document.querySelector('#questionInput');
const answerInput = document.querySelector('#answerInput');
const answerHint = document.querySelector('#answerHint');
const cancelButton = document.querySelector('#cancelButton');
const formModeLabel = document.querySelector('#formModeLabel');
const submitButton = document.querySelector('#submitButton');
const formError = document.querySelector('#formError');
const searchInput = document.querySelector('#searchInput');
const noResults = document.querySelector('#noResults');
const entries = document.querySelector('#entries');
const showMore = document.querySelector('#showMore');
const deleteAllTrigger = document.querySelector('#deleteAllTrigger');
const deleteModal = document.querySelector('#deleteModal');
const modalCancel = document.querySelector('#modalCancel');
const modalConfirm = document.querySelector('#modalConfirm');
const modalError = document.querySelector('#modalError');
const authForm = document.querySelector('#authForm');
const emailInput = document.querySelector('#emailInput');
const passwordInput = document.querySelector('#passwordInput');
const passwordToggle = document.querySelector('#passwordToggle');
const authError = document.querySelector('#authError');
const authTitle = document.querySelector('#authTitle');
const authSubmitButton = document.querySelector('#authSubmitButton');
const accountModeToggle = document.querySelector('#accountModeToggle');
const signedInState = document.querySelector('#signedInState');
const signOutButton = document.querySelector('#signOutButton');

let guideId = null;
let entryData = [];
let showAllEntries = false;
let currentUser = null;
let isProducer = false;
let editingId = null;
let authMode = 'signin';
let guideRealtimeChannel = null;
const expandedEntries = new Set();

function setView(view) {
  const showMain = view === 'main';
  mainView.hidden = !showMain;
  authView.hidden = showMain;
  mainNav.classList.toggle('active', showMain);
  signInNav.classList.toggle('active', !showMain);
  if (!showMain && currentUser) signedInState.hidden = false;
}

function setProducerUI() {
  document.querySelectorAll('.producer-only').forEach((element) => {
    element.classList.toggle('is-visible', isProducer);
    element.hidden = !isProducer;
  });
  signInNav.querySelector('.nav-icon').textContent = currentUser ? '✓' : '↗';
  signInNav.lastChild.textContent = currentUser
    ? (isProducer ? ' Administrator account' : ' Sign in')
    : ' Administrator sign in';
  authForm.hidden = Boolean(currentUser);
  accountModeToggle.hidden = Boolean(currentUser);
  signedInState.querySelector('p').textContent = isProducer
    ? 'You are signed in as an administrator.'
    : 'You are signed in as a viewer.';
  signedInState.hidden = !currentUser;
}

async function loadGuide() {
  const { data: guide, error: guideError } = await supabaseClient
    .from('guides').select('id').eq('slug', GUIDE_SLUG).maybeSingle();
  if (guideError || !guide) {
    guideId = null;
    entryData = [];
    renderEntries();
    return;
  }
  guideId = guide.id;
  if (currentUser) setProducerUI();
  const { data, error } = await supabaseClient
    .from('qa_entries').select('id, question, answer, sort_order, created_at')
    .eq('guide_id', guideId).order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  entryData = error ? [] : (data || []);
  renderEntries();
  if (!guideRealtimeChannel) {
    guideRealtimeChannel = supabaseClient
      .channel(`public-qa-${guideId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'qa_entries', filter: `guide_id=eq.${guideId}` }, loadGuide)
      .subscribe();
  }
}

async function refreshSession() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  currentUser = user || null;
  isProducer = false;
  if (currentUser) {
    const { data: profile } = await supabaseClient.from('profiles').select('role').eq('id', currentUser.id).maybeSingle();
    isProducer = profile?.role === 'producer' || BOOTSTRAP_ADMIN_EMAILS.has((currentUser.email || '').toLowerCase());
  }
  setProducerUI();
}

function renderEntries(animateId = '') {
  const keyword = searchInput.value.trim().toLowerCase();
  const matchingEntries = entryData.filter((item) => !keyword || item.question.toLowerCase().includes(keyword));
  const visibleEntries = showAllEntries ? matchingEntries : matchingEntries.slice(0, 3);
  entries.replaceChildren();
  visibleEntries.forEach((item, index) => {
    const article = document.createElement('article');
    const isExpanded = expandedEntries.has(item.id);
    article.className = `qa-entry${isExpanded ? ' is-open' : ''}${item.id === animateId ? ' new-entry' : ''}`;
    article.dataset.id = item.id;
    article.innerHTML = `<div class="entry-number">${String(index + 1).padStart(2, '0')}</div><div class="entry-content"><h3></h3><div class="entry-answer" id="answer-${item.id}"><span class="answer-text"></span></div></div><div class="entry-actions"><button class="entry-toggle" type="button" aria-expanded="${isExpanded}" aria-controls="answer-${item.id}" aria-label="${isExpanded ? 'Hide' : 'Show'} answer">${isExpanded ? '−' : '+'}</button><button class="delete-entry producer-only" type="button" aria-label="Delete this question"${isProducer ? '' : ' hidden'}><span class="delete-icon" aria-hidden="true">↗</span><span>delete</span></button><button class="edit-entry producer-only" type="button" aria-label="Edit this question"${isProducer ? '' : ' hidden'}>edit</button></div>`;
    article.querySelector('h3').textContent = item.question;
    article.querySelector('.answer-text').textContent = item.answer;
    entries.append(article);
  });
  setProducerUI();
  noResults.hidden = matchingEntries.length > 0 || !keyword;
  showMore.hidden = matchingEntries.length <= 3;
  showMore.querySelector('span').textContent = showAllEntries ? 'show less' : 'show more';
  showMore.querySelector('.show-more-arrow').textContent = showAllEntries ? '↑' : '↓';
}

function setPanel(open) {
  addTrigger.setAttribute('aria-expanded', String(open));
  addPanel.hidden = !open;
  if (open) window.setTimeout(() => questionInput.focus(), 80);
}

function resetFormMode() {
  editingId = null;
  formModeLabel.textContent = 'NEW ENTRY';
  submitButton.innerHTML = 'Publish answer <span aria-hidden="true">↗</span>';
}

function updateAnswerHint() {
  const words = answerInput.value.trim() ? answerInput.value.trim().split(/\s+/).length : 0;
  answerHint.hidden = words === 0 || words > 4;
}

function setDeleteModal(open) {
  deleteModal.hidden = !open;
  modalError.textContent = '';
  if (open) modalCancel.focus();
}

mainNav.addEventListener('click', () => setView('main'));
signInNav.addEventListener('click', () => setView('auth'));
passwordToggle.addEventListener('click', () => {
  const showing = passwordInput.type === 'text';
  passwordInput.type = showing ? 'password' : 'text';
  passwordToggle.textContent = showing ? 'show' : 'hide';
  passwordToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
});
searchInput.addEventListener('input', () => { showAllEntries = false; renderEntries(); });
showMore.addEventListener('click', () => { showAllEntries = !showAllEntries; renderEntries(); });
answerInput.addEventListener('input', updateAnswerHint);
addTrigger.addEventListener('click', () => setPanel(addPanel.hidden));
cancelButton.addEventListener('click', () => { setPanel(false); form.reset(); resetFormMode(); updateAnswerHint(); formError.textContent = ''; });

entries.addEventListener('mouseover', (event) => {
  const deleteButton = event.target.closest('.delete-entry');
  if (deleteButton && !isProducer) event.stopPropagation();
});

entries.addEventListener('click', async (event) => {
  const toggle = event.target.closest('.entry-toggle');
  if (toggle) {
    const article = toggle.closest('.qa-entry');
    const id = article.dataset.id;
    if (expandedEntries.has(id)) expandedEntries.delete(id); else expandedEntries.add(id);
    renderEntries();
    return;
  }
  const editButton = event.target.closest('.edit-entry');
  if (editButton && isProducer) {
    event.stopPropagation();
    const item = entryData.find((entry) => entry.id === editButton.closest('.qa-entry').dataset.id);
    if (!item) return;
    editingId = item.id;
    formModeLabel.textContent = 'EDIT ENTRY';
    submitButton.innerHTML = 'Save changes <span aria-hidden="true">↗</span>';
    questionInput.value = item.question;
    answerInput.value = item.answer;
    updateAnswerHint();
    setPanel(true);
    return;
  }
  const deleteButton = event.target.closest('.delete-entry');
  if (!deleteButton || !isProducer) return;
  event.stopPropagation();
  const item = deleteButton.closest('.qa-entry');
  const { error } = await supabaseClient.from('qa_entries').delete().eq('id', item.dataset.id).eq('guide_id', guideId);
  if (!error) await loadGuide();
});

deleteAllTrigger.addEventListener('click', () => setDeleteModal(true));
modalCancel.addEventListener('click', () => setDeleteModal(false));
modalConfirm.addEventListener('click', async () => {
  if (!isProducer || !guideId) return;
  const { error } = await supabaseClient.from('qa_entries').delete().eq('guide_id', guideId);
  if (error) {
    modalError.textContent = 'Delete failed. Please sign in again and try once more.';
    return;
  }
  await loadGuide();
  setDeleteModal(false);
});
deleteModal.addEventListener('click', (event) => { if (event.target === deleteModal) setDeleteModal(false); });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!isProducer || !guideId) return;
  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();
  if (!question || !answer) {
    formError.textContent = 'Add both a question and an answer to publish.';
    (!question ? questionInput : answerInput).focus();
    return;
  }
  const query = editingId
    ? supabaseClient.from('qa_entries').update({ question, answer }).eq('id', editingId).eq('guide_id', guideId)
    : supabaseClient.from('qa_entries').insert({ guide_id: guideId, question, answer, created_by: currentUser.id, sort_order: entryData.length });
  const { error } = await query;
  if (error) { formError.textContent = error.message; return; }
  await loadGuide();
  form.reset();
  resetFormMode();
  updateAnswerHint();
  formError.textContent = '';
  setPanel(false);
});

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  authError.textContent = '';
  const credentials = { email: emailInput.value.trim(), password: passwordInput.value };
  const result = authMode === 'signup'
    ? await supabaseClient.auth.signUp(credentials)
    : await supabaseClient.auth.signInWithPassword(credentials);
  const { error, data } = result;
  if (error) {
    authError.textContent = error.message.toLowerCase().includes('confirmed')
      ? 'Please confirm your email address before signing in.'
      : 'That email or password could not be verified.';
    return;
  }
  if (authMode === 'signup' && !data.session) {
    authError.textContent = 'Account created. You can sign in now.';
    return;
  }
  passwordInput.value = '';
  await refreshSession();
  await loadGuide();
  setView('main');
});

accountModeToggle.addEventListener('click', () => {
  authMode = authMode === 'signin' ? 'signup' : 'signin';
  const creating = authMode === 'signup';
  authTitle.innerHTML = creating ? 'Create an account<br /><em>for your guide.</em>' : 'Sign in to manage<br /><em>your guide.</em>';
  authSubmitButton.innerHTML = creating ? 'Create account <span aria-hidden="true">↗</span>' : 'Sign in <span aria-hidden="true">↗</span>';
  accountModeToggle.textContent = creating ? 'Already have an account? Sign in' : 'Create an account';
  authError.textContent = '';
});

signOutButton.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  currentUser = null;
  isProducer = false;
  setProducerUI();
  setView('main');
});

supabaseClient.auth.onAuthStateChange(async () => { await refreshSession(); await loadGuide(); });

(async function initialize() {
  updateAnswerHint();
  await refreshSession();
  await loadGuide();
})();
