const settingsButton = document.querySelector('#settingsButton');
let currentLanguage = 'en';

const english = {
  mainNav: '<span class="nav-icon">⌂</span> Main page',
  signInNav: '<span class="nav-icon">↗</span> Administrator sign in',
  pageTitle: 'Everything you<br><em>need to know.</em>',
  introCopy: 'A simple guide to the details, directions, and answers that help every guest feel at home.',
  qaTitle: 'Common questions &amp; answers',
  addTrigger: '<span class="plus" aria-hidden="true">+</span><span>Add a question</span><span class="trigger-hint">share what you know</span>',
  showMore: 'show more',
  showLess: 'show less',
  authEyebrow: 'ADMINISTRATOR ACCESS',
  authTitle: 'Sign in to manage<br><em>your guide.</em>',
  authCopy: 'Sign in as an administrator to add, update, and remove information. Guests can continue browsing from the main page.',
  footer: ['Made for helpful hosts.', 'Keep exploring.'],
  adminBadge: 'EDITOR',
  adminAuthEyebrow: 'ADMINISTRATOR ACCESS',
  adminAuthTitle: 'Sign in to edit<br><em>your guide.</em>',
  adminAuthCopy: 'Use your administrator email and password to manage the public Q&amp;A.',
  inviteTitle: 'Create a temporary administrator account',
  adminIntroEyebrow: 'PRIVATE EDITOR',
  logout: 'Log out',
  adminIntroTitle: 'Keep the guide<br><em>up to date.</em>',
  adminIntroCopy: 'Changes made here appear on the public guide for everyone to see.',
  manageEyebrow: 'MANAGE CONTENT',
  manageTitle: 'Questions &amp; answers',
  backLink: 'view public page ↗',
  newEntry: 'NEW ENTRY',
  questionLabel: 'Question',
  answerLabel: 'Answer',
  publish: 'Publish answer <span aria-hidden="true">↗</span>'
};

const chinese = {
  mainNav: '<span class="nav-icon">⌂</span> 主頁',
  signInNav: '<span class="nav-icon">↗</span> 管理員登入',
  pageTitle: '你需要知道的<br><em>一切。</em>',
  introCopy: '這是一份簡單指南，整理每位訪客需要的資訊、方向與答案。',
  qaTitle: '常見問題與答案',
  addTrigger: '<span class="plus" aria-hidden="true">+</span><span>新增問題</span><span class="trigger-hint">分享你知道的資訊</span>',
  showMore: '顯示更多',
  showLess: '顯示較少',
  authEyebrow: '管理員登入',
  authTitle: '登入以管理<br><em>你的指南。</em>',
  authCopy: '以管理員身分登入即可新增、修改或刪除資訊。訪客可以繼續瀏覽主頁。',
  footer: ['為實用的管理員製作。', '繼續探索。'],
  adminBadge: '編輯器',
  adminAuthEyebrow: '管理員登入',
  adminAuthTitle: '登入以編輯<br><em>你的指南。</em>',
  adminAuthCopy: '使用管理員電子郵件與密碼管理公開的問答內容。',
  inviteTitle: '建立臨時管理員帳戶',
  adminIntroEyebrow: '私人編輯器',
  logout: '登出',
  adminIntroTitle: '讓指南<br><em>保持最新。</em>',
  adminIntroCopy: '在此做出的變更會出現在公開指南中，所有人都能看到。',
  manageEyebrow: '管理內容',
  manageTitle: '問題與答案',
  backLink: '查看公開頁面 ↗',
  newEntry: '新增項目',
  questionLabel: '問題',
  answerLabel: '答案',
  publish: '發布答案 <span aria-hidden="true">↗</span>'
};

const korean = {
  mainNav: '<span class="nav-icon">⌂</span> 메인 페이지',
  signInNav: '<span class="nav-icon">↗</span> 관리자 로그인',
  pageTitle: '알아야 할<br><em>모든 것.</em>',
  introCopy: '모든 손님이 편안하게 지낼 수 있도록 필요한 정보와 안내, 답변을 모은 간단한 가이드입니다.',
  qaTitle: '일반적인 질문과 답변',
  addTrigger: '<span class="plus" aria-hidden="true">+</span><span>질문 추가</span><span class="trigger-hint">알고 있는 내용을 공유하세요</span>',
  showMore: '더 보기',
  showLess: '간단히 보기',
  authEyebrow: '관리자 액세스',
  authTitle: '관리하려면 로그인<br><em>가이드를.</em>',
  authCopy: '관리자로 로그인하면 정보를 추가, 수정 또는 삭제할 수 있습니다. 방문자는 메인 페이지를 계속 볼 수 있습니다.',
  footer: ['도움이 되는 호스트를 위해 제작.', '계속 둘러보기.'],
  adminBadge: '편집기',
  adminAuthEyebrow: '관리자 액세스',
  adminAuthTitle: '편집하려면 로그인<br><em>가이드를.</em>',
  adminAuthCopy: '관리자 이메일과 비밀번호로 공개 Q&A를 관리하세요.',
  inviteTitle: '임시 관리자 계정 만들기',
  adminIntroEyebrow: '비공개 편집기',
  logout: '로그아웃',
  adminIntroTitle: '가이드를<br><em>최신으로 유지하세요.</em>',
  adminIntroCopy: '여기서 변경한 내용은 모든 사람이 보는 공개 가이드에 표시됩니다.',
  manageEyebrow: '콘텐츠 관리',
  manageTitle: '질문과 답변',
  backLink: '공개 페이지 보기 ↗',
  newEntry: '새 항목',
  questionLabel: '질문',
  answerLabel: '답변',
  publish: '답변 게시 <span aria-hidden="true">↗</span>'
};

