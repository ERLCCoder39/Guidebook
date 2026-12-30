const inbox = (() => {
  const byId = id => document.getElementById(id);
  const client = window.guideSupabase;
  const labels = {
    conversation: ['Conversation','對話','대화','Cuộc trò chuyện'],
    adminReply: ['Team reply','團隊回覆','팀 답변','Phản hồi của đội ngũ'],
    waiting: ['Waiting for a team reply','等待團隊回覆','팀 답변을 기다리는 중','Đang chờ đội ngũ phản hồi'],
    threads: ['My conversations','我的對話','내 대화','Cuộc trò chuyện của tôi'],
    answered: ['Team replied','團隊已回覆','팀 답변 완료','Đã được đội ngũ phản hồi'],
    needsReply: ['Needs reply','待回覆','답변 필요','Cần trả lời'],
    delete: ['Delete','刪除','삭제','Xóa'],
    saved: ['Saved conversations on this browser','此瀏覽器已儲存的對話','이 브라우저에 저장된 대화','Cuộc trò chuyện đã lưu trên trình duyệt này'],
    forget: ['Forget codes on this browser','清除此瀏覽器的查詢碼','이 브라우저에서 코드 지우기','Quên mã trên trình duyệt này'],
    forgetConfirm: ['Save your codes first. This clears them from this browser only. Your conversations will stay in the inbox. Continue?','請先保存查詢碼。只會清除此瀏覽器的查詢碼，對話仍會保留。繼續嗎？','코드를 먼저 보관하세요. 이 브라우저의 코드만 지우고 대화는 유지합니다. 계속할까요?','Hãy lưu mã trước. Chỉ xóa mã trên trình duyệt này. Các cuộc trò chuyện vẫn được giữ lại. Tiếp tục?'],
    ask: ["Don't see your question?", '找不到您的問題嗎？', '찾으시는 질문이 없나요?', 'Bạn không thấy câu hỏi của mình?'],
    unsaved: ['This browser could not save your code. Keep a copy.','此瀏覽器無法儲存查詢碼，請自行保存。','이 브라우저에서 코드를 저장하지 못했습니다. 따로 보관하세요.','Trình duyệt không thể lưu mã. Hãy giữ một bản sao.'],
    title: ['Questions or Suggestions','問題或建議','질문 또는 제안','Câu hỏi hoặc góp ý'],
    replyNote: ['Our team will reply as soon as possible.', '我們的團隊會盡快回覆您。', '저희 팀이 최대한 빨리 답변해 드리겠습니다.', 'Đội ngũ của chúng tôi sẽ phản hồi sớm nhất có thể.'],
    answer: ['Answer','答案','답변','Câu trả lời'],
    message: ['Your message','留言內容','메시지','Tin nhắn'],
    send: ['Send message ↗','傳送訊息 ↗','메시지 보내기 ↗','Gửi tin nhắn ↗'],
    sent: ["Sent. Keep this code private.","已傳送。請妥善保管查詢碼。","전송했습니다. 코드를 안전하게 보관하세요.","Đã gửi. Hãy giữ bí mật mã này."],
    code: ['Private reply code','私人查詢碼','비공개 답변 코드','Mã phản hồi riêng'],
    check: ["Open conversation","查看對話","대화 열기","Mở cuộc trò chuyện"],
    pending: ["Waiting for team","等待團隊回覆","팀 답변 대기 중","Chờ đội ngũ"],
    invalid: ['Code not found. Check the code and try again.','找不到查詢碼，請確認後重試。','코드를 확인하고 다시 시도하세요.','Không tìm thấy mã. Hãy kiểm tra lại.'],
    inbox: ['Visitor inbox','訪客留言','방문자 메시지','Hộp thư khách'],
    refresh: ['Refresh','重新整理','새로고침','Làm mới'],
    older: ['Older conversations','較早的對話','이전 대화','Cuộc trò chuyện cũ hơn'],
    more: ['Load more','載入更多','더 불러오기','Tải thêm'],
    empty: ['No messages yet.','尚無留言。','아직 메시지가 없습니다.','Chưa có tin nhắn.'],
    setup: ['Supabase can’t find the inbox table. Run supabase/inbox.sql in the SQL Editor, then refresh.','Supabase 找不到收件匣資料表。請在 SQL 編輯器執行 supabase/inbox.sql，再重新整理。','Supabase에서 받은편지함 테이블을 찾을 수 없습니다. SQL 편집기에서 supabase/inbox.sql을 실행한 후 새로고침하세요.','Supabase không tìm thấy bảng tin nhắn. Chạy supabase/inbox.sql trong SQL Editor rồi làm mới.'],
    reply: ['Private reply','私人回覆','비공개 답변','Phản hồi riêng'],
    respond: ["Send reply ↗","傳送回覆 ↗","답장 보내기 ↗","Gửi phản hồi ↗"],
    conflict: ['New messages arrived. Check the conversation again before continuing.','有新留言，請重新查看對話。','새 메시지가 있습니다. 대화를 다시 확인하세요.','Có tin mới. Hãy xem lại cuộc trò chuyện.'],
    staff: ['Team','團隊','팀','Đội ngũ'],
    visitor: ['Visitor','訪客','방문자','Khách'],
    remove: ['Delete conversation','刪除對話','대화 삭제','Xóa cuộc trò chuyện'],
    sure: ['Are you sure?', '確定要刪除嗎？', '정말 삭제하시겠어요?', 'Bạn có chắc không?'],
    cancel: ['Cancel', '取消', '취소', 'Hủy'],
    confirm: ['This will permanently delete the entire conversation for both you and the other person. You can’t undo this.', '這會永久刪除雙方的整段對話。此操作無法復原。', '양쪽에서 대화 전체가 영구 삭제됩니다. 복구할 수 없습니다.', 'Toàn bộ cuộc trò chuyện sẽ bị xóa vĩnh viễn cho cả hai bên. Không thể hoàn tác.'],
    deleted: ['Conversation deleted for both sides.','雙方的對話已刪除。','양쪽에서 대화가 삭제되었습니다.','Đã xóa cuộc trò chuyện cho cả hai bên.'],
    follow: ['Reply to our team','回覆我們的團隊','팀에 답장','Trả lời đội ngũ'],
    error: ['Unable to connect. Please try again later.','無法連線，請稍後再試。','연결할 수 없습니다. 나중에 다시 시도하세요.','Không thể kết nối. Vui lòng thử lại sau.'],
    blank: ['Enter a message first.','請先輸入內容。','내용을 입력하세요.','Hãy nhập nội dung.'],
    loading: ['Working…','處理中…','처리 중…','Đang xử lý…']
  };
  function label(element, key) {
    element.dataset.mail = key;
    element.textContent = key ? labels[key][['en','zh','ko','vi'].indexOf(currentLanguage)] : '';
  }
  function translate() {
    document.querySelectorAll('[data-mail]').forEach(el => label(el, el.dataset.mail));
  }
  translate();
  document.addEventListener('languagechange', translate);

  // Keep the visitor accordions consistent with the Q&A entries: mouse users
  // must click the right-side disclosure control, while keyboard activation
  // on the summary remains available for accessibility.
  document.querySelectorAll('.visitor-mail > details > summary').forEach(summary => {
    summary.addEventListener('click', event => {
      if (event.detail === 0) return;
      const rect = summary.getBoundingClientRect();
      if (event.clientX < rect.right - 52) event.preventDefault();
    });
  });

  function handle(form, status, action) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('button');
      if (button.disabled) return;
      button.disabled = true;
      const refreshThread = form.id === 'lookupForm' && byId('refreshThread');
      if (refreshThread) refreshThread.disabled = true;
      if (form.id === 'lookupForm') byId('savedCodes').disabled = true;
      const field = form.querySelector('textarea, input');
      field.readOnly = true;
      label(status, 'loading');
      try {
        if (!field.value.trim()) return label(status, 'blank');
        await action(field.value.trim(), status);
      } catch {
        label(status, 'error');
      } finally {
        field.readOnly = false;
        button.disabled = false;
        if (form.id === 'lookupForm') byId('savedCodes').disabled = false;
        if (refreshThread) refreshThread.disabled = false;
      }
    });
  }

  function conversation(host, row, ticket, onDelete) {
    const admin = ticket.startsWith('admin:');
    const panel = document.createElement('div');
    panel.className = 'mail-thread';
    host.replaceChildren(panel);
    const header = document.createElement('div');
    header.className = 'mail-row thread-heading';
    if (admin) {
      const kind = document.createElement('strong');
      label(kind, row.kind === 'answer' ? 'answer' : 'title');
      const date = document.createElement('time');
      date.textContent = new Date(row.created_at).toLocaleDateString();
      date.title = new Date(row.created_at).toLocaleString();
      header.append(kind, date);
    }
    const state = document.createElement('span');
    const answered = row.followups.at(-1)?.staff ?? Boolean(row.reply);
    state.className = answered ? 'thread-state answered' : 'thread-state';
    if (admin) {
      label(state, answered ? 'answered' : 'needsReply');
      header.append(state);
    } else {
      const heading = document.createElement('strong');
      label(heading, 'conversation');
      const refreshThread = document.createElement('button');
      refreshThread.id = 'refreshThread';
      refreshThread.className = 'mail-refresh';
      refreshThread.type = 'button';
      label(refreshThread, 'refresh');
      refreshThread.onclick = () => byId('lookupForm').requestSubmit();
      header.append(heading, refreshThread);
    }
    panel.append(header);
    function bubble(staff, body) {
      const block = document.createElement(staff ? 'blockquote' : 'p');
      const title = document.createElement('strong');
      label(title, admin ? (staff ? 'staff' : 'visitor') : (staff ? 'adminReply' : 'message'));
      block.append(title, document.createElement('br'), body);
      panel.append(block);
    }
    bubble(false, row.message);
    if (row.reply) bubble(true, row.reply);
    row.followups.forEach(entry => bubble(entry.staff, entry.body));
    if (!admin && !answered) {
      label(state, 'waiting');
      panel.append(state);
    }
    const form = document.createElement('form');
    form.style.marginTop = '16px';
    form.innerHTML = '<label class="field"><span></span><textarea required maxlength="1500" rows="3"></textarea></label><div class="mail-row"><button class="submit-button" type="submit"></button></div><div role="status"></div>';
    const result = form.querySelector('[role=status]');
    const submit = form.querySelector('button');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'thread-delete';
    label(remove, 'delete');
    label(form.querySelector('span'), admin ? 'reply' : 'follow');
    label(submit, 'respond');
    if (admin) {
      const actions = document.createElement('div');
      actions.className = 'thread-actions';
      const code = document.createElement('code');
      // Older conversations used the message UUID as the visitor's code.
      code.textContent = row.reply_code
        ? row.reply_code.slice(0, 4) + '-' + row.reply_code.slice(4)
        : row.id;
      actions.append(code, remove);
      header.append(actions);
    } else {
      header.append(remove);
    }
    panel.append(admin || row.reply ? form : result);
    async function change(operation, body) {
      submit.disabled = remove.disabled = true;
      const refreshButton = byId(admin ? 'refreshInbox' : 'refreshThread');
      refreshButton.disabled = true;
      try {
        const expected = row.followups.length + Number(Boolean(row.reply));
        const {data, error} = await client.rpc('inbox_thread', {ticket, operation, body, expected});
        if (!panel.isConnected) return;
        if (error) throw error;
        if (!data) return label(result, 'invalid');
        if (data.conflict) return label(result, 'conflict');
        if (data.deleted) return onDelete();
        conversation(host, {...row, ...data}, ticket, onDelete);
      } catch {
        label(result, 'error');
      } finally {
        submit.disabled = remove.disabled = false;
        refreshButton.disabled = false;
      }
    }
    handle(form, result, body => change('reply', body));
    remove.onclick = () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'confirm-modal';
      dialog.setAttribute('aria-labelledby', 'threadDeleteTitle');
      dialog.setAttribute('aria-describedby', 'threadDeleteWarning');
      dialog.innerHTML = '<h2 id="threadDeleteTitle"></h2><p id="threadDeleteWarning"></p><div class="modal-actions"><button type="button" class="modal-cancel" autofocus></button><button type="button" class="modal-confirm"></button></div>';
      const cancel = dialog.querySelector('.modal-cancel');
      const confirm = dialog.querySelector('.modal-confirm');
      label(dialog.querySelector('h2'), 'sure');
      label(dialog.querySelector('p'), 'confirm');
      label(cancel, 'cancel');
      label(confirm, 'remove');
      if (!dialog.showModal) {
        if (window.confirm(dialog.querySelector('h2').textContent + '\n\n' + dialog.querySelector('p').textContent)) change('delete', null);
        return;
      }
      cancel.onclick = () => dialog.close();
      confirm.onclick = () => {
        dialog.close();
        if (panel.isConnected && !remove.disabled) change('delete', null);
      };
      dialog.onclose = () => dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    };
  }

  if (byId('visitorForm')) {
    const receipt = byId('receipt');
    const reply = byId('replyStatus');
    const thread = byId('visitorThread');
    const panel = byId('replyPanel');
    const picker = byId('savedCodes');
    const lookup = byId('lookupForm');
    let threadPoll = null;
    const key = 'guidebook.savedCodes.v1';
    const warning = document.createElement('p');
    warning.className = 'mail-note';
    byId('privacy').after(warning);
    warning.hidden = true;
    function showStorageWarning() {
      label(warning, 'unsaved');
      warning.hidden = false;
    }
    let codes = [];
    function normalize(value) {
      const compact = value.replace(/[-\s]/g, '').toUpperCase();
      if (/^[A-HJ-NP-Z2-9]{8}$/.test(compact)) return compact.slice(0,4) + '-' + compact.slice(4);
      if (/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value)) return value.toLowerCase();
      return '';
    }
    function readSaved() {
      try {
        const local = JSON.parse(localStorage.getItem(key) || '[]');
        const session = JSON.parse(sessionStorage.getItem(key) || '[]');
        const stored = [...(Array.isArray(local) ? local : []), ...(Array.isArray(session) ? session : [])];
        codes = [...new Set(stored)].filter(c => typeof c === 'string' && c && normalize(c) === c);
      } catch { showStorageWarning(); }
    }
    function renderPicker() {
      picker.replaceChildren(...codes.map(code => new Option(code, code)));
      byId('savedThreads').hidden = !codes.length;
      picker.disabled = lookup.querySelector('button').disabled;
    }
    function remember(code, remove = false) {
      readSaved();
      codes = codes.filter(value => value !== code);
      if (!remove) codes.unshift(code);
      try {
        const saved = JSON.stringify(codes);
        localStorage.setItem(key, saved);
        sessionStorage.setItem(key, saved);
      }
      catch { showStorageWarning(); }
      renderPicker();
    }
    function reopen() {
      if (!picker.value) return;
      panel.open = true;
      receipt.value = picker.value;
      thread.replaceChildren();
      lookup.requestSubmit();
    }
    picker.onchange = reopen;
    byId('forgetCodes').onclick = () => {
      const prompt = document.createElement('span');
      label(prompt, 'forgetConfirm');
      if (!window.confirm(prompt.textContent)) return;
      try {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      }
      catch { showStorageWarning(); }
      codes = [];
      renderPicker();
      receipt.value = '';
      thread.replaceChildren();
      byId('sendStatus').replaceChildren();
      label(reply, '');
    };
    receipt.addEventListener('input', () => { thread.replaceChildren(); label(reply, ''); });
    handle(byId('visitorForm'), byId('sendStatus'), async (body, status) => {
      // The existing Supabase function requires one of its original category values.
      const category = 'question';
      const {data, error} = await client.rpc('send_short_message', {category, body});
      if (error || !data) throw error;
      byId('messageBody').value = '';
      label(status, 'sent');
      delete status.dataset.mail;
      const notice = document.createElement('span');
      label(notice, 'sent');
      const code = document.createElement('code');
      code.textContent = data;
      status.replaceChildren(notice, code);
      byId('replyPanel').open = true;
      receipt.value = data;
      remember(data);
      label(reply, '');
      showThread(data, {message:body, reply:null, followups:[]});
      thread.scrollIntoView?.({block:'nearest'});
    });
    handle(byId('lookupForm'), reply, async (code, status) => {
      const ticket = normalize(code);
      if (!ticket) return label(status, 'invalid');
      const {data, error} = await client.rpc('inbox_thread', {ticket});
      if (receipt.value.trim() !== code) return;
      if (error) throw error;
      const draft = thread.querySelector('textarea')?.value;
      thread.replaceChildren();
      if (!data) {
        if (codes.includes(ticket)) {
          remember(ticket, true);
          receipt.value = '';
          if (codes.length) setTimeout(reopen, 0);
        }
        return label(status, 'invalid');
      }
      receipt.value = ticket;
      remember(ticket);
      label(status, '');
      showThread(ticket, data);
      if (draft && thread.querySelector('textarea')) thread.querySelector('textarea').value = draft;
    });
    function showThread(ticket, data) {
      if (threadPoll) clearInterval(threadPoll);
      conversation(thread, data, ticket, () => {
        if (threadPoll) clearInterval(threadPoll);
        remember(ticket, true);
        thread.replaceChildren();
        receipt.value = '';
        const sent = byId('sendStatus');
        if (sent.querySelector('code')?.textContent === ticket) sent.replaceChildren();
        label(reply, 'deleted');
        if (codes.length) reopen();
      });
      // Anonymous visitors cannot subscribe to visitor_messages because RLS
      // correctly prevents them from listing other visitors' conversations.
      // Poll only the currently opened private thread so an admin reply appears
      // without requiring the visitor to refresh the page.
      threadPoll = setInterval(async () => {
        if (receipt.value !== ticket) return;
        const { data: latest } = await client.rpc('inbox_thread', {ticket});
        if (receipt.value !== ticket) return;
        if (!latest) {
          if (threadPoll) clearInterval(threadPoll);
          threadPoll = null;
          remember(ticket, true);
          thread.replaceChildren();
          receipt.value = '';
          label(reply, 'deleted');
          return;
        }
        const currentDraft = thread.querySelector('textarea')?.value || '';
        const oldState = JSON.stringify(data);
        const newState = JSON.stringify(latest);
        if (oldState === newState) return;
        data = latest;
        conversation(thread, data, ticket, () => {
          if (threadPoll) clearInterval(threadPoll);
          remember(ticket, true);
          thread.replaceChildren();
          receipt.value = '';
        });
        const draft = thread.querySelector('textarea');
        if (draft) draft.value = currentDraft;
      }, 3000);
    }
    readSaved();
    renderPicker();
    reopen();
    return;
  }

  const list = byId('messages');
  const older = byId('olderThreads');
  const overflow = byId('olderMessages');
  const allCards = () => [...list.children, ...overflow.children];
  function displayCards(cards) {
    list.classList.toggle('has-multiple', cards.length >= 2);
    list.replaceChildren(...cards.slice(0, 1));
    overflow.replaceChildren(...cards.slice(1));
    overflow.classList.toggle('has-multiple', cards.length >= 2);
    older.hidden = cards.length <= 1 && more.hidden;
    if (older.hidden) older.open = false;
  }
  const refresh = byId('refreshInbox');
  const more = byId('moreMessages');
  const status = byId('inboxStatus');
  let generation = 0;
  let active = false;
  let inboxPoll = null;
  let inboxChannel = null;
  let knownInboxIds = new Set();
  let inboxHasLoaded = false;
  let lastInboxSnapshot = '';
  const depthKey = 'guidebook.inboxDepth';
  let pageSize = 20;
  try {
    const saved = Number(sessionStorage.getItem(depthKey));
    if (Number.isInteger(saved) && saved >= 20 && saved <= 1000) pageSize = saved;
  } catch { /* Storage can be disabled. */ }
  function card(row) {
    const item = document.createElement('article');
    item.dataset.id = row.id;
    const thread = document.createElement('div');
    item.append(thread);
    conversation(thread, row, 'admin:' + row.id, () => {
      item.remove();
      displayCards(allCards());
      if (!more.hidden && !overflow.children.length) load();
      label(status, 'deleted');
    });
    return item;
  }
  async function load(append = false) {
    const request = ++generation;
    const scrollTop = window.scrollY;
    refresh.disabled = more.disabled = true;
    if (!inboxHasLoaded || append) label(status, 'loading');
    const limit = append ? pageSize + 20 : pageSize;
    try {
      const {data, error} = await client.from('visitor_messages').select('id,kind,message,reply,created_at,followups,reply_code')
        .order('activity_at', {ascending:false, nullsFirst:false})
        .order('created_at', {ascending:false}).order('id').range(0, limit);
      if (request !== generation) return;
      if (error) throw error;
      const snapshot = JSON.stringify(data);
      if (!append && inboxHasLoaded && snapshot === lastInboxSnapshot) return;
      lastInboxSnapshot = snapshot;
      const currentIds = new Set(data.map(row => row.id));
      const newMessageArrived = inboxHasLoaded && data.some(row => !knownInboxIds.has(row.id));
      const conversationRemoved = inboxHasLoaded && [...knownInboxIds].some(id => !currentIds.has(id));
      knownInboxIds = currentIds;
      inboxHasLoaded = true;
      pageSize = limit;
      try { sessionStorage.setItem(depthKey, String(limit)); } catch { /* Keep the in-memory page size. */ }
      const existing = new Map(allCards().map(el => [el.dataset.id, el]));
      const rows = data.slice(0, limit).map(row => {
        const old = existing.get(row.id);
        const fresh = card(row);
        const draft = old?.querySelector('textarea')?.value;
        if (draft) fresh.querySelector('textarea').value = draft;
        return fresh;
      });
      const drafts = data.length > limit ? [...existing.values()].filter(el => el.querySelector('textarea')?.value && !rows.some(row => row.dataset.id === el.dataset.id)) : [];
      more.hidden = data.length <= limit;
      displayCards([...rows, ...drafts]);
      if (newMessageArrived) status.textContent = 'New visitor message received.';
      else if (conversationRemoved) status.textContent = 'A conversation was deleted.';
      else label(status, list.children.length ? '' : 'empty');
      window.scrollTo({top: scrollTop, left: 0, behavior: 'auto'});
    } catch (error) {
      if (request === generation) label(status, error?.code === 'PGRST205' ? 'setup' : 'error');
    } finally {
      if (request === generation) refresh.disabled = more.disabled = false;
    }
  }
  refresh.onclick = () => load();
  more.onclick = () => load(true);
  function close() {
    generation++;
    if (inboxPoll) clearInterval(inboxPoll);
    inboxPoll = null;
    if (inboxChannel) client.removeChannel(inboxChannel);
    inboxChannel = null;
    knownInboxIds = new Set();
    inboxHasLoaded = false;
    lastInboxSnapshot = '';
    pageSize = 20;
    try { sessionStorage.removeItem(depthKey); } catch { /* Storage can be disabled. */ }
    active = false;
    more.hidden = true;
    displayCards([]);
    label(status, '');
  }
  client.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') close(); });
  return {
    open() {
      if (active) return;
      active = true;
      load();
      inboxChannel = client
        .channel('admin-inbox-updates')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'visitor_messages' }, () => load())
        .subscribe();
      inboxPoll = setInterval(() => {
        if (active) load();
      }, 3000);
    },
    close
  };
})();
