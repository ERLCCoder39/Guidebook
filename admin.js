const adminSupabase = window.guideSupabase;
const adminAuth = document.querySelector('#adminAuth');
const adminAuthForm = document.querySelector('#adminAuthForm');
const adminAuthError = document.querySelector('#adminAuthError');
const adminEmail = document.querySelector('#adminEmail');
const adminPassword = document.querySelector('#adminPassword');
const rememberAdmin = document.querySelector('#rememberAdmin');
const claimField = document.querySelector('#claimField');
const claimKey = document.querySelector('#claimKey');
const adminSignupForm = document.querySelector('#adminSignupForm');
const adminSignupEmail = document.querySelector('#adminSignupEmail');
const adminSignupPassword = document.querySelector('#adminSignupPassword');
const adminInviteCode = document.querySelector('#adminInviteCode');
const adminSignupError = document.querySelector('#adminSignupError');
const adminWorkspace = document.querySelector('#adminWorkspace');
const adminSignOut = document.querySelector('#adminSignOut');
const adminForm = document.querySelector('#adminForm');
const adminQuestion = document.querySelector('#adminQuestion');
const adminAnswer = document.querySelector('#adminAnswer');
const adminEntries = document.querySelector('#adminEntries');
const adminError = document.querySelector('#adminError');
const adminFormMode = document.querySelector('#adminFormMode');
const adminSubmit = document.querySelector('#adminSubmit');
let adminGuideId = null;
let adminEditingId = null;
let adminData = [];
let adminDisplayData = [];
let adminLanguage = 'en';
let adminUser = null;

try {
  rememberAdmin.checked = window.localStorage.getItem('guidebook.admin.remember') === 'true';
} catch { /* Browser storage may be blocked. */ }

rememberAdmin.addEventListener('change', () => {
  try {
    const sessionKey = 'guidebook.admin.session';
    if (rememberAdmin.checked) {
      const currentSession = window.sessionStorage.getItem(sessionKey);
      if (currentSession) {
        window.localStorage.setItem(sessionKey, currentSession);
        window.sessionStorage.removeItem(sessionKey);
      }
    } else {
      window.localStorage.removeItem(sessionKey);
    }
    window.localStorage.setItem('guidebook.admin.remember', String(rememberAdmin.checked));
  } catch { /* Keep the session in memory if storage is unavailable. */ }
});

async function getAdminSession() {
  const { data: { user } } = await adminSupabase.auth.getUser();
  adminUser = user || null;
  if (!adminUser) return false;
  const { data: isProducer, error } = await adminSupabase.rpc('current_user_is_producer');
  if (error) {
    adminAuthError.textContent = `Permission check failed: ${error.message}`;
    return false;
  }
  return isProducer === true;
}

async function loadAdminGuide() {
  inbox.open();
  const { data: guides, error: guideError } = await adminSupabase.from('guides').select('id').eq('slug', 'main').limit(1);
  const guide = guides?.[0];
  if (guideError || !guide) {
    adminError.textContent = guideError ? `The guide could not be loaded: ${guideError.message}` : 'The guide could not be loaded.';
    return;
  }
  adminGuideId = guide.id;
  const { data, error } = await adminSupabase.from('qa_entries').select('id, question, answer, sort_order, created_at').eq('guide_id', adminGuideId).order('sort_order').order('created_at');
  if (error) { adminError.textContent = error.message; return; }
  adminData = data || [];
  adminDisplayData = adminData;
  renderAdminEntries();
}

function renderAdminEntries() {
  adminEntries.replaceChildren();
  adminDisplayData.forEach((entry, index) => {
    const item = document.createElement('article');
    item.className = 'admin-entry';
    item.dataset.id = entry.id;
    item.innerHTML = `<div><h3>${String(index + 1).padStart(2, '0')} · </h3><p></p></div><div class="admin-entry-actions"><button class="admin-edit" type="button">edit</button><button class="admin-delete" type="button">delete</button></div>`;
    item.querySelector('h3').append(document.createTextNode(entry.question));
    item.querySelector('p').textContent = entry.answer;
    adminEntries.append(item);
  });
}

window.setAdminLanguage = async (language) => {
  adminLanguage = language;
  adminDisplayData = adminData;
  renderAdminEntries();
};

function resetAdminForm() {
  adminEditingId = null;
  adminSubmit.disabled = false;
  adminForm.reset();
  adminFormMode.textContent = 'NEW ENTRY';
  adminSubmit.innerHTML = 'Publish answer <span aria-hidden="true">↗</span>';
}

function requestInvite(email, message) {
  adminEmail.value = email;
  claimField.hidden = false;
  adminAuthError.textContent = message;
  adminPassword.focus();
}

adminAuthForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  adminAuthError.textContent = '';
  const { error } = await adminSupabase.auth.signInWithPassword({ email: adminEmail.value.trim(), password: adminPassword.value });
  if (error) { adminAuthError.textContent = 'That email or password could not be verified.'; return; }
  adminPassword.value = '';
  if (!await getAdminSession()) {
    const key = claimKey.value;
    claimKey.value = '';
    const { data: claimed } = key && !adminAuthError.textContent
      ? await adminSupabase.rpc('claim_producer_invite', { invite_code: key })
      : { data: false };
    if (!claimed || !await getAdminSession()) {
      await adminSupabase.auth.signOut({ scope: 'local' });
      requestInvite(adminEmail.value, adminAuthError.textContent || (key
        ? 'Could not verify the invite key. Enter your password and try again.'
        : 'Enter your password and invite key to activate administrator access.'));
      return;
    }
  }
  claimKey.value = '';
  claimField.hidden = true;
  adminSignupForm.reset();
  adminAuth.hidden = true;
  adminWorkspace.hidden = false;
  await loadAdminGuide();
});

adminSignupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  adminSignupError.textContent = '';
  const { data, error } = await adminSupabase.auth.signUp({
    email: adminSignupEmail.value.trim(),
    password: adminSignupPassword.value
  });
  if (error) { adminSignupError.textContent = error.message; return; }
  if (!data.session) {
    requestInvite(adminSignupEmail.value.trim(), 'Confirm your email, then sign in with your password and invite key.');
    adminSignupForm.reset();
    return;
  }
  const { data: claimed, error: claimError } = await adminSupabase.rpc('claim_producer_invite', { invite_code: adminInviteCode.value });
  if (claimError || claimed !== true) {
    await adminSupabase.auth.signOut({ scope: 'local' });
    requestInvite(adminSignupEmail.value.trim(), claimError?.message || 'Sign in with your password and a valid invite key to finish setup.');
    adminSignupForm.reset();
    return;
  }
  adminSignupPassword.value = '';
  adminInviteCode.value = '';
  if (!await getAdminSession()) {
    await adminSupabase.auth.signOut({ scope: 'local' });
    adminSignupError.textContent = 'The account was created, but administrator access could not be confirmed.';
    return;
  }
  adminAuth.hidden = true;
  adminWorkspace.hidden = false;
  await loadAdminGuide();
});

adminForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const question = adminQuestion.value.trim();
  const answer = adminAnswer.value.trim();
  if (!question || !answer || !adminGuideId) return;
  if (adminEditingId && !window.confirm('Save these changes to this Q&A?')) return;
  adminSubmit.disabled = true;
  adminSubmit.textContent = adminEditingId ? 'Saving…' : 'Publishing…';
  const query = adminEditingId
    ? adminSupabase.from('qa_entries').update({ question, answer }).eq('id', adminEditingId).eq('guide_id', adminGuideId)
    : adminSupabase.from('qa_entries').insert({ guide_id: adminGuideId, question, answer, created_by: adminUser.id, sort_order: adminData.length });
  const { error } = await query;
  if (error) {
    adminError.textContent = error.message;
    adminSubmit.disabled = false;
    adminSubmit.innerHTML = adminEditingId ? 'Save changes <span aria-hidden="true">↗</span>' : 'Publish answer <span aria-hidden="true">↗</span>';
    return;
  }
  adminError.textContent = '';
  resetAdminForm();
  await loadAdminGuide();
});

adminEntries.addEventListener('click', async (event) => {
  const item = event.target.closest('.admin-entry');
  if (!item) return;
  const entry = adminData.find((candidate) => candidate.id === item.dataset.id);
  if (event.target.closest('.admin-edit')) {
    adminEditingId = entry.id;
    adminQuestion.value = entry.question;
    adminAnswer.value = entry.answer;
    adminFormMode.textContent = 'EDIT ENTRY';
    adminSubmit.innerHTML = 'Save changes <span aria-hidden="true">↗</span>';
    adminQuestion.focus();
  }
  if (event.target.closest('.admin-delete')) {
    if (!window.confirm('Delete this Q&A? This cannot be undone.')) return;
    const deleteButton = event.target.closest('.admin-delete');
    deleteButton.disabled = true;
    deleteButton.textContent = 'deleting…';
    item.classList.add('is-deleting');
    const { error } = await adminSupabase.from('qa_entries').delete().eq('id', entry.id).eq('guide_id', adminGuideId);
    if (error) adminError.textContent = error.message;
    else await loadAdminGuide();
    if (error) {
      deleteButton.disabled = false;
      deleteButton.textContent = 'delete';
      item.classList.remove('is-deleting');
    }
  }
});

adminSignOut.addEventListener('click', async () => {
  adminSignOut.disabled = true;
  adminSignOut.textContent = 'Logging out…';
  await adminSupabase.auth.signOut({ scope: 'local' });
  adminWorkspace.hidden = true;
  inbox.close();
  adminAuth.hidden = false;
  adminSignOut.disabled = false;
  adminSignOut.textContent = 'Log out';
  resetAdminForm();
});

(async function initializeAdmin() {
  if (await getAdminSession()) {
    adminAuth.hidden = true;
    adminWorkspace.hidden = false;
    await loadAdminGuide();
  }
})();