const vietnamese = {
  mainNav: '<span class="nav-icon">⌂</span> Trang chính',
  signInNav: '<span class="nav-icon">↗</span> Đăng nhập quản trị viên',
  pageTitle: 'Mọi điều bạn<br><em>cần biết.</em>',
  introCopy: 'Hướng dẫn đơn giản về thông tin, chỉ dẫn và câu trả lời giúp mọi khách cảm thấy như ở nhà.',
  qaTitle: 'Câu hỏi và câu trả lời thường gặp',
  addTrigger: '<span class="plus" aria-hidden="true">+</span><span>Thêm câu hỏi</span><span class="trigger-hint">chia sẻ điều bạn biết</span>',
  showMore: 'xem thêm',
  showLess: 'xem ít hơn',
  authEyebrow: 'QUYỀN QUẢN TRỊ',
  authTitle: 'Đăng nhập để quản lý<br><em>hướng dẫn.</em>',
  authCopy: 'Đăng nhập với tư cách quản trị viên để thêm, cập nhật hoặc xóa thông tin. Khách vẫn có thể xem trang chính.',
  footer: ['Dành cho những người đón khách chu đáo.', 'Tiếp tục khám phá.'],
  adminBadge: 'BIÊN TẬP',
  adminAuthEyebrow: 'QUYỀN QUẢN TRỊ',
  adminAuthTitle: 'Đăng nhập để chỉnh sửa<br><em>hướng dẫn.</em>',
  adminAuthCopy: 'Dùng email và mật khẩu quản trị viên để quản lý Q&A công khai.',
  inviteTitle: 'Tạo tài khoản quản trị viên tạm thời',
  adminIntroEyebrow: 'TRÌNH BIÊN TẬP RIÊNG TƯ',
  logout: 'Đăng xuất',
  adminIntroTitle: 'Giữ hướng dẫn<br><em>luôn cập nhật.</em>',
  adminIntroCopy: 'Các thay đổi ở đây sẽ xuất hiện trên hướng dẫn công khai để mọi người xem.',
  manageEyebrow: 'QUẢN LÝ NỘI DUNG',
  manageTitle: 'Câu hỏi và câu trả lời',
  backLink: 'xem trang công khai ↗',
  newEntry: 'MỤC MỚI',
  questionLabel: 'Câu hỏi',
  answerLabel: 'Câu trả lời',
  publish: 'Đăng câu trả lời <span aria-hidden="true">↗</span>'
};

const translations = { en: english, zh: chinese, ko: korean, vi: vietnamese };
const nextLanguageLabel = { en: '中文', zh: '한국어', ko: 'Tiếng Việt', vi: 'EN' };

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.innerHTML = value;
}

function applyLanguage() {
  const copy = translations[currentLanguage];
  setText('#mainNav', copy.mainNav);
  setText('#signInNav', copy.signInNav);
  setText('#page-title', copy.pageTitle);
  setText('.intro-copy', copy.introCopy);
  setText('#qa-title', copy.qaTitle);
  setText('#addTrigger', copy.addTrigger);
  setText('#showMore span', copy.showMore);
  setText('.auth-view .eyebrow', copy.authEyebrow);
  setText('#authTitle', copy.authTitle);
  setText('.auth-copy', copy.authCopy);
  setText('.site-footer span:first-child', copy.footer[0]);
  setText('.site-footer span:last-child', copy.footer[1]);
  setText('.admin-badge', copy.adminBadge);
  setText('.admin-auth .eyebrow', copy.adminAuthEyebrow);
  setText('#adminAuthTitle', copy.adminAuthTitle);
  setText('.admin-auth > p:not(.eyebrow)', copy.adminAuthCopy);
  setText('.invite-title', copy.inviteTitle);
  setText('.admin-intro .eyebrow', copy.adminIntroEyebrow);
  setText('#adminSignOut', copy.logout);
  setText('.admin-intro h1', copy.adminIntroTitle);
  setText('.admin-intro > p:last-child', copy.adminIntroCopy);
  setText('.admin-card-heading .eyebrow', copy.manageEyebrow);
  setText('.admin-card-heading h2', copy.manageTitle);
  setText('.back-link', copy.backLink);
  setText('#adminFormMode', copy.newEntry);
  document.querySelectorAll('.admin-form .field > span').forEach((label, index) => {
    label.textContent = index === 0 ? copy.questionLabel : copy.answerLabel;
  });
  setText('#adminSubmit', copy.publish);
  if (settingsButton) {
    settingsButton.textContent = nextLanguageLabel[currentLanguage];
    settingsButton.setAttribute('aria-label', `Switch language to ${nextLanguageLabel[currentLanguage]}`);
  }
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-Hant' : currentLanguage;
  if (window.setViewerLanguage) window.setViewerLanguage(currentLanguage);
  if (window.setAdminLanguage) window.setAdminLanguage(currentLanguage);
}

if (settingsButton) {
  settingsButton.addEventListener('click', () => {
    const languages = Object.keys(translations);
    currentLanguage = languages[(languages.indexOf(currentLanguage) + 1) % languages.length];
    applyLanguage();
  });
}
