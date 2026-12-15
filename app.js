(() => {
  'use strict';

  // Storage Keys
  const STORAGE_MSGS = 'quickreply_messages_v1';
  const STORAGE_INIT = 'quickreply_initialized_v1';
  const STORAGE_RECENT_EMOJIS = 'quickreply_recent_emojis_v1';
  const STORAGE_SETTINGS = 'fastmsg_settings_v1';
  const DEFAULT_OPEN_SHORTCUT = 'Ctrl+Alt+F';
  const HAS_DEVICE_MEDIA_API = Boolean(window.__FASTMSG_EXE__ || window.FastMsgAndroid);
  const IS_ANDROID_IME = Boolean(window.FastMsgAndroid && window.location.search.indexOf('ime=1') !== -1);
  if (IS_ANDROID_IME) {
    document.documentElement.classList.add('ime-mode');
  }

  // IndexedDB Config (for user-uploaded GIFs, stickers, and images)
  const DB_NAME = 'quickreply_media_db';
  const DB_VERSION = 1;
  const DB_STORE = 'media';

  // Curated 100% offline emoji set with search keywords
  const EMOJI_DATA = [
    {
      id: 'smileys',
      label: 'Smileys',
      items: [
        ['😀', 'grin smile happy'],
        ['😃', 'smile happy joy'],
        ['😄', 'laugh happy smile'],
        ['😁', 'grin beam teeth'],
        ['😆', 'laugh squint haha'],
        ['😅', 'sweat nervous laugh'],
        ['😂', 'laugh cry lol tears'],
        ['🤣', 'rofl laugh floor'],
        ['🥲', 'smile tear bittersweet'],
        ['😊', 'blush smile warm'],
        ['😇', 'angel innocent halo'],
        ['🙂', 'slight smile ok'],
        ['🙃', 'upside down silly'],
        ['😉', 'wink'],
        ['😌', 'relieved calm'],
        ['😍', 'love heart eyes'],
        ['🥰', 'love hearts adore'],
        ['😘', 'kiss love'],
        ['😗', 'kiss'],
        ['😙', 'kiss smile'],
        ['😚', 'kiss blush'],
        ['😋', 'yum delicious'],
        ['😛', 'tongue playful'],
        ['😜', 'wink tongue crazy'],
        ['🤪', 'zany goofy'],
        ['😝', 'squint tongue'],
        ['🤑', 'money rich dollar'],
        ['🤗', 'hug warm'],
        ['🤭', 'giggle oops'],
        ['🤫', 'shh quiet secret'],
        ['🤔', 'think hmm wonder'],
        ['🫡', 'salute yes sir'],
        ['🤐', 'zipper quiet mouth'],
        ['🤨', 'raised eyebrow skeptical'],
        ['😐', 'neutral meh'],
        ['😑', 'blank expressionless'],
        ['😶', 'no mouth silent'],
        ['😏', 'smirk'],
        ['😒', 'unamused side eye'],
        ['🙄', 'eyeroll'],
        ['😬', 'grimace awkward'],
        ['😮‍💨', 'exhale sigh relief'],
        ['🤥', 'lying pinocchio'],
        ['😔', 'pensive sad'],
        ['😪', 'sleepy'],
        ['🤤', 'drool'],
        ['😴', 'sleep tired zzz'],
        ['😷', 'mask sick'],
        ['🤒', 'sick ill fever'],
        ['🤕', 'hurt bandage'],
        ['🤢', 'nausea sick'],
        ['🤮', 'vomit puke'],
        ['🤧', 'sneeze tissue'],
        ['🥵', 'hot sweat heat'],
        ['🥶', 'cold freezing'],
        ['🥴', 'woozy dizzy'],
        ['😵', 'dizzy knocked'],
        ['🤯', 'mind blown explode'],
        ['🤠', 'cowboy yeehaw'],
        ['🥳', 'party celebrate birthday'],
        ['🥸', 'disguise glasses'],
        ['😎', 'cool sunglasses'],
        ['🤓', 'nerd smart glasses'],
        ['🧐', 'monocle inspect'],
        ['😕', 'confused'],
        ['😟', 'worried'],
        ['🙁', 'frown sad'],
        ['😮', 'wow surprised'],
        ['😯', 'hushed surprised'],
        ['😲', 'astonished shocked'],
        ['😳', 'flushed embarrassed'],
        ['🥺', 'pleading please puppy'],
        ['🥹', 'holding back tears'],
        ['😦', 'frowning open'],
        ['😧', 'anguished'],
        ['😨', 'fearful scared'],
        ['😰', 'anxious sweat'],
        ['😥', 'sad relieved'],
        ['😢', 'cry sad tear'],
        ['😭', 'sob cry loud'],
        ['😱', 'scream shock'],
        ['😖', 'confounded'],
        ['😣', 'persevere'],
        ['😞', 'disappointed'],
        ['😓', 'downcast sweat'],
        ['😩', 'weary tired'],
        ['😫', 'tired frustrated'],
        ['🥱', 'yawn sleepy'],
        ['😤', 'huff angry'],
        ['😡', 'angry rage'],
        ['😠', 'angry mad'],
        ['🤬', 'cursing mad'],
        ['😈', 'devil mischievous'],
        ['💀', 'skull dead lol'],
        ['💩', 'poop'],
        ['🤡', 'clown'],
        ['👻', 'ghost boo'],
        ['👽', 'alien ufo'],
        ['🤖', 'robot bot']
      ]
    },
    {
      id: 'gestures',
      label: 'Gestures',
      items: [
        ['👋', 'wave hi hello bye'],
        ['🤚', 'raised back hand'],
        ['🖐️', 'hand five stop'],
        ['✋', 'raised hand stop'],
        ['🖖', 'vulcan spock'],
        ['👌', 'ok perfect'],
        ['🤌', 'pinched fingers'],
        ['🤏', 'pinch tiny small'],
        ['✌️', 'peace victory two'],
        ['🤞', 'fingers crossed luck'],
        ['🫰', 'finger heart snap'],
        ['🤟', 'love you rock'],
        ['🤘', 'rock on'],
        ['🤙', 'call me shaka'],
        ['👈', 'point left'],
        ['👉', 'point right'],
        ['👆', 'point up'],
        ['🖕', 'middle finger'],
        ['👇', 'point down'],
        ['☝️', 'point up one'],
        ['👍', 'thumbs up yes good ok'],
        ['👎', 'thumbs down no bad'],
        ['✊', 'fist power'],
        ['👊', 'punch bump'],
        ['🤛', 'left fist bump'],
        ['🤜', 'right fist bump'],
        ['👏', 'clap applause bravo'],
        ['🙌', 'raise hands hooray'],
        ['🫶', 'heart hands love'],
        ['👐', 'open hands'],
        ['🤲', 'palms up'],
        ['🤝', 'handshake deal agree'],
        ['🙏', 'please thanks pray namaste'],
        ['✍️', 'write note'],
        ['💅', 'nail polish slay'],
        ['🤳', 'selfie'],
        ['💪', 'strong muscle flex'],
        ['👀', 'eyes look see'],
        ['🧠', 'brain smart think'],
        ['🗣️', 'speak talk']
      ]
    },
    {
      id: 'hearts',
      label: 'Hearts',
      items: [
        ['❤️', 'red heart love'],
        ['🩷', 'pink heart love'],
        ['🧡', 'orange heart'],
        ['💛', 'yellow heart'],
        ['💚', 'green heart'],
        ['🩵', 'light blue heart'],
        ['💙', 'blue heart'],
        ['💜', 'purple heart'],
        ['🖤', 'black heart'],
        ['🩶', 'grey heart'],
        ['🤍', 'white heart'],
        ['🤎', 'brown heart'],
        ['💔', 'broken heart'],
        ['❤️‍🔥', 'heart fire passion'],
        ['❣️', 'heart exclamation'],
        ['💕', 'two hearts'],
        ['💞', 'revolving hearts'],
        ['💓', 'beating heart'],
        ['💗', 'growing heart'],
        ['💖', 'sparkling heart'],
        ['💘', 'cupid arrow heart'],
        ['💝', 'gift ribbon heart'],
        ['💟', 'heart decoration'],
        ['💌', 'love letter'],
        ['💋', 'kiss lips'],
        ['💯', '100 hundred perfect'],
        ['💐', 'bouquet flowers'],
        ['🌹', 'rose flower'],
        ['🌸', 'cherry blossom'],
        ['🌻', 'sunflower']
      ]
    },
    {
      id: 'symbols',
      label: 'Work & Tech',
      items: [
        ['✅', 'check done yes complete'],
        ['☑️', 'checkbox done'],
        ['✔️', 'check mark'],
        ['❌', 'cross no wrong cancel'],
        ['❎', 'cross mark'],
        ['⚠️', 'warning alert'],
        ['🚫', 'prohibited stop no'],
        ['❗', 'exclamation important'],
        ['❓', 'question'],
        ['‼️', 'double exclamation'],
        ['💡', 'idea tip bulb'],
        ['📌', 'pin reminder'],
        ['📍', 'location pin map'],
        ['📎', 'paperclip attach'],
        ['📝', 'memo note edit'],
        ['✏️', 'pencil edit'],
        ['📅', 'calendar date schedule'],
        ['📆', 'tear off calendar'],
        ['⏰', 'alarm clock time'],
        ['⏱️', 'stopwatch timer'],
        ['⏳', 'hourglass wait loading'],
        ['🔒', 'lock private secure'],
        ['🔓', 'unlock open'],
        ['🔑', 'key access'],
        ['🔗', 'link url'],
        ['📁', 'folder file'],
        ['📂', 'open folder'],
        ['📄', 'document page'],
        ['📊', 'chart stats'],
        ['📈', 'chart up growth'],
        ['📉', 'chart down'],
        ['💻', 'laptop computer work'],
        ['🖥️', 'desktop monitor pc'],
        ['⌨️', 'keyboard'],
        ['🖱️', 'mouse'],
        ['📱', 'phone mobile'],
        ['📧', 'email mail'],
        ['📩', 'inbox envelope'],
        ['📞', 'call phone'],
        ['🔔', 'bell notification'],
        ['🔕', 'mute bell'],
        ['🔍', 'search magnifier'],
        ['⚙️', 'settings gear'],
        ['🛠️', 'tools fix build'],
        ['💰', 'money bag'],
        ['💵', 'dollar cash'],
        ['💳', 'credit card pay'],
        ['📦', 'package box']
      ]
    },
    {
      id: 'food',
      label: 'Food & Drink',
      items: [
        ['☕', 'coffee tea break'],
        ['🍵', 'tea green matcha'],
        ['🧋', 'boba bubble tea'],
        ['🥤', 'soda drink cup'],
        ['🍺', 'beer cheers'],
        ['🍻', 'beers cheers'],
        ['🥂', 'champagne toast'],
        ['🍷', 'wine'],
        ['🍕', 'pizza food'],
        ['🍔', 'burger'],
        ['🍟', 'fries'],
        ['🌭', 'hotdog'],
        ['🌮', 'taco'],
        ['🍜', 'noodles ramen'],
        ['🍣', 'sushi'],
        ['🍩', 'donut'],
        ['🍪', 'cookie'],
        ['🎂', 'birthday cake'],
        ['🍰', 'cake slice'],
        ['🍫', 'chocolate'],
        ['🍦', 'ice cream'],
        ['🍎', 'apple'],
        ['🍌', 'banana'],
        ['🍉', 'watermelon'],
        ['🍓', 'strawberry'],
        ['🥭', 'mango']
      ]
    },
    {
      id: 'nature',
      label: 'Nature & Travel',
      items: [
        ['🐶', 'dog puppy'],
        ['🐱', 'cat kitty'],
        ['🦊', 'fox'],
        ['🐻', 'bear'],
        ['🐼', 'panda'],
        ['🦁', 'lion'],
        ['🐸', 'frog'],
        ['🦋', 'butterfly'],
        ['🐝', 'bee'],
        ['🐢', 'turtle'],
        ['🐬', 'dolphin'],
        ['🌸', 'flower'],
        ['🌿', 'leaf herb'],
        ['🍀', 'clover luck'],
        ['🌳', 'tree'],
        ['🌍', 'earth globe world'],
        ['✈️', 'plane flight travel'],
        ['🚗', 'car drive'],
        ['🚕', 'taxi'],
        ['🏠', 'home house'],
        ['🏢', 'office building'],
        ['🏖️', 'beach vacation'],
        ['🏔️', 'mountain'],
        ['☀️', 'sun sunny'],
        ['🌙', 'moon night'],
        ['⭐', 'star favorite'],
        ['🌟', 'glowing star'],
        ['🌈', 'rainbow'],
        ['🌧️', 'rain'],
        ['❄️', 'snow cold']
      ]
    },
    {
      id: 'celebration',
      label: 'Vibes & Flair',
      items: [
        ['🔥', 'fire lit hot'],
        ['✨', 'sparkles magic clean'],
        ['💫', 'dizzy star'],
        ['💥', 'boom collision'],
        ['🎉', 'party confetti tada'],
        ['🎊', 'confetti ball'],
        ['🎈', 'balloon'],
        ['🎁', 'gift present'],
        ['🏆', 'trophy win winner'],
        ['🥇', 'gold first medal'],
        ['🥈', 'silver medal'],
        ['🥉', 'bronze medal'],
        ['🎯', 'target bullseye goal'],
        ['🚀', 'rocket launch fast'],
        ['⚡', 'lightning fast zap'],
        ['💎', 'gem diamond'],
        ['👑', 'crown king queen'],
        ['🎵', 'music note'],
        ['🎶', 'music notes'],
        ['🎮', 'game controller'],
        ['🎬', 'movie clapper'],
        ['📸', 'camera photo'],
        ['🏁', 'finish flag'],
        ['♻️', 'recycle']
      ]
    }
  ];

  // App State
  let activeTab = 'messages';
  let messages = [];
  let editingMsgId = null;
  let mediaFilter = 'all';
  let emojiCat = 'all';
  let dbInstance = null;
  let activeObjectUrls = [];
  let toastTimer = null;
  let isInternalMediaDrag = false;

  // DOM References
  const tabBtns = document.querySelectorAll('.tab-btn');
  const panels = {
    messages: document.getElementById('panel-messages'),
    media: document.getElementById('panel-media'),
    emojis: document.getElementById('panel-emojis')
  };
  const countMessagesEl = document.getElementById('count-messages');
  const countMediaEl = document.getElementById('count-media');

  const msgSearchEl = document.getElementById('msg-search');
  const btnAddMsg = document.getElementById('btn-add-msg');
  const msgComposer = document.getElementById('msg-composer');
  const msgTitleInput = document.getElementById('msg-title-input');
  const msgBodyInput = document.getElementById('msg-body-input');
  const btnCancelMsg = document.getElementById('btn-cancel-msg');
  const btnSaveMsg = document.getElementById('btn-save-msg');
  const msgListEl = document.getElementById('msg-list');

  const mediaFilterBtns = document.querySelectorAll('[data-media-filter]');
  const btnUploadMedia = document.getElementById('btn-upload-media');
  const mediaUploadInput = document.getElementById('media-upload-input');
  const btnPickFolder = document.getElementById('btn-pick-folder');
  const mediaFolderInput = document.getElementById('media-folder-input');
  const mediaDropZone = document.getElementById('media-drop-zone');
  const mediaGridEl = document.getElementById('media-grid');

  const emojiSearchEl = document.getElementById('emoji-search');
  const emojiCatsEl = document.getElementById('emoji-cats');
  const emojiContainerEl = document.getElementById('emoji-container');

  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const importInput = document.getElementById('import-input');
  const mobileQuickBtn = document.getElementById('mobile-quick-btn');
  const btnSettings = document.getElementById('btn-settings');
  const settingsModal = document.getElementById('settings-modal');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const themeChoiceBtns = document.querySelectorAll('[data-theme-choice]');
  const optMobileFab = document.getElementById('opt-mobile-fab');
  const inputOpenShortcut = document.getElementById('input-open-shortcut');
  const btnResetShortcuts = document.getElementById('btn-reset-shortcuts');
  const appShellEl = document.querySelector('.app-shell');
  const toastEl = document.getElementById('toast');

  let settings = {
    theme: 'default',
    mobileFab: false,
    openShortcut: DEFAULT_OPEN_SHORTCUT
  };
  let vvListenerBound = false;

  // --- Utilities ---
  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
      toastTimer = null;
    }, 2000);
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // --- Tab Switching (with Memory Cleanup for Media) ---
  function revokeMediaUrls() {
    for (let i = 0; i < activeObjectUrls.length; i++) {
      URL.revokeObjectURL(activeObjectUrls[i]);
    }
    activeObjectUrls = [];
  }

  function switchTab(nextTab) {
    if (activeTab === nextTab) return;

    // Release decoded GIF/sticker URLs & DOM nodes when leaving media tab to keep RAM/CPU near zero
    if (activeTab === 'media') {
      mediaGridEl.textContent = '';
      revokeMediaUrls();
    }

    activeTab = nextTab;
    tabBtns.forEach((btn) => {
      const isTarget = btn.dataset.tab === nextTab;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    Object.keys(panels).forEach((key) => {
      panels[key].hidden = key !== nextTab;
      panels[key].classList.toggle('active', key === nextTab);
    });

    if (nextTab === 'media') {
      renderMediaGrid();
    } else if (nextTab === 'emojis' && emojiContainerEl.childElementCount === 0) {
      renderEmojiCategories();
      renderEmojis();
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // --- Option 1: Saved Messages ---
  function loadMessages() {
    try {
      const raw = localStorage.getItem(STORAGE_MSGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          messages = parsed;
        }
      } else if (window.__FASTMSG_SEED__ && Array.isArray(window.__FASTMSG_SEED__.messages)) {
        messages = window.__FASTMSG_SEED__.messages;
        saveMessages();
      } else if (!localStorage.getItem(STORAGE_INIT)) {
        const now = Date.now();
        messages = [
          {
            id: uid(),
            title: 'Quick Greeting',
            body: 'Hey! Got your message — give me a few minutes and I will get back to you.',
            pinned: true,
            updatedAt: now
          },
          {
            id: uid(),
            title: 'In a Meeting',
            body: 'Currently in a meeting. Will reply as soon as I am free!',
            pinned: false,
            updatedAt: now - 1000
          }
        ];
        saveMessages();
        localStorage.setItem(STORAGE_INIT, '1');
      }
    } catch (_) {
      messages = [];
    }
    updateMessageCount();
  }

  function saveMessages() {
    try {
      localStorage.setItem(STORAGE_MSGS, JSON.stringify(messages));
      localStorage.setItem(STORAGE_INIT, '1');
    } catch (_) {
      showToast('Could not save to local storage');
    }
    updateMessageCount();
  }

  function updateMessageCount() {
    countMessagesEl.textContent = String(messages.length);
  }

  function openComposer(msg) {
    if (msg) {
      editingMsgId = msg.id;
      msgTitleInput.value = msg.title || '';
      msgBodyInput.value = msg.body || '';
      btnSaveMsg.textContent = 'Update Message';
    } else {
      editingMsgId = null;
      msgTitleInput.value = '';
      msgBodyInput.value = '';
      btnSaveMsg.textContent = 'Save Message';
    }
    msgComposer.hidden = false;
    msgBodyInput.focus();
  }

  function closeComposer() {
    editingMsgId = null;
    msgComposer.reset();
    msgComposer.hidden = true;
  }

  function renderMessages() {
    const query = msgSearchEl.value.trim().toLowerCase();
    const sorted = messages
      .filter((m) => {
        if (!query) return true;
        return (
          (m.title && m.title.toLowerCase().includes(query)) ||
          (m.body && m.body.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });

    msgListEl.textContent = '';

    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = query
        ? '<p>No saved messages match your search.</p>'
        : '<p>No saved messages yet. Click <strong>+ New</strong> above to save your first quick response.</p>';
      msgListEl.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < sorted.length; i++) {
      const m = sorted[i];
      const card = document.createElement('div');
      card.className = 'msg-card' + (m.pinned ? ' pinned' : '');
      card.dataset.id = m.id;
      card.title = 'Click to copy message';

      const main = document.createElement('div');
      main.className = 'msg-main';

      if (m.title) {
        const titleEl = document.createElement('div');
        titleEl.className = 'msg-title';
        titleEl.textContent = (m.pinned ? '★ ' : '') + m.title;
        main.appendChild(titleEl);
      }

      const bodyEl = document.createElement('p');
      bodyEl.className = 'msg-text';
      bodyEl.textContent = m.body;
      main.appendChild(bodyEl);

      const actions = document.createElement('div');
      actions.className = 'msg-actions';

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = 'card-icon-btn' + (m.pinned ? ' active-pin' : '');
      pinBtn.dataset.action = 'pin';
      pinBtn.title = m.pinned ? 'Unpin' : 'Pin to top';
      pinBtn.setAttribute('aria-label', pinBtn.title);
      pinBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="' +
        (m.pinned ? 'currentColor' : 'none') +
        '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'card-icon-btn';
      editBtn.dataset.action = 'edit';
      editBtn.title = 'Edit message';
      editBtn.setAttribute('aria-label', 'Edit message');
      editBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'card-icon-btn danger';
      delBtn.dataset.action = 'delete';
      delBtn.title = 'Delete message';
      delBtn.setAttribute('aria-label', 'Delete message');
      delBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';

      actions.appendChild(pinBtn);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      card.appendChild(main);
      card.appendChild(actions);
      frag.appendChild(card);
    }

    msgListEl.appendChild(frag);
  }

  btnAddMsg.addEventListener('click', () => {
    if (!msgComposer.hidden && !editingMsgId) {
      closeComposer();
    } else {
      openComposer(null);
    }
  });

  btnCancelMsg.addEventListener('click', closeComposer);

  msgComposer.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = msgTitleInput.value.trim();
    const body = msgBodyInput.value.trim();
    if (!body) return;

    if (editingMsgId) {
      const idx = messages.findIndex((m) => m.id === editingMsgId);
      if (idx !== -1) {
        messages[idx].title = title;
        messages[idx].body = body;
        messages[idx].updatedAt = Date.now();
      }
      showToast('Message updated');
    } else {
      messages.unshift({
        id: uid(),
        title,
        body,
        pinned: false,
        updatedAt: Date.now()
      });
      showToast('Message saved');
    }

    saveMessages();
    closeComposer();
    renderMessages();
  });

  msgBodyInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      msgComposer.requestSubmit();
    } else if (e.key === 'Escape') {
      closeComposer();
    }
  });

  msgSearchEl.addEventListener('input', renderMessages);

  msgListEl.addEventListener('click', async (e) => {
    const card = e.target.closest('.msg-card');
    if (!card) return;
    const id = card.dataset.id;
    const actionBtn = e.target.closest('[data-action]');

    if (actionBtn) {
      e.stopPropagation();
      const action = actionBtn.dataset.action;
      const idx = messages.findIndex((m) => m.id === id);
      if (idx === -1) return;

      if (action === 'pin') {
        messages[idx].pinned = !messages[idx].pinned;
        saveMessages();
        renderMessages();
      } else if (action === 'edit') {
        openComposer(messages[idx]);
      } else if (action === 'delete') {
        messages.splice(idx, 1);
        saveMessages();
        renderMessages();
        showToast('Message deleted');
      }
      return;
    }

    const msg = messages.find((m) => m.id === id);
    if (!msg) return;
    if (IS_ANDROID_IME) {
      window.FastMsgAndroid.insertText(msg.body);
      return;
    }
    const ok = await copyText(msg.body);
    showToast(ok ? 'Message copied!' : 'Copy blocked by browser');
  });

  // --- Option 2: GIFs & Stickers (IndexedDB) ---
  function openMediaDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        dbInstance = req.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error || new Error('Failed to open media DB'));
    });
  }

  let cachedDeviceMedia = null;

  async function getDeviceMedia(forceRefresh) {
    if (!HAS_DEVICE_MEDIA_API) return [];
    if (cachedDeviceMedia && !forceRefresh) return cachedDeviceMedia;
    try {
      const res = await fetch('/api/device-media');
      if (!res.ok) return [];
      const list = await res.json();
      if (!Array.isArray(list)) return [];
      cachedDeviceMedia = list.map((d, idx) => ({
        id: d.id,
        name: d.name,
        kind: d.kind,
        mime: d.mime,
        isDevice: true,
        url: '/api/device-media-file?id=' + encodeURIComponent(d.id),
        createdAt: -idx
      }));
      return cachedDeviceMedia;
    } catch (_) {
      return [];
    }
  }

  async function updateMediaCount() {
    let dbCount = 0;
    try {
      const db = await openMediaDB();
      dbCount = await new Promise((resolve) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).count();
        req.onsuccess = () => resolve(req.result || 0);
        req.onerror = () => resolve(0);
      });
    } catch (_) {}
    const deviceList = await getDeviceMedia(false);
    countMediaEl.textContent = String(dbCount + deviceList.length);
  }

  async function getAllMedia() {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function addMediaFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    const validFiles = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const nameLower = (f.name || '').toLowerCase();
      const isImg =
        (f.type && f.type.startsWith('image/')) ||
        /\.(gif|png|webp|jpg|jpeg|svg)$/.test(nameLower);
      if (isImg) validFiles.push(f);
    }

    if (validFiles.length === 0) {
      showToast('Please select image, GIF, or sticker files');
      return;
    }

    try {
      const db = await openMediaDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        const store = tx.objectStore(DB_STORE);
        const now = Date.now();
        for (let i = 0; i < validFiles.length; i++) {
          const f = validFiles[i];
          const isGif = f.type === 'image/gif' || /\.gif$/i.test(f.name);
          store.put({
            id: uid(),
            name: f.name || (isGif ? 'animation.gif' : 'sticker.png'),
            mime: f.type || (isGif ? 'image/gif' : 'image/png'),
            kind: isGif ? 'gif' : 'sticker',
            size: f.size || 0,
            createdAt: now + i,
            blob: f
          });
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });

      await updateMediaCount();
      if (activeTab === 'media') {
        await renderMediaGrid();
      }
      showToast(
        validFiles.length === 1
          ? 'Added 1 file locally'
          : 'Added ' + validFiles.length + ' files locally'
      );
    } catch (_) {
      showToast('Could not save media locally');
    }
  }

  async function deleteMediaItem(id) {
    try {
      const db = await openMediaDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      await updateMediaCount();
      await renderMediaGrid();
      showToast('Item removed');
    } catch (_) {
      showToast('Delete failed');
    }
  }

  function blobToPngBlob(blob) {
    if (blob.type === 'image/png') return Promise.resolve(blob);
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 256;
        canvas.height = img.naturalHeight || 256;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        canvas.toBlob((out) => {
          if (out) resolve(out);
          else reject(new Error('PNG conversion failed'));
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Image load failed'));
      };
      img.src = url;
    });
  }

  function insertMediaInAndroidIme(item) {
    if (item.isDevice && typeof window.FastMsgAndroid.insertDeviceMedia === 'function') {
      window.FastMsgAndroid.insertDeviceMedia(item.id, item.name, item.mime || 'image/jpeg');
      return;
    }
    if (item.blob && typeof window.FastMsgAndroid.insertMediaBase64 === 'function') {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        const comma = res.indexOf(',');
        const b64 = comma >= 0 ? res.slice(comma + 1) : res;
        window.FastMsgAndroid.insertMediaBase64(item.name || 'sticker.png', item.mime || 'image/png', b64);
      };
      reader.readAsDataURL(item.blob);
    }
  }

  async function copyMediaToClipboard(item) {
    if (IS_ANDROID_IME) {
      insertMediaInAndroidIme(item);
      return;
    }
    if (!navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof ClipboardItem === 'undefined') {
      showToast('Direct image copy unsupported here — drag & drop or download');
      return;
    }

    let blob = item.blob;
    if (!blob && item.url) {
      try {
        const res = await fetch(item.url);
        if (!res.ok) throw new Error('Fetch failed');
        blob = await res.blob();
      } catch (_) {
        showToast('Could not load image file');
        return;
      }
    }
    if (!blob) return;

    if (item.kind === 'gif') {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/gif': blob })]);
        showToast('GIF copied to clipboard!');
        return;
      } catch (_) {
        // Fallback: copy first frame as PNG if browser restricts image/gif in ClipboardItem
        try {
          const pngBlob = await blobToPngBlob(blob);
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
          showToast('Copied frame (drag or download for animated GIF)');
          return;
        } catch (_) {
          showToast('Use Download or Drag to share this GIF');
          return;
        }
      }
    }

    try {
      const pngBlob = await blobToPngBlob(blob);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      showToast('Sticker copied to clipboard!');
    } catch (_) {
      showToast('Copy blocked — try Drag or Download');
    }
  }

  async function renderMediaGrid() {
    mediaGridEl.textContent = '';
    revokeMediaUrls();

    let uploaded = [];
    try {
      uploaded = await getAllMedia();
    } catch (_) {
      uploaded = [];
    }

    const deviceItems = await getDeviceMedia(true);
    const items = uploaded
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .concat(deviceItems);

    const filtered = items.filter((item) => mediaFilter === 'all' || item.kind === mediaFilter);
    countMediaEl.textContent = String(items.length);

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.style.gridColumn = '1 / -1';
      empty.innerHTML =
        '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="M21 15l-5-5L5 21"></path></svg>' +
        '<p>No GIFs or pictures found.<br>Drop files here or click <strong>Upload</strong> to add from your computer.</p>';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.textContent = 'Upload GIFs / Pictures';
      btn.addEventListener('click', () => mediaUploadInput.click());
      empty.appendChild(btn);
      mediaGridEl.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < filtered.length; i++) {
      const item = filtered[i];
      let url = item.url;
      if (!url && item.blob) {
        url = URL.createObjectURL(item.blob);
        activeObjectUrls.push(url);
      }
      if (!url) continue;

      const card = document.createElement('div');
      card.className = 'media-card';
      card.dataset.id = item.id;
      card.title = 'Click to copy "' + item.name + '"';

      const badge = document.createElement('span');
      badge.className = 'media-badge';
      badge.textContent = item.kind === 'gif' ? 'GIF' : 'Image';

      const actions = document.createElement('div');
      actions.className = 'media-card-actions';

      const dlBtn = document.createElement('a');
      dlBtn.className = 'media-mini-btn';
      dlBtn.href = url;
      dlBtn.download = item.name;
      dlBtn.title = 'Save file';
      dlBtn.setAttribute('aria-label', 'Save file');
      dlBtn.innerHTML =
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>';

      actions.appendChild(dlBtn);

      if (!item.isDevice) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'media-mini-btn danger';
        delBtn.dataset.mediaDelete = item.id;
        delBtn.title = 'Delete';
        delBtn.setAttribute('aria-label', 'Delete');
        delBtn.innerHTML =
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        actions.appendChild(delBtn);
      }

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'media-thumb-wrap';

      const img = document.createElement('img');
      img.className = 'media-thumb';
      img.src = url;
      img.alt = item.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      thumbWrap.appendChild(img);

      const meta = document.createElement('div');
      meta.className = 'media-meta';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'media-name';
      nameSpan.textContent = item.name;
      meta.appendChild(nameSpan);

      card.appendChild(badge);
      card.appendChild(actions);
      card.appendChild(thumbWrap);
      card.appendChild(meta);

      // Attach click handler cleanly without storing item references in global scope beyond DOM
      card.addEventListener('click', (ev) => {
        if (ev.target.closest('a') || ev.target.closest('[data-media-delete]')) return;
        copyMediaToClipboard(item);
      });

      frag.appendChild(card);
    }

    mediaGridEl.appendChild(frag);
  }

  mediaGridEl.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-media-delete]');
    if (!delBtn) return;
    e.stopPropagation();
    deleteMediaItem(delBtn.dataset.mediaDelete);
  });

  mediaFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mediaFilter = btn.dataset.mediaFilter;
      mediaFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderMediaGrid();
    });
  });

  btnUploadMedia.addEventListener('click', () => mediaUploadInput.click());

  mediaUploadInput.addEventListener('change', (e) => {
    addMediaFiles(e.target.files);
    mediaUploadInput.value = '';
  });

  if (btnPickFolder && mediaFolderInput) {
    if (HAS_DEVICE_MEDIA_API) {
      btnPickFolder.hidden = true;
    }
    btnPickFolder.addEventListener('click', () => mediaFolderInput.click());
    mediaFolderInput.addEventListener('change', (e) => {
      addMediaFiles(e.target.files);
      mediaFolderInput.value = '';
    });
  }

  mediaGridEl.addEventListener('dragstart', () => {
    isInternalMediaDrag = true;
  });

  document.addEventListener('dragend', () => {
    isInternalMediaDrag = false;
    mediaDropZone.classList.remove('drag-over');
  });

  mediaDropZone.addEventListener('dragover', (e) => {
    if (isInternalMediaDrag) return;
    const types = e.dataTransfer && e.dataTransfer.types ? Array.from(e.dataTransfer.types) : [];
    if (!types.includes('Files')) return;
    e.preventDefault();
    mediaDropZone.classList.add('drag-over');
  });

  mediaDropZone.addEventListener('dragleave', (e) => {
    if (!mediaDropZone.contains(e.relatedTarget)) {
      mediaDropZone.classList.remove('drag-over');
    }
  });

  mediaDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    mediaDropZone.classList.remove('drag-over');
    if (isInternalMediaDrag) {
      isInternalMediaDrag = false;
      return;
    }
    const types = e.dataTransfer && e.dataTransfer.types ? Array.from(e.dataTransfer.types) : [];
    if (!types.includes('Files')) return;
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addMediaFiles(e.dataTransfer.files);
    }
  });

  // --- Option 3: Emojis ---
  function getRecentEmojis() {
    try {
      const raw = localStorage.getItem(STORAGE_RECENT_EMOJIS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function pushRecentEmoji(char) {
    const recent = getRecentEmojis().filter((c) => c !== char);
    recent.unshift(char);
    if (recent.length > 16) recent.length = 16;
    try {
      localStorage.setItem(STORAGE_RECENT_EMOJIS, JSON.stringify(recent));
    } catch (_) {}
  }

  function renderEmojiCategories() {
    emojiCatsEl.textContent = '';
    const cats = [{ id: 'all', label: 'All' }].concat(
      EMOJI_DATA.map((c) => ({ id: c.id, label: c.label }))
    );

    const frag = document.createDocumentFragment();
    for (let i = 0; i < cats.length; i++) {
      const c = cats[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (emojiCat === c.id ? ' active' : '');
      btn.dataset.emojiCat = c.id;
      btn.textContent = c.label;
      frag.appendChild(btn);
    }
    emojiCatsEl.appendChild(frag);
  }

  function buildEmojiSection(title, chars) {
    const sec = document.createElement('div');
    const h = document.createElement('h3');
    h.className = 'emoji-section-title';
    h.textContent = title;
    const grid = document.createElement('div');
    grid.className = 'emoji-grid';

    for (let i = 0; i < chars.length; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-btn';
      btn.dataset.emoji = chars[i];
      btn.textContent = chars[i];
      grid.appendChild(btn);
    }
    sec.appendChild(h);
    sec.appendChild(grid);
    return sec;
  }

  function renderEmojis() {
    const query = emojiSearchEl.value.trim().toLowerCase();
    emojiContainerEl.textContent = '';
    const frag = document.createDocumentFragment();

    if (!query && emojiCat === 'all') {
      const recent = getRecentEmojis();
      if (recent.length > 0) {
        frag.appendChild(buildEmojiSection('Recent', recent));
      }
    }

    let renderedCount = 0;
    for (let i = 0; i < EMOJI_DATA.length; i++) {
      const cat = EMOJI_DATA[i];
      if (emojiCat !== 'all' && cat.id !== emojiCat) continue;

      const matched = [];
      for (let j = 0; j < cat.items.length; j++) {
        const [char, kw] = cat.items[j];
        if (!query || kw.includes(query) || char === query) {
          matched.push(char);
        }
      }

      if (matched.length > 0) {
        frag.appendChild(buildEmojiSection(cat.label, matched));
        renderedCount += matched.length;
      }
    }

    if (renderedCount === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = '<p>No matching emojis found.</p>';
      frag.appendChild(empty);
    }

    emojiContainerEl.appendChild(frag);
  }

  emojiCatsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-emoji-cat]');
    if (!btn) return;
    emojiCat = btn.dataset.emojiCat;
    renderEmojiCategories();
    renderEmojis();
  });

  emojiSearchEl.addEventListener('input', renderEmojis);

  emojiContainerEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('.emoji-btn');
    if (!btn) return;
    const ch = btn.dataset.emoji;
    pushRecentEmoji(ch);
    if (!emojiSearchEl.value.trim() && emojiCat === 'all') {
      renderEmojis();
    }
    if (IS_ANDROID_IME) {
      window.FastMsgAndroid.insertText(ch);
      return;
    }
    const ok = await copyText(ch);
    showToast(ok ? 'Copied ' + ch : 'Copy blocked');
  });

  // --- Backup Export & Import (Messages JSON) ---
  btnExport.addEventListener('click', () => {
    const payload = JSON.stringify({ version: 1, messages }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fast-msg-messages-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup exported');
  });

  btnImport.addEventListener('click', () => importInput.click());

  importInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    importInput.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const list = Array.isArray(parsed) ? parsed : parsed.messages;
        if (!Array.isArray(list)) throw new Error('Invalid format');
        const existingBodies = new Set(messages.map((m) => m.body));
        let added = 0;
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          if (item && typeof item.body === 'string' && item.body.trim() && !existingBodies.has(item.body)) {
            messages.push({
              id: uid(),
              title: typeof item.title === 'string' ? item.title.slice(0, 60) : '',
              body: item.body,
              pinned: Boolean(item.pinned),
              updatedAt: Date.now()
            });
            existingBodies.add(item.body);
            added++;
          }
        }
        saveMessages();
        renderMessages();
        showToast('Imported ' + added + ' message(s)');
      } catch (_) {
        showToast('Invalid backup JSON file');
      }
    };
    reader.readAsText(file);
  });

  // --- Settings: Dark Theme, Mobile Quick-Open, Single Open-App Shortcut, Download PC File ---
  function loadSettings() {
    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    settings = {
      theme: 'default',
      mobileFab: Boolean(isCoarse),
      openShortcut: DEFAULT_OPEN_SHORTCUT
    };
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (parsed.theme === 'dark' || parsed.theme === 'default') {
            settings.theme = parsed.theme;
          }
          if (typeof parsed.mobileFab === 'boolean') {
            settings.mobileFab = parsed.mobileFab;
          }
          if (typeof parsed.openShortcut === 'string') {
            settings.openShortcut = parsed.openShortcut;
          }
        }
      } else if (window.__FASTMSG_SEED__ && window.__FASTMSG_SEED__.settings) {
        const seed = window.__FASTMSG_SEED__.settings;
        if (seed.theme === 'dark' || seed.theme === 'default') settings.theme = seed.theme;
        if (typeof seed.openShortcut === 'string') settings.openShortcut = seed.openShortcut;
      }
    } catch (_) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch (_) {}
  }

  function applyThemeSetting() {
    if (settings.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#181a1d' : '#3d9941');
    }
    themeChoiceBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === settings.theme);
    });
  }

  function syncViewportHeight() {
    if (!mobileQuickBtn || !settings.mobileFab || !window.visualViewport) {
      if (mobileQuickBtn) mobileQuickBtn.style.bottom = '';
      return;
    }
    const offset = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop);
    mobileQuickBtn.style.bottom = Math.round(16 + offset) + 'px';
  }

  function applyMobileFabSetting() {
    mobileQuickBtn.hidden = !settings.mobileFab;
    optMobileFab.checked = settings.mobileFab;
    if (window.visualViewport) {
      if (settings.mobileFab && !vvListenerBound) {
        window.visualViewport.addEventListener('resize', syncViewportHeight);
        vvListenerBound = true;
      } else if (!settings.mobileFab && vvListenerBound) {
        window.visualViewport.removeEventListener('resize', syncViewportHeight);
        vvListenerBound = false;
      }
    }
    syncViewportHeight();
  }

  function syncNativeHotkey(hotkey, pause) {
    if (window.__FASTMSG_EXE__) {
      fetch(pause ? '/api/hotkey-pause' : '/api/hotkey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hotkey: hotkey || '' })
      }).catch(() => {});
    }
  }

  function renderOpenShortcut() {
    inputOpenShortcut.value = settings.openShortcut || '';
  }

  function openSettings() {
    applyThemeSetting();
    optMobileFab.checked = settings.mobileFab;
    renderOpenShortcut();
    settingsModal.hidden = false;
  }

  function closeSettings() {
    if (document.activeElement === inputOpenShortcut) {
      inputOpenShortcut.blur();
    }
    settingsModal.hidden = true;
  }

  function formatKeyEvent(e) {
    const k = e.key;
    if (!k || k === 'Control' || k === 'Alt' || k === 'Shift' || k === 'Meta' || k === 'Dead' || k === 'Process' || k === 'Unidentified') return null;
    const parts = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.metaKey) parts.push('Meta');

    let keyName = k;
    if (keyName === ' ') keyName = 'Space';
    else if (keyName === '+') keyName = 'Plus';
    else if (keyName.length === 1) keyName = keyName.toUpperCase();
    parts.push(keyName);
    return parts.join('+');
  }

  function matchesShortcut(e, combo) {
    if (!combo) return false;
    const parts = combo.split('+');
    let targetKey = parts[parts.length - 1];
    if (targetKey === 'Plus') targetKey = '+';
    const needCtrl = parts.includes('Ctrl');
    const needAlt = parts.includes('Alt');
    const needShift = parts.includes('Shift');
    const needMeta = parts.includes('Meta');

    if (e.ctrlKey !== needCtrl || e.altKey !== needAlt || e.metaKey !== needMeta) return false;
    if (needShift && !e.shiftKey) return false;
    if (targetKey.length > 1 && e.shiftKey !== needShift) return false;

    const pressed = e.key === ' ' ? 'Space' : (e.key.length === 1 ? e.key.toUpperCase() : e.key);
    return pressed === targetKey;
  }

  btnSettings.addEventListener('click', openSettings);
  btnCloseSettings.addEventListener('click', closeSettings);
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettings();
  });

  themeChoiceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      settings.theme = btn.dataset.themeChoice === 'dark' ? 'dark' : 'default';
      saveSettings();
      applyThemeSetting();
    });
  });

  optMobileFab.addEventListener('change', () => {
    settings.mobileFab = optMobileFab.checked;
    saveSettings();
    applyMobileFabSetting();
  });

  mobileQuickBtn.addEventListener('click', () => {
    if (!settingsModal.hidden) closeSettings();
    switchTab('messages');
    msgSearchEl.focus();
  });

  function formatModifierPreview(e) {
    const parts = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.metaKey) parts.push('Meta');
    return parts.length ? parts.join('+') + '+...' : '';
  }

  inputOpenShortcut.addEventListener('focus', () => {
    syncNativeHotkey('', true);
  });

  inputOpenShortcut.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;

    if (e.key === 'Escape') {
      renderOpenShortcut();
      inputOpenShortcut.blur();
      return;
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      settings.openShortcut = '';
      saveSettings();
      syncNativeHotkey('');
      renderOpenShortcut();
      return;
    }

    const combo = formatKeyEvent(e);
    if (combo) {
      settings.openShortcut = combo;
      saveSettings();
      syncNativeHotkey(combo);
      renderOpenShortcut();
    } else {
      const preview = formatModifierPreview(e);
      if (preview) inputOpenShortcut.value = preview;
    }
  });

  inputOpenShortcut.addEventListener('keyup', () => {
    if (document.activeElement === inputOpenShortcut && inputOpenShortcut.value.endsWith('+...')) {
      renderOpenShortcut();
    }
  });

  inputOpenShortcut.addEventListener('blur', () => {
    renderOpenShortcut();
    syncNativeHotkey(settings.openShortcut);
  });

  btnResetShortcuts.addEventListener('click', () => {
    settings.openShortcut = DEFAULT_OPEN_SHORTCUT;
    saveSettings();
    syncNativeHotkey(DEFAULT_OPEN_SHORTCUT);
    renderOpenShortcut();
    showToast('Shortcut reset to ' + DEFAULT_OPEN_SHORTCUT);
  });

  // --- Global Shortcut Listener ---
  document.addEventListener('keydown', (e) => {
    if (document.activeElement === inputOpenShortcut) return;

    if (!settingsModal.hidden && e.key === 'Escape') {
      closeSettings();
      return;
    }

    const inField = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === '/' && !inField) {
      if (activeTab === 'messages') {
        e.preventDefault();
        msgSearchEl.focus();
      } else if (activeTab === 'emojis') {
        e.preventDefault();
        emojiSearchEl.focus();
      }
      return;
    }

    if (settings.openShortcut) {
      const hasMod = settings.openShortcut.includes('Ctrl+') || settings.openShortcut.includes('Alt+') || settings.openShortcut.includes('Meta+') || /^F\d+$/.test(settings.openShortcut);
      if ((!inField || hasMod) && matchesShortcut(e, settings.openShortcut)) {
        e.preventDefault();
        if (!settingsModal.hidden) closeSettings();
        switchTab('messages');
        msgSearchEl.focus();
      }
    }
  });

  // --- Initialize ---
  loadSettings();
  applyThemeSetting();
  applyMobileFabSetting();
  renderOpenShortcut();
  syncNativeHotkey(settings.openShortcut);
  loadMessages();
  renderMessages();
  updateMediaCount();
})();
