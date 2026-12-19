/* ===== เวอร์ชันของโค้ดหน้าเว็บ =====
 * ต้องตรงกับเลข ?v= ใน index.html เสมอ ขยับพร้อมกันทุกครั้งที่แก้ไฟล์ .js / .css
 * มีไว้ให้ดูใน Console ได้ทันทีว่าเบราว์เซอร์กำลังรันโค้ดชุดไหน
 * เคยเสียเวลาไล่บั๊กที่แก้ไปแล้วหลายรอบ เพราะเบราว์เซอร์ผู้ใช้ยังรันไฟล์เก่าที่จำไว้
 */
const APP_VERSION = '20261220-0700';
console.log('%c[หน้าเว็บ] เวอร์ชัน ' + APP_VERSION, 'color:#3fb950;font-weight:bold');

/* ===== อ้างอิง element ===== */
const loginModal = document.getElementById('loginModal');
const googleSignInButton = document.getElementById('googleSignInButton');
const loginStatus = document.getElementById('loginStatus');
const appLayout = document.getElementById('appLayout');
const topbarAccount = document.getElementById('topbarAccount');
const topbarEmail = document.getElementById('topbarEmail');
const topbarAvatar = document.getElementById('topbarAvatar');

/** แสดงตัวอักษรแรกของอีเมลเป็นวงกลมอวาตาร์เล็กๆ ข้างชื่อผู้ใช้บนแถบหัวเว็บ */
/**
 * รูปโปรไฟล์ Google ของผู้ที่ล็อกอิน — อ่านจากช่อง picture ใน ID token ตอนกด Sign in with Google
 * จำ URL ไว้ในเบราว์เซอร์ (ผูกกับอีเมล) ตอนรีเฟรชจะได้ไม่ต้องล็อกอิน Google ใหม่ ล้างทิ้งตอนออกจากระบบ
 * โหลดรูปไม่ได้ (บัญชีไม่มีรูป/เน็ตบล็อก) ถอยไปแสดงตัวอักษรแรกของอีเมลเหมือนเดิม
 */
const AVATAR_KEY = 'sheetSearchAvatar';

function rememberGoogleAvatar_(idToken, email) {
  try {
    const part = (idToken || '').split('.')[1] || '';
    const json = decodeURIComponent(atob(part.replace(/-/g, '+').replace(/_/g, '/'))
      .split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    const claims = JSON.parse(json);
    if (claims.picture && /^https:\/\//.test(claims.picture)) {
      localStorage.setItem(AVATAR_KEY, JSON.stringify({ email: (email || claims.email || '').toLowerCase(), url: claims.picture }));
    } else {
      localStorage.removeItem(AVATAR_KEY);
    }
  } catch (e) { /* อ่านรูปไม่ได้ก็ใช้ตัวอักษรแทน */ }
}

function setTopbarAccountEmail(email) {
  topbarEmail.textContent = email;
  const letter = (email || '?').trim().charAt(0).toUpperCase();
  topbarAvatar.textContent = letter;
  topbarAvatar.classList.remove('topbar__avatar--photo');
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(AVATAR_KEY) || 'null'); } catch (e) { saved = null; }
  if (!saved || !saved.url || (saved.email && saved.email !== (email || '').toLowerCase())) return;
  const img = document.createElement('img');
  img.alt = '';
  img.referrerPolicy = 'no-referrer'; // รูปของ Google มักปฏิเสธถ้าส่ง referrer ไป
  img.onload = () => { topbarAvatar.textContent = ''; topbarAvatar.appendChild(img); topbarAvatar.classList.add('topbar__avatar--photo'); };
  img.onerror = () => { topbarAvatar.textContent = letter; };
  img.src = saved.url;
}
const logoutButton = document.getElementById('logoutButton');
const adminLink = document.getElementById('adminLink');

/**
 * โชว์/ซ่อนลิงก์หน้าตรวจสอบการใช้งาน ตามว่าบัญชีนี้เป็นผู้ดูแลระบบหรือไม่
 * การซ่อนลิงก์เป็นแค่ความสะดวก ไม่ใช่ความปลอดภัย — ฝั่งเซิร์ฟเวอร์ปฏิเสธคำสั่งของคนที่ไม่ใช่ผู้ดูแลอยู่แล้ว
 */
function setAdminLinkVisible(isAdmin) {
  if (adminLink) adminLink.hidden = !isAdmin;
}
const themeToggle = document.getElementById('themeToggle');

/* ===== สลับธีมสว่าง/มืด (จำไว้ใน localStorage เบราว์เซอร์นี้) ===== */
function applyThemeToggleIcon() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  themeToggle.textContent = isDark ? '☀️' : '🌙';
  themeToggle.title = isDark ? 'สลับเป็นธีมสว่าง' : 'สลับเป็นธีมมืด';
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('sheetSearchTheme', 'light'); } catch (e) {}
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('sheetSearchTheme', 'dark'); } catch (e) {}
  }
  applyThemeToggleIcon();
});

applyThemeToggleIcon();

const booksHint = document.getElementById('booksHint');
// ปุ่ม "+ เพิ่มไฟล์" บนแถบด้านบนถูกเอาออกแล้ว เปิดฟอร์มจากปุ่ม + ท้ายเมนูโฟลเดอร์แทน
const addModeLink = document.getElementById('addModeLink');
const addModeFile = document.getElementById('addModeFile');
const addBookUrlField = document.getElementById('addBookUrlField');
const addBookFileField = document.getElementById('addBookFileField');
const addBookFile = document.getElementById('addBookFile');
const addBookFolder = document.getElementById('addBookFolder');
const addBookCancel = document.getElementById('addBookCancel');
const createBookCancel = document.getElementById('createBookCancel');
const createBookFolder = document.getElementById('createBookFolder');
const addFilePanel = document.getElementById('addFilePanel');
const addBookName = document.getElementById('addBookName');
const addBookUrl = document.getElementById('addBookUrl');
const addBookSubmit = document.getElementById('addBookSubmit');
const addBookStatus = document.getElementById('addBookStatus');
const createBookToggle = document.getElementById('createBookToggle');
const createBookPanel = document.getElementById('createBookPanel');
const createBookName = document.getElementById('createBookName');
const createBookSheetName = document.getElementById('createBookSheetName');
const createBookSubmit = document.getElementById('createBookSubmit');
const createBookStatus = document.getElementById('createBookStatus');
const bookTrashToggle = document.getElementById('bookTrashToggle');
const bookTrashPanel = document.getElementById('bookTrashPanel');
const bookTrashList = document.getElementById('bookTrashList');
const bookTrashStatus = document.getElementById('bookTrashStatus');

const mainEmpty = document.getElementById('mainEmpty');
const workspace = document.getElementById('workspace');
const tabsBar = document.getElementById('tabsBar');
const createSheetOpen = document.getElementById('createSheetOpen');

const searchForm = document.getElementById('searchForm');
const input = document.getElementById('searchInput');
const button = document.getElementById('searchButton');
const statusFilter = document.getElementById('statusFilter');
const hint = document.getElementById('resultsHint');
const countLabel = document.getElementById('resultsCount');
const tableWrap = document.getElementById('tableWrap');
const tableHead = document.getElementById('dataTableHead');
const tableBody = document.getElementById('dataTableBody');

const addToggle = document.getElementById('addToggle');
const addPanel = document.getElementById('addPanel');
const addPanelSheetName = document.getElementById('addPanelSheetName');
const addFields = document.getElementById('addFields');
const addSubmitButton = document.getElementById('addSubmitButton');
const addStatus = document.getElementById('addStatus');

// ปุ่ม "จัดการข้อมูลชีทนี้" (เดิม "จัดการคอลัมน์") ถูกเอาออกจากหน้าเว็บตามที่ผู้ใช้ขอ
// คงตัวแปรไว้เป็นของเปล่า เพื่อให้โค้ดเดิมที่สั่งซ่อน/แสดง/รีเซ็ตปุ่มนี้ทำงานต่อได้โดยไม่พัง
const manageToggle = document.getElementById('manageToggle') || document.createElement('button');
const managePanel = document.getElementById('managePanel');
const manageChips = document.getElementById('manageChips');
const manageStatus = document.getElementById('manageStatus');

// ปุ่มถังขยะแยกของแต่ละไฟล์ถูกเอาออกแล้ว (รวมเข้าถังขยะไฟล์มุมขวาบน)
// คงตัวแปรไว้เป็นของเปล่า เพื่อให้โค้ดเดิมที่สั่งปิด/รีเซ็ตปุ่มนี้ทำงานต่อได้โดยไม่พัง
const trashToggle = document.getElementById('trashToggle') || document.createElement('button');
const trashPanel = document.getElementById('trashPanel') || document.createElement('section');
const trashList = document.getElementById('trashList');
const trashStatus = document.getElementById('trashStatus');

const reportPanel = document.getElementById('reportPanel');
const reportPanelSheetName = document.getElementById('reportPanelSheetName'); // ไม่มีแล้ว (null) — ประวัติการแก้ไขเป็นภาพรวมทุกไฟล์ ไม่ผูกกับแท็บ
const reportPanelDate = document.getElementById('reportPanelDate');
const reportStats = document.getElementById('reportStats');
const reportStatusList = document.getElementById('reportStatusList'); // ไม่มีแล้วในหน้าเว็บ (null) — คงไว้เพื่อไม่ให้โค้ดเดิมพัง
const reportLogList = document.getElementById('reportLogList');
const reportStatus = document.getElementById('reportStatus');

const dashboardDate = document.getElementById('dashboardDate');
const dashboardCasesToday = document.getElementById('dashboardCasesToday');
const dashboardStatusList = document.getElementById('dashboardStatusList');
const dashboardStatus = document.getElementById('dashboardStatus');

const dashReportPresetToday = document.getElementById('dashReportPresetToday');
const dashReportPresetMonth = document.getElementById('dashReportPresetMonth');
const dashReportPresetYear = document.getElementById('dashReportPresetYear');
const dashReportFromDate = document.getElementById('dashReportFromDate');
const dashReportToDate = document.getElementById('dashReportToDate');
const dashReportViewBtn = document.getElementById('dashReportViewBtn');
const dashReportStatus = document.getElementById('dashReportStatus');
const dashReportResult = document.getElementById('dashReportResult');
const dashReportSummary = document.getElementById('dashReportSummary');
const dashReportStatusList = document.getElementById('dashReportStatusList');
const dashReportCasesList = document.getElementById('dashReportCasesList');
const dashReportDownloadBtn = document.getElementById('dashReportDownloadBtn');

const tableToolbar = document.getElementById('tableToolbar');
const pageSizeSelect = document.getElementById('pageSizeSelect');
const pagination = document.getElementById('pagination');
const tabLoadProgress = document.getElementById('tabLoadProgress');
const folderBar = document.getElementById('folderBar');
const folderList = document.getElementById('folderList');

let filteredRows = []; // แถวของ "หน้าที่กำลังดูอยู่" เท่านั้น (เซิร์ฟเวอร์แบ่งหน้ามาให้แล้ว)
let serverTotal = 0;   // จำนวนรายการทั้งหมดที่ตรงเงื่อนไข (เซิร์ฟเวอร์นับมาให้ ไม่ใช่จำนวนแถวในเครื่อง)

pageSizeSelect.addEventListener('change', () => {
  pageSize = parseInt(pageSizeSelect.value, 10) || 20;
  goToPage_(1);
});

/** ไปหน้าที่ระบุ — ต้องขอข้อมูลใหม่ทุกครั้ง เพราะในเครื่องมีแค่แถวของหน้าที่กำลังดูอยู่ */
function goToPage_(page) {
  if (!selectedSheet) return;
  const target = Math.max(1, page);
  markPagerActive_(target); // ไฮไลต์ปุ่มทันทีที่กด ไม่ต้องรอข้อมูลมาก่อน
  loadSingleTabView(selectedSheet, lastKeyword, target);
}

/**
 * ย้ายไฮไลต์ไปที่ปุ่มหน้าที่ระบุทันที โดยไม่ต้องวาดแถบแบ่งหน้าใหม่
 * ใช้ตอนกดเปลี่ยนหน้า เพราะข้อมูลใช้เวลาโหลด 1-2 วินาที ถ้ารอให้ข้อมูลมาก่อนค่อยเปลี่ยนสี
 * ผู้ใช้จะรู้สึกว่ากดไม่ติดแล้วกดซ้ำ
 */
function markPagerActive_(page) {
  pagination.querySelectorAll('button[data-page]').forEach(btn => {
    btn.setAttribute('aria-current', String(parseInt(btn.dataset.page, 10) === page));
  });
}

/**
 * วาดตารางของ "หน้าที่กำลังดูอยู่"
 *
 * ตั้งแต่เปลี่ยนมาแบ่งหน้าฝั่งเซิร์ฟเวอร์ filteredRows = แถวของหน้านี้เท่านั้น (ไม่เกิน pageSize แถว)
 * ส่วนจำนวนรายการทั้งหมดใช้ serverTotal ที่เซิร์ฟเวอร์นับมาให้ ไม่ใช่ความยาวของ filteredRows
 */
function renderCurrentPage() {
  if (!filteredRows || filteredRows.length === 0) {
    tableWrap.hidden = true;
    countLabel.hidden = true;
    tableToolbar.hidden = true;
    pagination.hidden = true;
    showHint('ไม่พบข้อมูลที่ตรงกับคำค้นหา', false);
    return;
  }

  hint.hidden = true;
  countLabel.hidden = false;
  tableToolbar.hidden = false;
  countLabel.textContent = `พบ ${serverTotal.toLocaleString()} รายการ` + (lastTruncated ? ' (แสดงได้สูงสุดตามขีดจำกัด อาจมีมากกว่านี้ ลองพิมพ์คำค้นหาให้เจาะจงขึ้น)' : '');

  const totalPages = Math.max(Math.ceil(serverTotal / pageSize), 1);
  const pageRows = filteredRows;

  tableHead.innerHTML = '<tr>' + '<th class="data-table__rownum-col">แถวที่</th>' + visibleColumnIndices.map(i => {
    const cls = isTicketColumn(currentTableHeaders[i]) ? ' class="data-table__ticket-col"' : '';
    const name = currentTableHeaders[i];
    if (isDateSortHeader_(name)) {
      const label = sortNewestFirst ? 'ใหม่สุดก่อน' : 'เก่าสุดก่อน';
      return `<th${cls}><button type="button" class="date-sort-btn" title="กดเพื่อสลับลำดับวันที่ (ตอนนี้: ${label})" aria-label="เรียงวันที่ ตอนนี้${label}"><span>${escapeHtml(name)}</span><span class="date-sort-btn__arrow">${sortNewestFirst ? '▼' : '▲'}</span></button></th>`;
    }
    return `<th${cls}>${escapeHtml(name)}</th>`;
  }).join('') + '<th class="data-table__actions-col"></th></tr>';
  const sortBtn = tableHead.querySelector('.date-sort-btn');
  if (sortBtn) sortBtn.addEventListener('click', toggleDateSort_);
  tableBody.innerHTML = '';
  pageRows.forEach(row => tableBody.appendChild(buildSingleRow(row)));
  // ข้อความยาวในตารางเคยดันให้ตารางเลื่อนไปขวาสุดจนหาคอลัมน์วันที่ไม่เจอ — กลับไปซ้ายสุดทุกครั้งที่วาดใหม่
  const wrapEl = document.getElementById('tableWrap');
  if (wrapEl) wrapEl.scrollLeft = 0;
  syncTicketColumnOffset_();

  tableWrap.hidden = false;
  renderPaginationControls(totalPages);

  // แท็บใหญ่: เซิร์ฟเวอร์ยังไม่ได้ส่งลิงก์ Ticket มาด้วย (จะช้าเกินไป) ขอเฉพาะแถวที่แสดงอยู่หน้านี้
  if (linksDeferred) loadLinksForRows_(pageRows);
}

/* ===== ลิงก์ Ticket แบบขอทีหลัง (เฉพาะแท็บที่มีข้อมูลเยอะ) =====
 *
 * แท็บที่มีข้อมูลหลักพันแถว ถ้าให้เซิร์ฟเวอร์อ่านลิงก์ทั้งคอลัมน์มาพร้อมผลค้นหา จะใช้เวลานานจนหมดเวลา
 * (การอ่านลิงก์เป็นคำสั่งที่ช้าที่สุดในระบบ) จึงเปลี่ยนมาขอเฉพาะแถวที่กำลังแสดงอยู่บนหน้าจอแทน
 * ซึ่งมีแค่ 20-100 แถวต่อหน้า แล้วเติมลิงก์ลงในตารางที่ render ไปแล้ว
 */
let linksDeferred = false;
const fetchedLinkRows_ = new Set(); // แถวที่ขอลิงก์ไปแล้ว กันขอซ้ำตอนสลับหน้าไปมา

async function loadLinksForRows_(pageRows) {
  const book = currentBook;

  // ผลลัพธ์อาจมาจากหลายแท็บปนกัน (ตอนค้นหาทั้งไฟล์) จึงต้องจัดกลุ่มตามแท็บก่อน แล้วขอทีละแท็บ
  const bySheet = {};
  pageRows.forEach(r => {
    const sheetName = r.sheet || selectedSheet;
    if (!r.row || !sheetName) return;
    if (fetchedLinkRows_.has(`${sheetName}#${r.row}`)) return;
    if (!bySheet[sheetName]) bySheet[sheetName] = [];
    bySheet[sheetName].push(r.row);
  });

  const sheetNames = Object.keys(bySheet);
  if (!sheetNames.length) return;

  await Promise.all(sheetNames.map(async (sheetName) => {
    const need = bySheet[sheetName];
    need.forEach(rowNum => fetchedLinkRows_.add(`${sheetName}#${rowNum}`));
    try {
      const result = await jsonpRequest(apiUrl({
        action: 'rowLinks', book, sheet: sheetName, rows: need.join(',')
      }));
      if (!result.ok || !result.links) return;
      // ถ้าผู้ใช้สลับไฟล์ไปแล้วระหว่างรอ อย่าเขียนทับตารางที่เปลี่ยนไปแล้ว
      if (book !== currentBook) return;

      let changed = false;
      Object.keys(result.links).forEach(rowNumStr => {
        const target = filteredRows.find(r => String(r.row) === rowNumStr && (r.sheet || selectedSheet) === sheetName);
        if (!target) return;
        target.links = Object.assign({}, target.links || {}, result.links[rowNumStr]);
        changed = true;
      });
      if (changed) renderCurrentPage();
    } catch (err) {
      // ขอลิงก์ไม่สำเร็จ ไม่ใช่เรื่องใหญ่ — ตารางยังใช้งานได้ปกติ แค่ช่อง Ticket เป็นข้อความธรรมดา
      // ลบออกจากรายการที่ขอแล้ว เผื่อผู้ใช้สลับกลับมาหน้านี้อีกครั้งจะได้ลองใหม่
      need.forEach(rowNum => fetchedLinkRows_.delete(`${sheetName}#${rowNum}`));
    }
  }));
}

function renderPaginationControls(totalPages) {
  pagination.innerHTML = '';
  if (totalPages <= 1) { pagination.hidden = true; return; }
  pagination.hidden = false;

  const makeButton = (label, page, disabled, active) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.dataset.page = String(page);
    btn.setAttribute('aria-current', active ? 'true' : 'false');
    btn.disabled = !!disabled;
    btn.addEventListener('click', () => { goToPage_(page); });
    return btn;
  };

  pagination.appendChild(makeButton('‹ ก่อนหน้า', currentPage - 1, currentPage === 1, false));

  // จำกัดจำนวนปุ่มเลขหน้าไม่ให้เยอะเกินไปถ้ามีหลายสิบหน้า
  const windowSize = 5;
  let startPage = Math.max(1, currentPage - Math.floor(windowSize / 2));
  let endPage = Math.min(totalPages, startPage + windowSize - 1);
  startPage = Math.max(1, endPage - windowSize + 1);

  if (startPage > 1) {
    pagination.appendChild(makeButton('1', 1, false, currentPage === 1));
    if (startPage > 2) pagination.appendChild(makeButton('…', 0, true, false));
  }
  for (let p = startPage; p <= endPage; p++) {
    pagination.appendChild(makeButton(String(p), p, false, p === currentPage));
  }
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) pagination.appendChild(makeButton('…', 0, true, false));
    pagination.appendChild(makeButton(String(totalPages), totalPages, false, currentPage === totalPages));
  }

  pagination.appendChild(makeButton('ถัดไป ›', currentPage + 1, currentPage === totalPages, false));
}

/**
 * ตัดชื่อโดเมนในวงเล็บท้ายข้อความออก เช่น "Ticket #880074 (exe.in.th)" -> "Ticket #880074"
 * ให้เลขที่ Ticket อ่านง่ายและแสดงได้ครบในคอลัมน์ที่กว้างจำกัด (URL เต็มยังดูได้จากการชี้เมาส์ค้าง)
 *
 * ตัดเฉพาะวงเล็บที่ "หน้าตาเป็นโดเมน" จริงๆ (มีจุดคั่น ไม่มีเว้นวรรค) เท่านั้น
 * วงเล็บที่เป็นหมายเหตุ เช่น "Ticket #123 (ด่วน)" จะไม่ถูกตัดทิ้ง
 * ต้องใช้สูตรเดียวกับ shortenTicketLabel ใน status.js
 */
function shortenTicketLabel(value) {
  const text = (value || '').toString();
  const shortened = text.replace(/\s*\((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}\)\s*$/, '').trim();
  return shortened || text; // กันกรณีตัดแล้วเหลือข้อความว่าง
}

/**
 * ทำให้ทั้งแถวกดได้ เพื่อเปิดรายละเอียดข้อมูลทั้งแถว (ใช้แทนปุ่มดูข้อมูลเดิม)
 *
 * ช่องที่กดแล้วต้องทำอย่างอื่น (ปุ่มแก้ไข/ลบ, ลิงก์ Ticket, dropdown สถานะ)
 * หยุดการส่งต่อคลิกไว้เองด้วย stopPropagation จึงยังใช้งานได้ตามปกติ
 */
function makeRowClickable_(tr, row) {
  tr.classList.add('data-table__row--clickable');
  tr.title = 'คลิกเพื่อดูข้อมูลทั้งหมดของแถวนี้';
  tr.addEventListener('click', () => openCaseModal({
    book: row.book || currentBook,
    sheet: row.sheet || selectedSheet,
    row: row.row
  }));
}

/* ===== ปุ่มคัดลอก ===== */

function isExeIdHeader_(name) {
  return /exe\s*[_-]?\s*id/i.test((name || '').toString());
}

/** คอลัมน์ที่มีปุ่ม Copy ในหน้ารายละเอียดเคส: EXE ID, ตัวละคร, Family, UID, AID */
function isCopyableHeader_(name) {
  const n = (name || '').toString().trim();
  return isExeIdHeader_(n) || /ตัวละคร|character|family|^\s*(uid|aid)\b|\b(uid|aid)\s*$/i.test(n);
}

/** escapeHtml ไม่ได้หนีเครื่องหมายคำพูด ใช้ใส่ในค่าของ attribute ตรงๆ ไม่ได้ */
function escapeAttr_(value) {
  return escapeHtml(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function createCopyButton_(text) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-btn';
  btn.textContent = '⧉';
  btn.title = 'คัดลอก';
  btn.setAttribute('aria-label', 'คัดลอก ' + text);
  btn.addEventListener('click', (e) => {
    // ต้องหยุดไม่ให้ไปถึงแถว ไม่งั้นกดคัดลอกแล้วหน้าต่างรายละเอียดเคสจะเด้งขึ้นมาด้วย
    e.stopPropagation();
    copyText_(text, btn);
  });
  return btn;
}

function wireCopyButtons_(container) {
  container.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      copyText_(btn.dataset.copy, btn);
    });
  });
}

async function copyText_(text, btn) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (e) {
    // บางเบราว์เซอร์/บางสถานการณ์ไม่ให้ใช้ clipboard API ถอยไปใช้วิธีเดิมที่รองรับกว้างกว่า
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove();
  }
  btn.textContent = ok ? '✓' : '!';
  btn.title = ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่สำเร็จ';
  btn.classList.toggle('copy-btn--done', ok);
  btn.classList.toggle('copy-btn--fail', !ok);
  clearTimeout(btn._copyTimer);
  btn._copyTimer = setTimeout(() => {
    btn.textContent = '⧉';
    btn.title = 'คัดลอก';
    btn.classList.remove('copy-btn--done', 'copy-btn--fail');
  }, 1200);
}

function buildSingleRow(row) {
  const tr = document.createElement('tr');

  // ช่องแรกคือเลขแถวจริงในชีต ช่วยให้อ้างอิงกลับไปหาแถวในชีตได้ตรงกัน
  const rowNumTd = document.createElement('td');
  rowNumTd.className = 'data-table__rownum-col';
  rowNumTd.textContent = row.row;
  tr.appendChild(rowNumTd);

  visibleColumnIndices.forEach(i => {
    const h = currentTableHeaders[i];
    const td = document.createElement('td');
    const cellValue = (row.cells[i] || '').toString();

    if (i === statusColIndex) {
      td.addEventListener('click', (e) => e.stopPropagation()); // ช่องนี้มี dropdown ให้แก้สถานะ
      td.appendChild(buildStatusCell(row, cellValue));
    } else if (isTicketColumn(h)) {
      td.className = 'data-table__ticket-col';
      // ลิงก์จริงอาจซ่อนอยู่หลังข้อความ (เช่น "Ticket #756950" ที่ผูกไฮเปอร์ลิงก์ไว้) — ใช้ลิงก์จริงจาก
      // row.links ถ้ามี ไม่งั้นถ้าข้อความในเซลล์เป็น URL ตรงๆ อยู่แล้วก็ใช้ค่านั้นแทน
      const linkUrl = (row.links && row.links[i]) || (isLikelyUrl(cellValue) ? cellValue.trim() : null);
      if (linkUrl) {
        const link = document.createElement('a');
        link.href = linkUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'ticket-link';
        // ถ้าข้อความในเซลล์เป็นป้ายกำกับที่อ่านง่ายอยู่แล้ว (ไม่ใช่ URL ดิบๆ) ให้แสดงข้อความนั้นเป็นลิงก์เลย
        const label = cellValue && !isLikelyUrl(cellValue) ? shortenTicketLabel(cellValue) : 'เปิด Ticket ↗';
        link.innerHTML = highlightMatch(label, lastKeyword);
        link.title = linkUrl;
        link.addEventListener('click', (e) => e.stopPropagation()); // กดลิงก์ = เปิด Ticket ไม่ใช่เปิดกล่องรายละเอียด
        td.appendChild(link);
      } else {
        // ข้อความยาวถูกตัดด้วย … (ชี้ค้างเพื่อดูเต็มๆ) ไม่ให้ดันตารางกว้างจนล้นจอ
        td.innerHTML = `<span class="data-table__clip">${highlightMatch(cellValue, lastKeyword)}</span>`;
        if (cellValue) td.title = cellValue;
      }
    } else {
      td.innerHTML = highlightMatch(cellValue, lastKeyword);
    }

    tr.appendChild(td);
  });
  tr.appendChild(buildActionsCell(row, tr));
  makeRowClickable_(tr, row);
  return tr;
}

/**
 * ช่องสถานะแบบแก้ไขได้ทันที: แสดงค่าปัจจุบัน + dropdown ให้เลือกเปลี่ยนสถานะ
 * เมื่อเลือกค่าใหม่จะเขียนกลับเข้าชีตจริงทันที (ผ่าน action=updateRow)
 */
function buildStatusCell(row, currentValue) {
  const wrap = document.createElement('div');
  wrap.className = 'status-cell';

  const label = document.createElement('span');
  label.innerHTML = highlightMatch(currentValue, lastKeyword) || '-';
  wrap.appendChild(label);

  const headerName = currentTableHeaders[statusColIndex];
  const headerMeta = currentHeadersMeta.find(h => h.name === headerName);
  const knownValues = new Set(currentRows.map(r => (r.cells[statusColIndex] || '').toString().trim()).filter(Boolean));
  const options = headerMeta && headerMeta.options && headerMeta.options.length > 0
    ? headerMeta.options
    : DEFAULT_STATUS_OPTIONS.concat(Array.from(knownValues).filter(v => DEFAULT_STATUS_OPTIONS.indexOf(v) === -1));

  if (options.length === 0) return wrap;

  const select = document.createElement('select');
  select.className = 'status-cell__select';
  select.title = 'เปลี่ยนสถานะแถวนี้';
  const blank = document.createElement('option');
  blank.value = '';
  blank.textContent = 'เปลี่ยนสถานะ...';
  select.appendChild(blank);
  options.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => {
    const newValue = select.value;
    if (!newValue || newValue === currentValue.trim()) { select.value = ''; return; }
    updateStatusQuick(row, headerName, newValue, select);
  });
  wrap.appendChild(select);

  return wrap;
}

/** เปลี่ยนแค่ค่าในคอลัมน์สถานะของแถวนี้ แล้วเขียนกลับเข้าชีตจริงทันที */
/**
 * อัปเดตค่าของแถวที่เพิ่งแก้ไข "ในหน่วยความจำ" แล้ววาดตารางใหม่ทันที
 * แทนการโหลดข้อมูลทั้งแท็บใหม่จากเซิร์ฟเวอร์ (ซึ่งกินเวลาหลายวินาที)
 *
 * ปลอดภัยเพราะการ "แก้ไข" ไม่ทำให้ลำดับแถวขยับ (ต่างจากการลบที่ทำให้แถวข้างล่างเลื่อนขึ้น
 * ซึ่งยังต้องโหลดใหม่เสมอ) และ backend ก็ตรวจลายนิ้วมือแถวก่อนเขียนอยู่แล้ว
 *
 * @param {Object} row แถวที่แก้ไข (อ้างอิงเดียวกับที่อยู่ใน currentRows)
 * @param {Object} data ค่าที่เพิ่งบันทึก { ชื่อคอลัมน์: ค่าใหม่ }
 * @param {Array} headerNames ชื่อคอลัมน์เรียงตามตำแหน่งจริงในชีทของแท็บนั้น
 */
function applyRowEditLocally_(row, data, headerNames) {
  if (!row || !Array.isArray(headerNames)) return false;
  let changed = false;
  headerNames.forEach((name, index) => {
    if (data[name] === undefined) return;
    while (row.cells.length <= index) row.cells.push('');
    row.cells[index] = data[name];
    changed = true;
  });
  // วาดเฉพาะหน้าปัจจุบันใหม่ โดยคงโหมดการแสดงผลและหน้าที่ผู้ใช้อยู่ไว้เหมือนเดิม
  // (ห้ามเรียก applyStatusFilterAndRender เพราะมันจะเด้งกลับหน้า 1 และยิงคำขอใหม่โดยไม่จำเป็น)
  // row.cells เป็น object เดียวกับที่อยู่ใน currentRows/filteredRows อยู่แล้ว ค่าใหม่จึงขึ้นทันที
  if (changed) renderCurrentPage();
  return changed;
}

/**
 * ดึงข้อมูล "ทั้งแถว" มาเติมให้ครบก่อนใช้งาน
 *
 * จำเป็นเพราะตารางรายการส่งมาแค่ไม่กี่คอลัมน์ (วันที่ / EXE ID / Ticket) เพื่อให้โหลดเร็ว
 * ช่องที่เหลือจึงเป็นค่าว่าง ถ้าเอาไปคำนวณลายนิ้วมือแถว (rowFingerprint_) จะได้ค่าที่ไม่ตรงกับในชีต
 * แล้วการแก้ไข/ลบจะถูกปฏิเสธด้วยข้อความ "ข้อมูลแถวนี้เปลี่ยนไปแล้ว" ทั้งที่ไม่มีใครแก้อะไรเลย
 *
 * ดึงมาแล้วเก็บไว้กับแถวนั้น (__fullLoaded) ครั้งต่อไปไม่ต้องดึงซ้ำ
 */
async function ensureFullRow_(row) {
  if (row.__fullLoaded) return row;
  const result = await jsonpRequest(apiUrl({
    action: 'rowFull', book: row.book || currentBook, sheet: row.sheet, row: row.row
  }));
  if (!result.ok) throw new Error(result.error || 'โหลดข้อมูลทั้งแถวไม่สำเร็จ');
  row.cells = result.cells;
  row.links = result.links || {};
  row.__fullHeaders = result.headers;
  // ลายนิ้วมือที่คำนวณจากชีทจริง (มาจาก Supabase) ถ้ามาจาก Apps Script จะไม่มี ให้คำนวณจาก cells แทน
  row.__fp = result.fingerprint || null;
  row.__fullLoaded = true;
  return row;
}

/** ลายนิ้วมือแถวที่จะส่งไปให้เซิร์ฟเวอร์ตรวจก่อนแก้/ลบ */
function rowFp_(row) {
  return row.__fp || rowFingerprint_(row.cells);
}

/** ข้อมูลแถวเปลี่ยนแล้ว (เพิ่งแก้เอง) ต้องดึงทั้งแถวใหม่ก่อนแก้ครั้งถัดไป */
function invalidateFullRow_(row) {
  if (!row) return;
  row.__fullLoaded = false;
  row.__fp = null;
}

/**
 * เซิร์ฟเวอร์ปฏิเสธเพราะข้อมูลแถวในชีทไม่ตรงกับที่หน้าเว็บเห็น
 * (มีคนแก้ในชีทตรงๆ ซึ่ง Supabase ยังไม่ทันรู้ หรือแถวเลื่อนเพราะมีการลบ)
 * ให้เลิกเชื่อสำเนาใน Supabase ของไฟล์นี้ชั่วคราว แล้วดึงของจริงจากชีทแทน
 */
function isRowChangedError_(err) {
  return /ข้อมูลแถวนี้ในชีทเปลี่ยนไปแล้ว/.test((err && err.message) || String(err || ''));
}

function handleRowChangedError_(row) {
  invalidateFullRow_(row);
  markBookRecentlyEdited_(currentBook);
  clearTabPageCache_();
}

async function updateStatusQuick(row, headerName, newValue, selectEl) {
  const confirmed = confirm(`ยืนยันเปลี่ยนสถานะแถวที่ ${row.row} เป็น "${newValue}" ?`);
  if (!confirmed) { selectEl.value = ''; return; }

  selectEl.disabled = true;
  const colIndex = currentTableHeaders.indexOf(headerName);
  let oldValue = '';
  let applied = false;
  try {
    await ensureFullRow_(row); // ต้องมีข้อมูลครบทุกคอลัมน์ก่อน ไม่งั้นลายนิ้วมือแถวจะไม่ตรง
    // ต้องเก็บลายนิ้วมือ "ก่อน" แก้ค่าบนหน้าจอ ไม่งั้นจะได้ลายนิ้วมือของค่าใหม่ ซึ่งไม่ตรงกับชีท
    const fp = rowFp_(row);
    oldValue = colIndex !== -1 ? (row.cells[colIndex] || '') : '';
    const data = {};
    data[headerName] = newValue;

    // แสดงค่าใหม่ทันที แล้วค่อยบันทึกเบื้องหลัง — ผู้ใช้ไม่ต้องจ้องรอ Apps Script
    applied = applyRowEditLocally_(row, data, currentTableHeaders);
    showToast_('กำลังบันทึกสถานะ...', 'pending');

    const result = await jsonpRequest(apiUrl({
      action: 'updateRow', book: row.book || currentBook, sheet: row.sheet, row: row.row,
      data: JSON.stringify(data), fp: fp
    }));
    if (!result.ok) throw new Error(result.error || 'เปลี่ยนสถานะไม่สำเร็จ');

    invalidateFullRow_(row);
    showToast_('✓ เปลี่ยนสถานะสำเร็จเรียบร้อยแล้ว', 'success');
    if (!applied && selectedSheet) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
  } catch (err) {
    // บันทึกไม่สำเร็จ ต้องคืนค่าเดิมบนหน้าจอ ไม่งั้นผู้ใช้จะเข้าใจว่าเปลี่ยนแล้ว
    if (applied && colIndex !== -1) {
      const back = {};
      back[headerName] = oldValue;
      applyRowEditLocally_(row, back, currentTableHeaders);
    }
    if (isRowChangedError_(err)) {
      handleRowChangedError_(row);
      showToast_('ยังไม่ได้เปลี่ยนสถานะ — แถวนี้ในชีทเพิ่งถูกแก้ไข ระบบโหลดข้อมูลล่าสุดให้แล้ว กรุณาตรวจแล้วลองอีกครั้ง', 'error');
      if (selectedSheet) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
    } else {
      showToast_('เปลี่ยนสถานะไม่สำเร็จ: ' + err.message, 'error');
    }
    selectEl.disabled = false;
    selectEl.value = '';
  }
}

/* ===== ข้อความแจ้งเตือนมุมจอ (ใช้กับการบันทึกเบื้องหลัง) ===== */

let toastEl_ = null;
let toastTimer_ = null;

/**
 * type: 'pending' (กำลังบันทึก ค้างไว้จนกว่าจะเรียกใหม่) | 'success' | 'error'
 * ข้อความ error ค้างไว้นานกว่า เพราะผู้ใช้ต้องอ่านว่าการแก้ไขไม่ได้บันทึก
 */
function showToast_(message, type) {
  if (!toastEl_) {
    toastEl_ = document.createElement('div');
    toastEl_.className = 'toast';
    toastEl_.setAttribute('role', 'status');
    toastEl_.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl_);
  }
  clearTimeout(toastTimer_);
  toastEl_.textContent = message;
  toastEl_.className = 'toast toast--' + (type || 'success') + ' toast--show';
  if (type !== 'pending') {
    toastTimer_ = setTimeout(() => toastEl_.classList.remove('toast--show'), type === 'error' ? 8000 : 2200);
  }
}

/** เช็คว่าชื่อคอลัมน์นี้คือคอลัมน์ Ticket หรือไม่ (ไม่สนตัวพิมพ์เล็ก/ใหญ่) ใช้ได้กับทุกไฟล์/ทุกแท็บ */
function isTicketColumn(headerName) {
  return /ticket/i.test((headerName || '').toString());
}

/** เช็คคร่าวๆ ว่าค่านี้หน้าตาเหมือนลิงก์ (ขึ้นต้นด้วย http:// หรือ https://) ก่อนเปลี่ยนเป็นปุ่มลิงก์ */
function isLikelyUrl(value) {
  return /^https?:\/\//i.test((value || '').toString().trim());
}

const SHEET_ICON_SVG_ = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 9v12"/></svg>';

/** เปิดชีทจริงในแท็บใหม่ ตรงแถว/คอลัมน์ที่มีข้อมูล (เปิดหน้าต่างรอก่อนทันทีเพื่อไม่ให้ถูกบล็อกป๊อปอัป) */
async function openInSheet_(book, sheet, row, btn) {
  if (!book || !sheet || !row) return;
  const w = window.open('', '_blank');
  // ระหว่างรอ แสดงข้อความในแท็บที่เปิด ไม่ให้เป็นหน้าว่าง (ไฟล์ใหญ่ครั้งแรกอาจรอหลายสิบวินาที)
  const note = (msg) => { if (w) { try { w.document.open(); w.document.write('<!doctype html><meta charset="utf-8"><title>เปิดชีท</title><body style="margin:0;display:grid;place-items:center;height:100vh;background:#15171c;color:#dfe3ea;font-family:sans-serif"><p style="text-align:center;line-height:1.7">' + msg + '</p></body>'); w.document.close(); } catch (e) { /* ignore */ } } };
  note('กำลังเปิดชีท…<br><small>ไฟล์ใหญ่ครั้งแรกอาจใช้เวลาสักครู่</small>');
  if (btn) btn.disabled = true;
  try {
    const r = await jsonpRequest(apiUrl({ action: 'sheetLink', book: book, sheet: sheet, row: row }), 90000);
    if (!r.ok) throw new Error(r.error || 'หาลิงก์ชีทไม่สำเร็จ');
    if (w) { try { w.opener = null; } catch (e) { /* ignore */ } w.location.href = r.url; }
    else window.open(r.url, '_blank');
  } catch (err) {
    note('เปิดชีทไม่สำเร็จ: ' + String(err.message || err).replace(/[<>&]/g, '') + '<br><small>ปิดแท็บนี้แล้วลองกดอีกครั้ง</small>');
    showInfoToast_('เปิดชีทไม่สำเร็จ: ' + err.message);
  } finally {
    if (btn) btn.disabled = false;
  }
}

/** ช่องปุ่มจัดการท้ายแถว: ปุ่มแก้ไข (แก้ไขข้อมูลในชีตจริง) และปุ่มลบ อยู่ด้วยกัน ใช้ได้ทั้งโหมดแท็บเดียวและโหมดทั้งหมด */
function buildActionsCell(row, tr) {
  const actionsTd = document.createElement('td');
  actionsTd.className = 'data-table__actions-col';
  actionsTd.addEventListener('click', (e) => e.stopPropagation()); // กดปุ่มแก้ไข/ลบ ไม่ต้องเปิดกล่องรายละเอียด
  const wrap = document.createElement('div');
  wrap.className = 'data-table__actions';

  const sheetBtn = document.createElement('button');
  sheetBtn.type = 'button';
  sheetBtn.className = 'data-table__sheet';
  sheetBtn.innerHTML = SHEET_ICON_SVG_;
  sheetBtn.title = 'เปิดในชีท (ไปที่แถวนี้)';
  sheetBtn.addEventListener('click', () => openInSheet_(row.book || currentBook, row.sheet, row.row, sheetBtn));
  wrap.appendChild(sheetBtn);

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'data-table__edit';
  editBtn.textContent = '✎';
  editBtn.title = 'แก้ไขแถวนี้';
  editBtn.addEventListener('click', () => openEditModal(row));
  wrap.appendChild(editBtn);

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'data-table__delete';
  delBtn.textContent = '🗑';
  delBtn.title = 'ลบแถวนี้';
  delBtn.addEventListener('click', () => deleteRow(row, tr, delBtn));
  wrap.appendChild(delBtn);

  actionsTd.appendChild(wrap);
  return actionsTd;
}

/**
 * วัดความกว้างจริงของคอลัมน์ปุ่มแก้ไข/ลบ (ท้ายตาราง) แล้วบันทึกไว้เป็น CSS variable
 * เพื่อให้คอลัมน์ Ticket ที่ตรึงไว้ (sticky) ชิดขวาถัดจากคอลัมน์ปุ่มพอดี ไม่ทับกัน
 * ต้องวัดจริงเพราะความกว้างของปุ่มเปลี่ยนได้ตามฟอนต์/ขนาดจอ
 */
function syncTicketColumnOffset_() {
  const sampleActionsCell = tableBody.querySelector('.data-table__actions-col');
  if (!sampleActionsCell) return;
  const width = sampleActionsCell.getBoundingClientRect().width;
  if (width > 0) {
    tableWrap.style.setProperty('--actions-col-width', `${width}px`);
  }
}

// ขนาดจอเปลี่ยน (เช่น พลิกมือถือ หรือย่อ/ขยายวินโดว์) อาจทำให้ความกว้างคอลัมน์ปุ่มเปลี่ยนไปด้วย วัดซ้ำให้ตรงเสมอ
window.addEventListener('resize', () => syncTicketColumnOffset_());

const createSheetModal = document.getElementById('createSheetModal');
const newSheetName = document.getElementById('newSheetName');
const gridEditor = document.getElementById('gridEditor');
const gridAddRow = document.getElementById('gridAddRow');
const gridAddCol = document.getElementById('gridAddCol');
const gridCancel = document.getElementById('gridCancel');
const gridSave = document.getElementById('gridSave');
const createSheetStatus = document.getElementById('createSheetStatus');

/* ===== สถานะที่รู้จัก — dropdown จะโชว์เฉพาะค่าที่พบจริงในข้อมูล ===== */
// หมายเหตุ: เดิมเคยใช้รายชื่อสถานะตายตัว ตอนนี้เปลี่ยนเป็นดึงค่าจริงจากข้อมูลแทน (setupStatusFilter)

let currentBook = '';
let selectedSheet = ''; // '' = ทุกแท็บในไฟล์นี้
let lastKeyword = '';
let jsonpCounter = 0;
let currentTableHeaders = []; // หัวตารางเต็ม (โหมดแท็บเดียว) หรือ ['แท็บ','แถวที่','ข้อมูล'] (โหมดทั้งหมด)
let visibleColumnIndices = []; // ตำแหน่งคอลัมน์ที่ "มีชื่อหัวตารางจริง" เท่านั้น (โหมดแท็บเดียว) — ใช้ซ่อนคอลัมน์ว่างที่ไม่มีอยู่จริงในชีต
let currentRows = []; // ผลลัพธ์ล่าสุดที่โหลดมา (ก่อนกรองสถานะ)
let statusColIndex = -1; // ตำแหน่งคอลัมน์ "สถานะ" ในโหมดแท็บเดียว (-1 = ไม่มี)
let currentHeadersMeta = []; // [{name, options}] ของแท็บที่กำลังเปิดอยู่ — ใช้ทำ dropdown เปลี่ยนสถานะแบบเร็ว
let lastTruncated = false; // true ถ้าผลลัพธ์ล่าสุดถูกตัดทิ้งบางส่วนเพราะเกินขีดจำกัด
let loadRequestSeq = 0; // ตัวนับคำขอโหลดข้อมูลล่าสุด กันคำขอเก่าที่ตอบช้ากว่ามาเขียนทับผลลัพธ์ใหม่กว่า (เช่น ตอนสลับแท็บ/ค้นหาซ้อนกันเร็วๆ)
let currentPage = 1;
let pageSize = 20; // ตัวเลือก: 20 / 50 / 100
let currentUserEmail = ''; // อีเมลของผู้ที่เข้าสู่ระบบอยู่ตอนนี้ (ใช้แสดงผลเท่านั้น)
// ตั๋วที่ระบบออกให้หลังยืนยันตัวตนกับ Google สำเร็จ ต้องแนบไปกับทุกคำสั่ง
// (ของเดิมส่งแค่อีเมลเปล่าๆ ซึ่งใครก็พิมพ์สวมรอยได้)
let currentSessionToken = '';

/**
 * ล็อกอินแบบ "เปลี่ยนหน้า" (ไม่ใช้ป๊อปอัป) — สำรองไว้สำหรับเครื่องที่เบราว์เซอร์/นโยบายบริษัทบล็อกป๊อปอัปของ Google
 * ไปหน้า Google เต็มหน้าจอ แล้ว Google ส่งกลับมาที่หน้านี้พร้อม id_token ใน # ของ URL
 * id_token ตัวเดียวกับปุ่มปกติ ฝั่ง Apps Script ตรวจแบบเดิมทุกอย่าง (ลายเซ็น Google + รายชื่อที่อนุญาต)
 * ต้องเพิ่ม URL ของเว็บใน "Authorized redirect URIs" ของ OAuth Client ใน Google Cloud Console ก่อน
 */
const REDIRECT_LOGIN_NONCE_KEY = 'sheetSearchLoginNonce';
function redirectLoginUri_() {
  return location.origin + location.pathname.replace(/index\.html$/, '');
}
function startRedirectLogin_() {
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  try { sessionStorage.setItem(REDIRECT_LOGIN_NONCE_KEY, nonce); } catch (e) { /* ignore */ }
  const q = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectLoginUri_(),
    response_type: 'id_token',
    scope: 'openid email profile',
    nonce: nonce,
    prompt: 'select_account'
  });
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + q.toString();
}
/** กลับมาจากหน้า Google แล้ว: เอา id_token จาก # ไปล็อกอิน คืน true ถ้าจัดการแล้ว */
function consumeRedirectLogin_() {
  if (!location.hash || location.hash.indexOf('id_token=') === -1 && location.hash.indexOf('error=') === -1) return false;
  const h = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname + location.search); // ล้าง token ออกจากแถบที่อยู่ทันที
  loginModal.hidden = false;
  if (h.get('error')) {
    setLoginStatus('เข้าสู่ระบบไม่สำเร็จ: ' + h.get('error') + (h.get('error') === 'redirect_uri_mismatch' ? ' (ผู้ดูแลต้องเพิ่ม URL เว็บใน Authorized redirect URIs)' : ''), 'error');
    return true;
  }
  const idToken = h.get('id_token');
  let expected = '';
  try { expected = sessionStorage.getItem(REDIRECT_LOGIN_NONCE_KEY) || ''; sessionStorage.removeItem(REDIRECT_LOGIN_NONCE_KEY); } catch (e) { /* ignore */ }
  let nonce = '';
  try { nonce = JSON.parse(atob(idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).nonce || ''; } catch (e) { /* ignore */ }
  if (!expected || nonce !== expected) {
    setLoginStatus('การเข้าสู่ระบบหมดอายุหรือไม่ถูกต้อง กรุณากดเข้าสู่ระบบอีกครั้ง', 'error');
    return true;
  }
  tryLoginGoogle(idToken);
  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  const redirectBtn = document.getElementById('googleRedirectLogin');
  if (redirectBtn) redirectBtn.addEventListener('click', startRedirectLogin_);
  if (consumeRedirectLogin_()) return;
  // ล้างข้อมูลล็อกอินแบบเก่า (เก็บแค่อีเมล) ทิ้ง เพราะใช้ไม่ได้กับระบบตั๋วแล้ว
  localStorage.removeItem('sheetSearchEmail');
  const savedToken = localStorage.getItem('sheetSearchToken');
  if (savedToken) {
    // เคยล็อกอินผ่าน Google จริงมาก่อนในเบราว์เซอร์นี้แล้ว (ตอนกดปุ่ม Sign in with Google ครั้งแรก)
    // ตอนรีเฟรชหน้าเว็บ ไม่ต้องให้กดปุ่ม Google ซ้ำทุกครั้ง แค่เช็คว่าอีเมลนี้ยังอยู่ใน
    // รายชื่อที่อนุญาต (ALLOWED_EMAILS) อยู่ไหมก็พอ (เหมือนตอนก่อนเปลี่ยนมาใช้ Google Sign-In)
    trySessionRestore(savedToken);
  } else {
    loginModal.hidden = false;
  }
  // ปุ่ม Sign in with Google จะถูกวาดตอน Google Identity Services โหลดเสร็จ (ดู onGoogleLibraryLoad ด้านล่าง)
  // ไว้ใช้ตอนล็อกอินครั้งแรก หรือตอน trySessionRestore ด้านบนล้มเหลว (เช่นอีเมลถูกถอนสิทธิ์ไปแล้ว)
});

/**
 * รายชื่อโฟลเดอร์/ไฟล์ล่าสุด จำไว้ในเบราว์เซอร์ (มีแค่ชื่อไฟล์ ไม่มีข้อมูลเคส)
 * ใช้ตอนรีเฟรชหน้าเว็บ: วาดแถบโฟลเดอร์และเปิดไฟล์ล่าสุดได้ทันที ไม่ต้องรอ Apps Script 2 รอบ
 * ล้างทิ้งตอนออกจากระบบ
 */
const FOLDERS_CACHE_KEY = 'sheetSearchFoldersCache';
function saveFoldersCache_(folders, books) {
  try {
    localStorage.setItem(FOLDERS_CACHE_KEY, JSON.stringify({ folders, books, email: currentUserEmail || '' }));
  } catch (e) { /* ไม่เป็นไร */ }
}
function readFoldersCache_() {
  try {
    const c = JSON.parse(localStorage.getItem(FOLDERS_CACHE_KEY) || 'null');
    return (c && Array.isArray(c.folders) && c.folders.length && Array.isArray(c.books)) ? c : null;
  } catch (e) { return null; }
}

/**
 * รีเฟรชหน้าเว็บ: เข้าสู่ระบบด้วยตั๋วที่จำไว้
 *
 * ถ้ามีรายชื่อโฟลเดอร์ที่จำไว้ → แสดงหน้าเว็บ + เปิดไฟล์/แท็บล่าสุดทันที (ข้อมูลตารางมาจาก Supabase)
 * แล้วค่อยตรวจตั๋วกับ Apps Script เบื้องหลัง ถ้าตั๋วใช้ไม่ได้แล้วค่อยเด้งกลับหน้าล็อกอิน
 * ตรวจตั๋ว + โหลดรายชื่อไฟล์ + เชื่อม Supabase ยิงพร้อมกันทั้งหมด ไม่รอกันเป็นทอดๆ
 */
async function trySessionRestore(token) {
  currentSessionToken = token;
  const cached = readFoldersCache_();
  const supaTask = ensureSupabaseSession_();
  const sessionTask = jsonpRequest(rawApiUrl({ action: 'session', token }));
  sessionTask.catch(() => {}); // กัน unhandled rejection ระหว่างที่ยังไม่ได้ await
  let booksTask = null;

  if (cached) {
    loginModal.hidden = true;
    topbarAccount.hidden = false;
    if (cached.email) { currentUserEmail = cached.email; setTopbarAccountEmail(cached.email); }
    appLayout.hidden = false;
    renderFolderBar(cached.folders);
    await waitForSupabaseOrGiveUp_(supaTask);
    restoreLastView(cached.books);
  } else {
    setLoginStatus('กำลังเข้าสู่ระบบ...', null);
    booksTask = loadBooks(); // ยิงพร้อมกับตรวจตั๋ว ไม่ต้องรอกัน
  }

  let result;
  try {
    result = await sessionTask;
  } catch (err) {
    if (cached) {
      // เน็ตสะดุดชั่วคราว ตั๋วอาจยังดีอยู่ — ใช้งานต่อได้ ไม่เด้งผู้ใช้ออก
      console.warn('[หน้าเว็บ] ตรวจตั๋วไม่สำเร็จ (จะลองใหม่รอบหน้า):', err.message);
      loadBooks(); initGlobalDashboard(); loadDailyReport();
      return;
    }
    result = { ok: false };
  }

  if (!result || !result.ok) {
    // ตั๋วหมดอายุหรือถูกถอนสิทธิ์ → ออกจากระบบให้สะอาด แล้วกลับหน้าล็อกอิน
    if (cached) { logoutButton.click(); return; }
    localStorage.removeItem('sheetSearchToken');
    currentSessionToken = '';
    loginModal.hidden = false;
    setLoginStatus('', null);
    return;
  }

  currentUserEmail = result.email;
  loginModal.hidden = true;
  topbarAccount.hidden = false;
  setTopbarAccountEmail(currentUserEmail);
  setAdminLinkVisible(result.isAdmin);
  appLayout.hidden = false;
  setLoginStatus('', null);

  if (cached) {
    // อัปเดตรายชื่อไฟล์ เผื่อมีไฟล์เพิ่ม/เปลี่ยนชื่อ (Apps Script ใหม่แนบมากับ session แล้ว)
    if (Array.isArray(result.folders) && result.folders.length) applyBooksResult_(result);
    else loadBooks();
  } else {
    const books = await booksTask;
    await waitForSupabaseOrGiveUp_(supaTask);
    restoreLastView(books);
  }
  initGlobalDashboard();
  loadDailyReport();
}

/* ===== เข้าสู่ระบบ / ออกจากระบบ ด้วย Google Sign-In จริง ===== */

/**
 * Google Identity Services (สคริปต์ https://accounts.google.com/gsi/client) จะเรียกฟังก์ชันนี้
 * เองอัตโนมัติทันทีที่โหลดเสร็จ (เป็นชื่อฟังก์ชันที่ไลบรารีนี้กำหนดไว้ ไม่ต้องเรียกเอง)
 */
window.onGoogleLibraryLoad = function () {
  if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.indexOf('ใส่ Client ID') === 0) {
    setLoginStatus('ผู้ดูแลยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID ใน config.js', 'error');
    return;
  }
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleCredential,
    // auto_select: false — ปิดไว้เพื่อไม่ให้ปุ่มแสดงชื่อ/อีเมลของบัญชี Google ที่ล็อกอินอยู่ในเบราว์เซอร์
    // (ถ้าเปิดไว้ ปุ่มจะกลายเป็น "ลงชื่อเข้าใช้เป็น <ชื่อ> <อีเมล>" แทนปุ่ม Sign in with Google ปกติ)
    auto_select: false,
    cancel_on_tap_outside: false,
  });
  google.accounts.id.renderButton(googleSignInButton, {
    theme: 'filled_blue',
    size: 'large',
    text: 'signin_with',
    shape: 'pill',
    width: 280,
  });
  // หมายเหตุ: ไม่ได้เรียก google.accounts.id.prompt() (One Tap) เพื่อล็อกอินอัตโนมัติตอนรีเฟรช
  // เพราะ One Tap ไม่เสถียร (มีเงื่อนไข/cooldown เยอะ บางเบราว์เซอร์ไม่ขึ้นให้) — ใช้ trySessionRestore()
  // ด้านบนแทน ซึ่งเช็คกับรายชื่อที่อนุญาตตรงๆ ไม่ต้องพึ่ง Google popup ทุกครั้งที่รีเฟรช
};

/**
 * เตรียมตั๋ว Supabase ให้พร้อมใช้งาน — มี ID token ก็แลกใหม่ ไม่มีก็กู้ของเดิมที่จำไว้
 *
 * ห้ามโยน error ออกไปเด็ดขาด เพราะฟังก์ชันนี้ถูกเรียกระหว่างขั้นตอนล็อกอิน
 * ถ้า Supabase มีปัญหา (เช่นยังไม่ได้ตั้งค่า Client ID หรือเน็ตมีปัญหา)
 * ต้องให้ผู้ใช้เข้าใช้งานได้ตามปกติผ่าน Apps Script ไม่ใช่ล็อกอินไม่ผ่านทั้งระบบ
 */
/**
 * รอการเชื่อมต่อ Supabase ได้ไม่เกิน 2.5 วินาที แล้วไปต่อไม่ว่าจะเสร็จหรือไม่
 *
 * ทำไมต้องจำกัดเวลา: Supabase เป็นแค่ตัวเร่งความเร็ว ไม่ใช่สิ่งที่ระบบขาดไม่ได้
 * ถ้าปล่อยให้รอจนเสร็จ (ซึ่งรอได้ถึง 15 วินาทีตามเวลาตัดคำขอ) ผู้ใช้จะเห็นหน้าจอว่างเปล่า
 * ไม่มีแถบโฟลเดอร์ ไม่มีอะไรเลย แล้วเข้าใจว่าเว็บพัง — เคยเกิดขึ้นจริงมาแล้ว
 *
 * ถ้ายังไม่ทันเสร็จใน 2.5 วินาที แท็บแรกจะไปอ่านจาก Google Sheets ตามปกติ (ช้าหน่อยครั้งเดียว)
 * แล้วตั๋วจะพร้อมเองเบื้องหลัง การกดแท็บครั้งต่อๆ ไปจึงได้ความเร็วเต็มที่
 */
function waitForSupabaseOrGiveUp_(task) {
  return Promise.race([
    Promise.resolve(task).catch(() => false),
    new Promise(resolve => setTimeout(() => resolve(false), 2500))
  ]);
}

async function ensureSupabaseSession_(idToken, email) {
  if (typeof supaSignInWithGoogle !== 'function') return false;
  try {
    if (idToken) {
      await supaSignInWithGoogle(idToken, email);
    } else {
      await supaRestoreSession();
    }
    // ตรวจหนึ่งครั้งว่าอ่านข้อมูลได้จริงไหม แล้วสรุปสาเหตุลง Console ถ้าไม่ได้
    // ไม่ต้องรอผล เพราะเป็นแค่เครื่องมือช่วยวินิจฉัย ไม่ควรถ่วงการเปิดหน้าเว็บ
    if (supaReady() && typeof supaSelfTest === 'function') supaSelfTest();
    return supaReady();
  } catch (err) {
    console.warn('[Supabase] เข้าสู่ระบบไม่สำเร็จ จะใช้ Apps Script แทน:', err.message);
    return false;
  }
}

/** เรียกโดย Google หลังผู้ใช้กดเข้าสู่ระบบสำเร็จ (ปุ่ม Sign in with Google หรือ One Tap) พร้อม ID token ที่เซ็นชื่อมาจริงจาก Google */
function handleGoogleCredential(response) {
  tryLoginGoogle(response.credential);
}

async function tryLoginGoogle(idToken) {
  setLoginStatus('กำลังตรวจสอบกับ Google...', null);
  try {
    const result = await jsonpRequest(rawApiUrl({ action: 'loginGoogle', credential: idToken }));
    if (!result.ok) throw new Error(result.error || 'เข้าสู่ระบบไม่สำเร็จ');

    if (!result.token) throw new Error('ระบบไม่ได้ออกตั๋วเข้าใช้งานมาให้ กรุณาตรวจสอบว่าได้ Deploy โค้ดฝั่ง Apps Script เวอร์ชันล่าสุดแล้ว');
    currentSessionToken = result.token;
    currentUserEmail = result.email;
    localStorage.setItem('sheetSearchToken', currentSessionToken);
    rememberGoogleAvatar_(idToken, result.email);
    loginModal.hidden = true;
    topbarAccount.hidden = false;
    setTopbarAccountEmail(currentUserEmail);
    setAdminLinkVisible(result.isAdmin);
    appLayout.hidden = false;
    // แลก ID token ใบเดียวกันเป็นตั๋วของ Supabase ผู้ใช้ไม่ต้องกดล็อกอินเพิ่ม
    // ยิงคู่ขนานไปกับการโหลดรายชื่อไฟล์ ไม่ใช่รอให้เสร็จก่อน (ดู waitForSupabaseOrGiveUp_)
    const supaTask = ensureSupabaseSession_(idToken, result.email);
    // Apps Script เวอร์ชันใหม่แนบรายชื่อไฟล์มากับผลล็อกอินแล้ว ไม่ต้องรอขออีกรอบ
    const books = Array.isArray(result.folders) && result.folders.length
      ? applyBooksResult_(result)
      : await loadBooks();
    await waitForSupabaseOrGiveUp_(supaTask);
    restoreLastView(books, true);
    initGlobalDashboard();
    loadDailyReport();
  } catch (err) {
    localStorage.removeItem('sheetSearchToken');
    currentSessionToken = '';
    loginModal.hidden = false;
    setLoginStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    // ถ้าล็อกอินอัตโนมัติ (One Tap) ล้มเหลว (เช่นอีเมลถูกถอนสิทธิ์ไปแล้ว) ให้เลิกจำไว้ จะได้ไม่วนล็อกอินซ้ำเงียบๆ อีก
    if (window.google && google.accounts && google.accounts.id) {
      google.accounts.id.disableAutoSelect();
    }
  }
}

logoutButton.addEventListener('click', () => {
  // บอกเซิร์ฟเวอร์ก่อนล้างตั๋ว ไม่งั้นคำขอจะไม่มีตั๋วแนบไปและถูกปฏิเสธ
  // ไม่ต้องรอผล (ไม่ใส่ await) เพราะผู้ใช้ควรออกจากระบบทันที ไม่ต้องค้างรอเซิร์ฟเวอร์
  // ถ้าบันทึกไม่สำเร็จก็ยังออกจากระบบได้ปกติ แค่ไม่มีบรรทัดขาออกใน Log
  if (currentSessionToken) {
    jsonpRequest(apiUrl({ action: 'logout' }))
      .catch(() => { /* บันทึกไม่ได้ก็ไม่ควรขวางการออกจากระบบ */ });
  }
  localStorage.removeItem('sheetSearchToken');
  localStorage.removeItem(FOLDERS_CACHE_KEY);
  localStorage.removeItem(AVATAR_KEY);
  // ล้างรายการถังขยะที่โหลดค้างไว้ (มีตัวอย่างข้อมูลที่ถูกลบ) ไม่ให้คนถัดไปเห็น
  if (dataTrashList) dataTrashList.innerHTML = '';
  if (bookTrashList) bookTrashList.innerHTML = '';
  trashPrefetchedAt_ = 0;
  // ต้องล้างตั๋ว Supabase ด้วย ไม่งั้นคนถัดไปที่ใช้เครื่องนี้ยังอ่านข้อมูลจาก Supabase ได้ทั้งที่ออกจากระบบแล้ว
  if (typeof supaClearSession === 'function') supaClearSession();
  if (typeof supaClearMetaCache === 'function') supaClearMetaCache();
  currentSessionToken = '';
  clearSavedView_();
  localStorage.removeItem('sheetSearchLastBook');
  localStorage.removeItem('sheetSearchLastSheet');
  localStorage.removeItem('sheetSearchLastKeyword');
  currentUserEmail = '';
  currentBook = '';
  selectedSheet = '';
  appLayout.hidden = true;
  topbarAccount.hidden = true;
  // ซ่อนแถบโฟลเดอร์และล้างเฉพาะ "รายการข้างใน" เท่านั้น
  //
  // ห้ามใช้ folderBar.innerHTML = '' เด็ดขาด เพราะจะลบกล่อง folderList กับฟอร์มเพิ่มไฟล์ทิ้งไปด้วย
  // ซึ่งโค้ดจดตำแหน่งไว้ตั้งแต่ตอนเปิดหน้าเว็บ (getElementById ครั้งเดียว)
  // พอล็อกอินใหม่ โฟลเดอร์จะถูกใส่ลงในกล่องใบเก่าที่หลุดจากหน้าจอไปแล้ว ใส่สำเร็จแต่ไม่มีใครเห็น
  // ผู้ใช้ต้องรีเฟรชทุกครั้งหลังล็อกอิน — เคยเกิดขึ้นจริงและหาสาเหตุอยู่นาน
  if (folderBar) folderBar.hidden = true;
  // ปิดกล่องประวัติการแก้ไขด้วย ไม่งั้นล็อกอินครั้งถัดไปจะเห็นกล่องค้างเปิดอยู่พร้อมข้อมูลของรอบก่อน
  if (typeof setHistoryOpen_ === 'function') setHistoryOpen_(false);
  if (folderList) {
    // ฟอร์มเพิ่มไฟล์อาจถูกย้ายไปแปะอยู่ในโฟลเดอร์ ต้องย้ายกลับก่อนล้างรายการ
    // ไม่งั้นฟอร์มจะถูกลบไปด้วย แล้วปุ่มเพิ่มไฟล์จะใช้ไม่ได้อีกเลยจนกว่าจะรีเฟรช
    // (เหตุผลเดียวกับที่ renderFolderBar ทำ)
    if (addFilePanel && folderList.contains(addFilePanel)) {
      addFilePanel.hidden = true;
      anchorAddFilePanel_(null);
    }
    folderList.innerHTML = '';
  }
  setAdminLinkVisible(false);
  setLoginStatus('', null);
  loginModal.hidden = false;
  // ต้องหยุดตัวจับเวลารีเฟรช Dashboard ด้วย ไม่งั้นมันจะยิง request ต่อไปเรื่อยๆ ทั้งที่ออกจากระบบแล้ว
  // และ error ที่เกิดขึ้นจะไปโผล่ซ้อนอยู่หลังหน้าจอเข้าสู่ระบบ
  if (globalDashboardTimer) {
    clearInterval(globalDashboardTimer);
    globalDashboardTimer = null;
  }
  if (window.google && google.accounts && google.accounts.id) {
    google.accounts.id.disableAutoSelect();
  }
});

/**
 * เมื่อรีเฟรชหน้าเว็บไซต์แล้วล็อกอินอัตโนมัติสำเร็จ ให้กลับไปที่ไฟล์และแท็บล่าสุดที่เปิดไว้
 * (จำไว้ใน localStorage ของเบราว์เซอร์นี้เท่านั้น) แทนที่จะย้อนกลับไปหน้าเริ่มต้นเปล่าๆ ทุกครั้ง
 */
const VIEW_KEY_ = 'sheetSearchView';       // หน้าที่ใช้งานอยู่ (อยู่ได้ตลอดการรีเฟรช F5 ของแท็บนี้)
const HOME_KEY_ = 'sheetSearchHome';       // 1 = อยู่หน้าค้นหาแบบยังไม่เปิดไฟล์
const VIEW_NAV_IDS_ = { add: 'navAdd', today: 'navToday', pending: 'navPending', history: 'historyToggle', reports: 'navReports', create: 'createBookToggle', trash: 'bookTrashToggle' };

function clearSavedView_() {
  try { sessionStorage.removeItem(VIEW_KEY_); sessionStorage.removeItem(HOME_KEY_); } catch (e) { /* ignore */ }
}

/**
 * fresh = true  → เพิ่งล็อกอินเข้ามาใหม่: เริ่มที่หน้า "ค้นหาข้อมูล" เสมอ
 * fresh = false → รีเฟรช (F5): กลับไปหน้าที่ใช้อยู่ก่อนรีเฟรช
 */
function restoreLastView(books, fresh) {
  try {
    if (fresh) { clearSavedView_(); try { sessionStorage.setItem('sheetSearchSince', String(Date.now())); } catch (e) { /* ignore */ } if (window.setAppView_) window.setAppView_('search'); return; }
    let view = '', home = '';
    try { view = sessionStorage.getItem(VIEW_KEY_) || ''; home = sessionStorage.getItem(HOME_KEY_) || ''; } catch (e) { /* ignore */ }
    if (!view) { if (window.setAppView_) window.setAppView_('search'); return; }   // เข้าครั้งแรกของแท็บนี้ → หน้าค้นหา
    if (view !== 'search') {
      const btn = document.getElementById(VIEW_NAV_IDS_[view]);
      if (btn) { btn.click(); return; }
    }
    if (window.setAppView_) window.setAppView_('search');
    if (home === '1') return;                                                     // อยู่หน้าค้นหาที่ยังไม่เปิดไฟล์ → คงไว้
    const savedBook = localStorage.getItem('sheetSearchLastBook');
    if (savedBook && Array.isArray(books) && books.includes(savedBook)) {
      const savedSheet = localStorage.getItem('sheetSearchLastSheet') || '';
      const savedKeyword = savedSheet ? (localStorage.getItem('sheetSearchLastKeyword') || '') : '';
      openBook(savedBook, savedSheet, savedKeyword);
    }
  } catch (e) { /* ถ้าอ่านที่เก็บค่าไม่ได้ ก็แค่อยู่หน้าค้นหา */ }
}

function setLoginStatus(message, type) {
  loginStatus.textContent = message;
  loginStatus.className = 'modal-box__status' + (type ? ` modal-box__status--${type}` : '');
}

/* ===== เครื่องมือกลาง ===== */

const JSONP_TIMEOUT_MS = 30000; // เผื่อคำสั่งที่ใช้เวลานาน เช่น Dashboard ที่ต้องไล่อ่านทุกไฟล์
// แท็บที่มีข้อมูลหลักพันแถว (เช่น "ชีทพิจารณาปลด" ~8,500 แถว) การโหลดครั้งแรกตอนแคชยังว่าง
// ใช้เวลานานกว่า 30 วินาทีได้ จึงให้เวลามากกว่าคำสั่งทั่วไป ดีกว่าขึ้นข้อความผิดพลาดทั้งที่กำลังโหลดอยู่
const BIG_TAB_TIMEOUT_MS = 120000;

/**
 * จำนวนแถวที่ขอจากเซิร์ฟเวอร์ต่อ 1 คำขอ
 * ตั้งไว้ 2,500 เพราะคำตอบจะมีขนาดราว 1 MB ซึ่งส่งทันสบายๆ
 * (ถ้าขอทั้งแท็บ 9,000 แถวในคำขอเดียว คำตอบจะราว 4.4 MB ส่งไม่ทันจนหมดเวลา)
 */
const TAB_CHUNK_SIZE = 2500;

/**
 * ยิง request ไปหา Apps Script แบบ JSONP (ใช้แทน fetch เพราะติดปัญหา CORS)
 *
 * สำคัญ: ต้องมี timeout เสมอ เพราะถ้า Apps Script ตอบกลับมาเป็นหน้า HTML (เช่น โควตาหมด
 * หรือ deployment หมดอายุ) มันจะไม่เรียก callback และ onerror ก็ไม่ทำงาน (เพราะ HTTP 200)
 * Promise จะค้างตลอดกาล ทำให้ปุ่มขึ้น "กำลังโหลด..." ค้างและกดอะไรไม่ได้อีกเลยจนกว่าจะรีเฟรช
 */
/* ===== แคชหน้าข้อมูลในเครื่อง (ภายในรอบการใช้งานนี้เท่านั้น) =====
 *
 * ค่าโสหุ้ยของ Apps Script อยู่ที่ประมาณ 1-2 วินาทีต่อคำขอ ไม่ว่าจะขอ 1 แถวหรือ 100 แถว
 * ลดไม่ได้ด้วยการส่งข้อมูลให้น้อยลง แต่ "ตัดการรอทิ้ง" ได้ถ้าเคยโหลดหน้านั้นไปแล้ว
 *
 * วิธีทำงาน: กดแล้วเอาของที่จำไว้ขึ้นจอทันที พร้อมกับยิงคำขอจริงไปเช็คเบื้องหลัง
 * ถ้าข้อมูลเปลี่ยนค่อยวาดทับ (stale-while-revalidate) ผู้ใช้จึงไม่ต้องรอ แต่ก็ไม่เห็นข้อมูลเก่าค้าง
 *
 * เก็บไว้ในหน่วยความจำเท่านั้น ปิดแท็บเบราว์เซอร์แล้วหาย — ตั้งใจให้เป็นแบบนั้น
 * เพราะข้อมูลเคสเป็นข้อมูลลูกค้า ไม่ควรไปค้างอยู่ใน localStorage ของเครื่องใคร
 */
const TAB_PAGE_CACHE_MAX = 60; // จำนวนหน้าที่จำไว้ (เกินกว่านี้ทิ้งอันที่เก่าสุด)
const tabPageCache_ = new Map();

// ลำดับวันที่ของตาราง: false = เก่าสุดไปใหม่สุด (ค่าเดิม), true = ใหม่สุดไปเก่าสุด — จำไว้ข้ามการรีเฟรช ใช้กับทุกไฟล์ทุกแท็บ
let sortNewestFirst = false;
try { sortNewestFirst = localStorage.getItem('sheetSearchSortNewest') === '1'; } catch (e) { /* ignore */ }

function tabCacheKey_(book, sheetName, keyword, status, size, page) {
  return [book, sheetName, keyword || '', status || '', size, page, sortNewestFirst ? 'd' : 'a'].join('\u0000');
}

function tabCacheGet_(key) {
  const hit = tabPageCache_.get(key);
  if (!hit) return null;
  // ใช้แล้วเลื่อนไปท้ายคิว อันที่ใช้บ่อยจะไม่โดนทิ้งก่อน
  tabPageCache_.delete(key);
  tabPageCache_.set(key, hit);
  return hit;
}

function tabCacheSet_(key, payload) {
  tabPageCache_.set(key, payload);
  while (tabPageCache_.size > TAB_PAGE_CACHE_MAX) {
    tabPageCache_.delete(tabPageCache_.keys().next().value);
  }
}

/** ล้างแคชทั้งหมด — ต้องเรียกทุกครั้งที่มีการเขียนข้อมูล ไม่งั้นจะเห็นค่าเก่าหลังบันทึก */
function clearTabPageCache_() {
  tabPageCache_.clear();
}

// คำสั่งที่เปลี่ยนแปลงข้อมูล ถ้ายิงคำสั่งพวกนี้เมื่อไหร่ แคชที่จำไว้ใช้ไม่ได้แล้ว
// ดักที่จุดเดียวตรงนี้ปลอดภัยกว่าไปไล่ล้างตามแต่ละปุ่ม เพราะไม่มีทางลืม
const CACHE_BUSTING_ACTIONS = [
  'add', 'deleteRow', 'updateRow', 'setRowColor', 'deleteColumn', 'restore',
  'restoreBook', 'addBook', 'createBook', 'removeBook', 'renameBook',
  'createSheet', 'repairDropdowns', 'uploadRows', 'splitYear'
];

// คำสั่งอ่านข้อมูลที่ย้ายไปดึงจาก Supabase แล้ว (เร็วกว่า Apps Script หลายเท่า)
// ถ้า Supabase ใช้ไม่ได้ด้วยเหตุใดก็ตาม จะถอยไปยิง Apps Script เส้นเดิมให้อัตโนมัติ
// ผู้ใช้จึงไม่มีทางเจอหน้าจอว่าง แค่ช้าลงเท่าเดิมกับก่อนย้าย
const SUPABASE_ACTIONS = ['tabView', 'sheetStatusTally', 'sheets', 'headers', 'tableHeaders', 'rowFull'];

// คำสั่งเขียนที่แตะแค่ "ข้อมูลแถว" ไม่ได้เปลี่ยนโครงสร้างแท็บ (คอลัมน์ ชื่อแท็บ รายชื่อไฟล์)
// ไม่ต้องล้างโครงสร้างที่โหลดไว้ ไม่งั้นทุกครั้งที่บันทึก การกดครั้งถัดไปต้องรอโหลดโครงสร้างใหม่ทั้งหมด
const ROW_ONLY_WRITE_ACTIONS = ['add', 'updateRow', 'deleteRow', 'setRowColor'];

/**
 * ไฟล์ที่เพิ่งถูกแก้ไข จะยังอ่านจาก Google Sheets ต่อไปอีกพักหนึ่ง
 *
 * ทำไมต้องมี: Supabase เป็น "สำเนา" ที่ตามหลังอยู่ ซิงก์รอบละ 15 นาที
 * ถ้าไม่กันไว้ ผู้ใช้กดบันทึกแล้วตารางจะรีเฟรชไปอ่านสำเนาเก่าที่ยังไม่มีการแก้ไขนั้น
 * ขึ้นค่าเดิมกลับมาเหมือนบันทึกไม่ติด ซึ่งน่าตกใจกว่าช้าไปสองสามวินาทีมาก
 *
 * ตั้งไว้ 2 นาที — ตอนนี้ทั้งการบันทึกจากหน้าเว็บและการแก้ในชีทตรงๆ (ตัวดัก onEdit/onChange)
 * ส่งเข้า Supabase ภายในไม่กี่วินาทีแล้ว (เดิม 20 นาที เผื่อรอบซิงก์ 15 นาที ทำให้ทั้งไฟล์ช้าไปนาน)
 * กันทั้งไฟล์ ไม่ใช่เฉพาะแท็บ เพราะบางคำสั่ง (เช่น แยกแท็บตามปี) กระทบหลายแท็บพร้อมกัน
 */
const SUPABASE_STALE_GUARD_MS = 2 * 60 * 1000;
const supaStaleBooks_ = new Map(); // ชื่อไฟล์ -> เวลาที่หมดระยะกัน

function markBookRecentlyEdited_(book) {
  if (book) supaStaleBooks_.set(book, Date.now() + SUPABASE_STALE_GUARD_MS);
}

function bookRecentlyEdited_(book) {
  const until = supaStaleBooks_.get(book);
  if (!until) return false;
  if (Date.now() > until) { supaStaleBooks_.delete(book); return false; }
  return true;
}

function jsonpRequest(url, timeoutMs) {
  const actionMatch = /[?&]action=([^&]*)/.exec(url);
  const action = actionMatch ? decodeURIComponent(actionMatch[1]) : '';
  let book = '';
  try { book = new URL(url).searchParams.get('book') || ''; } catch (e) { /* ไม่เป็นไร */ }

  if (action && CACHE_BUSTING_ACTIONS.indexOf(action) !== -1) {
    clearTabPageCache_();
    // โครงสร้างแท็บอาจเปลี่ยน (เพิ่ม/ลบคอลัมน์ สร้างแท็บ เพิ่ม/ลบไฟล์) ต้องให้ถามใหม่
    // แต่คำสั่งที่แตะแค่ข้อมูลแถวไม่ต้องล้าง
    if (ROW_ONLY_WRITE_ACTIONS.indexOf(action) === -1 && typeof supaClearMetaCache === 'function') {
      supaClearMetaCache();
    }
    // บางคำสั่ง (เพิ่ม/ลบ/เปลี่ยนชื่อไฟล์) ไม่ได้ส่งชื่อไฟล์มาในพารามิเตอร์ book
    // กรณีนั้นกันไฟล์ที่กำลังเปิดอยู่แทน ซึ่งเป็นไฟล์ที่ผู้ใช้จะเห็นผลทันที
    const editedBook = book || currentBook;
    return jsonpRequestRaw_(url, timeoutMs).then(result => {
      // Apps Script ส่งแถวที่เพิ่งบันทึกเข้า Supabase ให้ทันทีแล้ว (supabaseSynced)
      // อ่านจาก Supabase ต่อได้เลย ไม่ต้องถอยไปอ่านชีทที่ช้ากว่ามาก
      // ถ้าส่งไม่ได้ หรือเป็นคำสั่งที่ยังไม่รองรับ ค่อยกันไฟล์นั้นไว้ 20 นาทีเหมือนเดิม
      if (!(result && result.supabaseSynced)) markBookRecentlyEdited_(editedBook);
      return result;
    }, err => {
      // ไม่รู้ว่าบันทึกสำเร็จหรือไม่ (เช่นหมดเวลารอ) กันไว้ก่อนเพื่อไม่ให้เห็นค่าเก่า
      markBookRecentlyEdited_(editedBook);
      throw err;
    });
  }

  if (action && SUPABASE_ACTIONS.indexOf(action) !== -1 &&
      typeof supaReady === 'function' && supaReady() && !bookRecentlyEdited_(book)) {
    return serveFromSupabase_(action, url, timeoutMs);
  }

  return jsonpRequestRaw_(url, timeoutMs);
}

/**
 * ดึงข้อมูลจาก Supabase แทน Apps Script โดยคืนค่าในรูปแบบเดิมเป๊ะ
 * ถ้าล้มเหลวจะยิง Apps Script ต่อให้เอง ไม่โยน error ออกไปให้ผู้เรียก
 *
 * เหตุผลที่ต้องถอยเองตรงนี้ ไม่ปล่อยให้ผู้เรียกจัดการ: จุดเรียก jsonpRequest มีกว่า 30 ที่
 * ถ้าให้แต่ละที่ดักเอง จะมีที่ลืมแน่นอน แล้วกลายเป็นหน้าจอค้างโดยไม่มีข้อความบอก
 */
async function serveFromSupabase_(action, url, timeoutMs) {
  try {
    const params = new URL(url).searchParams;
    if (action === 'tabView') {
      return await supaTabView({
        book: params.get('book'),
        sheet: params.get('sheet'),
        q: params.get('q'),
        status: params.get('status'),
        offset: params.get('offset'),
        limit: params.get('limit'),
        order: params.get('order'),
        slim: params.get('slim') !== '0'
      });
    }
    if (action === 'sheetStatusTally') {
      return await supaStatusTally(params.get('book'), params.get('sheet'));
    }
    if (action === 'sheets') {
      return await supaSheetList(params.get('book'));
    }
    if (action === 'headers') {
      return await supaHeaders(params.get('book'), params.get('sheet'));
    }
    if (action === 'tableHeaders') {
      return await supaTableHeaders(params.get('book'), params.get('sheet'));
    }
    if (action === 'rowFull') {
      return await supaRowFull(params.get('book'), params.get('sheet'), params.get('row'));
    }
    throw new Error('ไม่รู้จักคำสั่ง ' + action);
  } catch (err) {
    console.warn('[Supabase] ดึงข้อมูลไม่สำเร็จ ถอยไปใช้ Apps Script:', err.message);
    return jsonpRequestRaw_(url, timeoutMs);
  }
}

function jsonpRequestRaw_(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const callbackName = `jsonpCallback_${Date.now()}_${jsonpCounter++}`;
    const script = document.createElement('script');
    let timer = null;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      delete window[callbackName];
      script.remove();
    };
    window[callbackName] = (data) => { cleanup(); resolve(data); };
    script.onerror = () => { cleanup(); reject(new Error('เชื่อมต่อ API ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่')); };
    timer = setTimeout(() => {
      cleanup();
      reject(new Error('เซิร์ฟเวอร์ไม่ตอบกลับภายในเวลาที่กำหนด อาจใช้เวลานานเกินไปหรือระบบมีปัญหาชั่วคราว กรุณาลองใหม่อีกครั้ง'));
    }, timeoutMs || JSONP_TIMEOUT_MS);
    script.src = `${url}&callback=${callbackName}`;
    document.body.appendChild(script);
  });
}

/**
 * สร้าง "ลายนิ้วมือ" ของแถวจากค่าในทุกเซลล์ ส่งไปให้ backend ตรวจก่อนลบ/แก้ไข
 * ว่าแถวนั้นยังเป็นแถวเดียวกับที่เห็นบนหน้าจอจริงไหม (กันกรณีมีคนอื่นลบแถวข้างบนไปแล้วแถวเลื่อน)
 * ต้องใช้สูตรเดียวกันเป๊ะกับฝั่ง backend (ฟังก์ชัน rowFingerprint_ ใน Code.gs)
 */
function rowFingerprint_(cells) {
  const str = (cells || []).map(c => (c === null || c === undefined) ? '' : c.toString().trim()).join('\u0001');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

function rawApiUrl(params) {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  parts.push(`key=${encodeURIComponent(ACCESS_KEY)}`);
  return `${API_URL}?${parts.join('&')}`;
}

function apiUrl(params) {
  return rawApiUrl(Object.assign({ token: currentSessionToken }, params));
}

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightMatch(text, keyword) {
  const safeText = escapeHtml(text);
  if (!keyword) return safeText;
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedKeyword})`, 'ig');
  return safeText.replace(regex, '<mark>$1</mark>');
}

/**
 * แปลงวันที่ให้แสดงผลเป็น วัน/เดือน/ปี (dd/MM/yyyy) เสมอทั้งเว็บ
 * รับได้ทั้งรูปแบบ yyyy-MM-dd ที่ backend ส่งมา และค่าที่ <input type="date"> ให้มา
 * (เก็บค่าจริงไว้เป็น yyyy-MM-dd เหมือนเดิม เปลี่ยนแค่ตอนแสดงผล)
 */
function formatDateDisplay(value) {
  const str = (value || '').toString().trim();
  if (!str) return '';
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return str;
}

/** แปลงวันที่+เวลา ให้เป็น วัน/เดือน/ปี เวลา (ใช้ปี ค.ศ. ให้ตรงกับที่อื่นทั้งเว็บ) */
function formatDateTime(isoString) {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const pad = (n) => n.toString().padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch (e) {
    return isoString;
  }
}

/* ===== ซ้าย: รายชื่อไฟล์ ===== */

/** วาดแถบโฟลเดอร์จากผลรายชื่อไฟล์ (มาจาก action=books หรือแนบมากับ session/loginGoogle) */
function applyBooksResult_(result) {
  booksHint.textContent = '';
  renderFolderBar(result.folders || []);
  if (currentBook) markActiveFolderItem(); // วาดแถบใหม่แล้ว ไฮไลต์ไฟล์ที่เปิดอยู่ต่อ
  saveFoldersCache_(result.folders || [], result.books || []);
  if (!(result.folders || []).length) {
    console.warn('[หน้าเว็บ] เซิร์ฟเวอร์ไม่ได้ส่งรายชื่อโฟลเดอร์มา แถบโฟลเดอร์จึงว่าง ' +
      '— ตรวจค่า BOOK_FOLDERS_JSON ใน Script Properties');
  }
  return result.books || [];
}

async function loadBooks() {
  if (!API_URL || API_URL.includes('วาง_URL')) {
    booksHint.textContent = 'ยังไม่ได้ตั้งค่า API_URL ใน config.js';
    return [];
  }
  booksHint.textContent = 'กำลังโหลด...';

  // ลองใหม่หนึ่งครั้งถ้าพลาด เพราะถ้าคำขอนี้ล้มเหลว แถบโฟลเดอร์จะว่างทั้งหน้า
  // ผู้ใช้จะใช้งานอะไรไม่ได้เลยและต้องรีเฟรชเอง ซึ่งดูเหมือนเว็บพัง
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await jsonpRequest(apiUrl({ action: 'books' }));
      if (!result.ok) throw new Error(result.error || 'โหลดรายชื่อไฟล์ไม่สำเร็จ');
      return applyBooksResult_(result);
    } catch (err) {
      console.warn('[หน้าเว็บ] โหลดรายชื่อไฟล์ไม่สำเร็จ (ครั้งที่ ' + attempt + '): ' + err.message);
      if (attempt === 2) {
        booksHint.textContent = 'เกิดข้อผิดพลาด: ' + err.message;
        return [];
      }
      await new Promise(r => setTimeout(r, 600));
    }
  }
  return [];
}


/* ===== แถบโฟลเดอร์ด้านบน ===== */

/**
 * แถบโฟลเดอร์จัดกลุ่มไฟล์ชีตตามเกม/ประเภท (เติมเงิน / Zone 4 / TOSM / 9Yin)
 * กดที่โฟลเดอร์แล้วจะมีรายชื่อไฟล์ในโฟลเดอร์นั้นเลื่อนลงมาให้เลือก
 *
 * การจัดกลุ่มมาจากฝั่งเซิร์ฟเวอร์ (Script Property "BOOK_FOLDERS_JSON")
 * ไฟล์ที่เพิ่มเข้ามาใหม่และยังไม่ได้จัดกลุ่ม จะไปอยู่ในโฟลเดอร์ "อื่นๆ" ให้เอง ไม่หายไปไหน
 */
let knownFolders = []; // รายชื่อโฟลเดอร์ล่าสุด ใช้เติมกล่องเลือกโฟลเดอร์ในฟอร์มเพิ่ม/สร้างไฟล์

/** เติมตัวเลือกโฟลเดอร์ในฟอร์ม โดยคงค่าที่ผู้ใช้เลือกไว้ถ้ายังมีโฟลเดอร์นั้นอยู่ */
function fillFolderSelects_() {
  [addBookFolder, createBookFolder].forEach(select => {
    if (!select) return;
    const previous = select.value;
    const names = knownFolders.map(f => f.name);
    select.innerHTML = names.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
    select.value = names.indexOf(previous) !== -1 ? previous : (names[0] || '');
  });
}

// ไอคอนชีท (แบบ Google Sheets: กระดาษเขียวพับมุม มีตารางสีขาว) ใช้หน้าชื่อไฟล์ในแถบซ้าย
const SHEET_ICON_SVG = '<svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><path d="M2 0h8.5L16 5.5V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2z" fill="#0F9D58"/><path d="M10.5 0L16 5.5h-4.5a1 1 0 0 1-1-1z" fill="#87CEAC"/><path d="M3 9.5h10v7H3z" fill="#fff"/><path d="M3 12h10M3 14.3h10M7.2 9.5v7" stroke="#0F9D58" stroke-width="1" fill="none"/></svg>';

function renderFolderBar(folders) {
  if (!folderBar || !folderList) return;
  knownFolders = folders || [];
  fillFolderSelects_();
  if (!folders.length) {
    folderBar.hidden = true;
    return;
  }

  // ฟอร์มเพิ่มไฟล์อาจถูกย้ายมาแปะอยู่ในโฟลเดอร์ ต้องย้ายกลับก่อนล้างรายการ
  // ไม่งั้นฟอร์มจะถูกลบไปพร้อมกับโฟลเดอร์เดิม แล้วปุ่มเพิ่มไฟล์จะใช้ไม่ได้อีกเลย
  if (folderList.contains(addFilePanel)) {
    addFilePanel.hidden = true;
    anchorAddFilePanel_(null);
  }
  folderList.innerHTML = '';
  folders.forEach(folder => {
    const wrap = document.createElement('div');
    wrap.className = 'folder';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'folder__btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `<span class="folder__emoji">📁</span><span class="folder__name"></span>`
      + `<span class="folder__count">${folder.books.length}</span><span class="folder__caret">▾</span>`;
    btn.querySelector('.folder__name').textContent = folder.name;
    wrap.appendChild(btn);

    // แถบรายชื่อไฟล์ทั้งหมดของโฟลเดอร์นี้ ห้อยอยู่ใต้ปุ่มโฟลเดอร์ เรียงไปทางขวา
    // แสดงเฉพาะโฟลเดอร์ที่มีไฟล์ที่เปิดอยู่ (markActiveFolderItem เป็นคนเปิด/ปิด)
    // กดชื่อไฟล์ได้ทันที ไม่ต้องกดเปิดเมนูโฟลเดอร์ก่อน
    if (folder.books.length > 0) {
      const files = document.createElement('div');
      files.className = 'folder__files';
      files.hidden = false; // เปิดค้างไว้ ให้ CSS กางเมื่อชี้เมาส์
      folder.books.forEach(book => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'folder__file';
        chip.dataset.book = book;
        const ico = document.createElement('span');
        ico.className = 'sheet-ico';
        ico.setAttribute('aria-hidden', 'true');
        ico.innerHTML = SHEET_ICON_SVG;
        chip.append(ico, document.createTextNode(book));
        // เปลี่ยนชื่อ / เอาไฟล์ออก — โผล่เมื่อชี้ที่ไฟล์ (ไม่ต้องคลิกโฟลเดอร์แล้ว)
        [['✎', `เปลี่ยนชื่อไฟล์ "${book}"`, () => renameBookPrompt(book), ''],
         ['×', `เอาไฟล์ "${book}" ออกจากระบบ`, () => removeBook(book, null), ' folder__act--danger']].forEach(([t, title, fn, cls]) => {
          const act = document.createElement('span');
          act.className = 'folder__act' + cls;
          act.setAttribute('role', 'button');
          act.textContent = t; act.title = title;
          act.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); fn(); });
          chip.appendChild(act);
        });
        chip.title = 'เปิดไฟล์ ' + book;
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          closeAllFolders();
          chip.blur();
          if (book !== currentBook) openBook(book);
        });
        files.appendChild(chip);
      });
      wrap.appendChild(files);
    }

    const menu = document.createElement('div');
    menu.className = 'folder__menu';
    menu.hidden = true;

    if (folder.books.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'folder__empty';
      empty.textContent = 'ยังไม่มีไฟล์ในโฟลเดอร์นี้';
      menu.appendChild(empty);
    } else {
      folder.books.forEach(book => {
        const line = document.createElement('div');
        line.className = 'folder__line';

        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'folder__item';
        item.textContent = book;
        item.title = book;
        item.dataset.book = book;
        item.addEventListener('click', () => {
          closeAllFolders();
          openBook(book);
        });

        // ปุ่มเปลี่ยนชื่อ/เอาไฟล์ออก ย้ายมาจากรายชื่อไฟล์แถบซ้ายที่เอาออกไปแล้ว
        const renameBtn = document.createElement('button');
        renameBtn.type = 'button';
        renameBtn.className = 'folder__icon';
        renameBtn.textContent = '✎';
        renameBtn.title = `เปลี่ยนชื่อไฟล์ "${book}"`;
        renameBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeAllFolders();
          renameBookPrompt(book);
        });

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'folder__icon folder__icon--danger';
        removeBtn.textContent = '×';
        removeBtn.title = `เอาไฟล์ "${book}" ออกจากระบบ`;
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeAllFolders();
          removeBook(book, null);
        });

        line.append(item, renameBtn, removeBtn);
        menu.appendChild(line);
      });
    }

    // ปุ่มเพิ่มไฟล์ของโฟลเดอร์นี้ อยู่ล่างสุดของเมนูเสมอ (แทนปุ่มบนแถบด้านบนที่เอาออกไปแล้ว)
    // กดแล้วเปิดฟอร์มเพิ่มไฟล์โดยเลือกโฟลเดอร์นี้ไว้ให้ ไม่ต้องมาเลือกเองอีกรอบ
    const addLine = document.createElement('button');
    addLine.type = 'button';
    addLine.className = 'folder__add';
    addLine.innerHTML = '<span class="folder__add-plus">+</span> เพิ่มไฟล์';
    addLine.title = `เพิ่มไฟล์เข้าโฟลเดอร์ "${folder.name}"`;
    addLine.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllFolders();
      openAddFilePanel_(folder.name, wrap);
    });
    menu.appendChild(addLine);

    wrap.appendChild(menu);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.blur();
      return; // โฟลเดอร์ใช้ได้เฉพาะการชี้เมาส์ ไม่เปิดเมนูเมื่อคลิก
      const willOpen = menu.hidden;
      closeAllFolders();
      if (willOpen) {
        menu.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        wrap.setAttribute('data-open', 'true');
      }
      updateFolderLogo_();
    });

    folderList.appendChild(wrap);
  });

  folderBar.hidden = false;
  markActiveFolderItem();
}

function closeAllFolders() {
  if (!folderBar) return;
  folderBar.querySelectorAll('.folder__menu').forEach(m => { m.hidden = true; });
  folderBar.querySelectorAll('.folder__btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
  folderBar.querySelectorAll('.folder').forEach(f => f.removeAttribute('data-open'));
  updateFolderLogo_();
}

/** ไฮไลต์ไฟล์ที่กำลังเปิดอยู่ และโฟลเดอร์ที่ไฟล์นั้นอยู่ */
function markActiveFolderItem() {
  if (!folderBar) return;
  folderBar.querySelectorAll('.folder__item').forEach(item => {
    const isActive = item.dataset.book === currentBook;
    item.setAttribute('data-active', String(isActive));
    const folder = item.closest('.folder');
    if (isActive && folder) folder.setAttribute('data-active', 'true');
  });
  folderBar.querySelectorAll('.folder').forEach(folder => {
    const has = !!currentBook && Array.from(folder.querySelectorAll('.folder__item'))
      .some(i => i.dataset.book === currentBook);
    if (!has) folder.removeAttribute('data-active');
    const files = folder.querySelector('.folder__files');
    if (files) {
      files.hidden = false; // กางด้วยการชี้เมาส์ (CSS) ไม่ซ่อนด้วย hidden แล้ว
      files.querySelectorAll('.folder__file').forEach(chip => {
        chip.setAttribute('data-active', String(chip.dataset.book === currentBook));
      });
    }
  });
  const activeName = folderBar.querySelector('.folder[data-active="true"] .folder__name');
  if (activeName) logoFolderName_ = activeName.textContent.trim();
  updateFolderLogo_();
  if (window.syncNavActive_) window.syncNavActive_();
  // เว้นที่ใต้แถบโฟลเดอร์ให้แถบรายชื่อไฟล์ เฉพาะตอนที่มีโฟลเดอร์ถูกเปิดใช้อยู่
  folderBar.classList.toggle('folder-bar--with-files',
    !!folderBar.querySelector('.folder__files:not([hidden])'));
}

// โลโก้กลางแถบโฟลเดอร์ ตามโฟลเดอร์ของไฟล์ที่เปิดอยู่ — เพิ่มเกมอื่นได้โดยใส่ชื่อโฟลเดอร์ + ไฟล์รูปตรงนี้
const FOLDER_LOGOS = {
  'Zone 4': { src: 'images/zone4-logo.png', alt: 'Zone 4' },
  'TOSM': { src: 'images/tosm-logo.png?v=2', alt: 'Tree of Savior M', bg: 'images/tosm-bg.jpg' },
  '9Yin': { src: 'images/9yin-logo.png', alt: '9Yin' },
  'เติมเงิน': { src: 'images/topup-logo.png', alt: 'Top Up' }
};
const FOLDER_BACKGROUNDS = { 'TOSM': 'bg-tosm', 'Zone 4': 'bg-zone4', '9Yin': 'bg-9yin', 'เติมเงิน': 'bg-topup' };
let logoFolderName_ = ''; // โฟลเดอร์ที่ผู้ใช้กดล่าสุด
function updateFolderLogo_() {
  const img = document.getElementById('folderLogo');
  if (!img) return;
  // ใช้โฟลเดอร์ที่กดล่าสุด (รวมโฟลเดอร์ที่ยังไม่มีไฟล์ เช่น 9Yin) ถ้ายังไม่เคยกด ใช้โฟลเดอร์ของไฟล์ที่เปิดอยู่
  const opened = folderBar.querySelector('.folder[data-open="true"] .folder__name');
  if (opened) logoFolderName_ = opened.textContent.trim();
  const active = folderBar.querySelector('.folder[data-active="true"] .folder__name');
  const name = logoFolderName_ || (active ? active.textContent.trim() : '');
  const logo = FOLDER_LOGOS[name] || null;
  // ไม่ใช้ภาพพื้นหลังเกมแล้ว (เหลือเฉพาะโลโก้เกมกลางแถบบน)
  document.body.classList.remove('bg-game', 'has-folder-bg', 'bg-tosm', 'bg-zone4', 'bg-9yin', 'bg-topup');
  if (!logo) { img.hidden = true; img.removeAttribute('src'); return; }
  if (img.getAttribute('src') !== logo.src) { img.src = logo.src; img.alt = logo.alt; }
  img.hidden = false;
}

// คลิกที่อื่นในหน้าเว็บให้ปิดเมนูโฟลเดอร์ที่เปิดค้างอยู่
document.addEventListener('click', () => closeAllFolders());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllFolders(); });

async function renameBookPrompt(book) {
  const newName = (prompt(`ตั้งชื่อใหม่สำหรับไฟล์ "${book}"`, book) || '').trim();
  if (!newName || newName === book) return;

  try {
    const result = await jsonpRequest(apiUrl({ action: 'renameBook', oldName: book, newName }));
    if (!result.ok) throw new Error(result.error || 'เปลี่ยนชื่อไม่สำเร็จ');

    if (currentBook === book) currentBook = newName;
    await loadBooks(); // ชื่อใหม่ต้องขึ้นในโฟลเดอร์ด้านบนทันที
  } catch (err) {
    alert('เกิดข้อผิดพลาด: ' + err.message);
  }
}

async function removeBook(book, itemEl) {
  const confirmed = confirm(`เอาไฟล์ "${book}" ออกจากระบบนี้?\n\n(ไฟล์ Google Sheet จริงจะไม่ถูกลบ กู้คืนได้จากถังขยะไฟล์)`);
  if (!confirmed) return;

  try {
    const result = await jsonpRequest(apiUrl({ action: 'removeBook', name: book }));
    if (!result.ok) throw new Error(result.error || 'เอาไฟล์ออกไม่สำเร็จ');

    if (itemEl) itemEl.remove();
    await loadBooks(); // อัปเดตโฟลเดอร์ด้านบนให้ตรงกับไฟล์ที่เหลืออยู่จริง
    if (currentBook === book) {
      currentBook = '';
      selectedSheet = '';
      workspace.hidden = true;
      mainEmpty.hidden = false;
    }
  } catch (err) {
    alert('เกิดข้อผิดพลาด: ' + err.message);
  }
}

/* ===== เพิ่มไฟล์ใหม่ ===== */

/** ปิดฟอร์มเพิ่มไฟล์ แล้วล้างค่าที่กรอกไว้ (ใช้ร่วมกันทั้งปุ่มบนแถบด้านบนและปุ่มยกเลิกในฟอร์ม) */
function closeAddFilePanel_() {
  addFilePanel.hidden = true;
  anchorAddFilePanel_(null); // ย้ายกลับที่เดิม ไม่ให้ค้างอยู่ในโฟลเดอร์ที่อาจถูกวาดใหม่
  addBookName.value = '';
  addBookUrl.value = '';
  if (addBookFile) addBookFile.value = '';
  setAddMode_('link');
}

/**
 * เปิดฟอร์มเพิ่มไฟล์ พร้อมเลือกโฟลเดอร์ปลายทางไว้ให้
 * เรียกจากปุ่ม "+ เพิ่มไฟล์" ท้ายเมนูของแต่ละโฟลเดอร์ จึงรู้อยู่แล้วว่าจะเอาไฟล์ไปไว้ที่ไหน
 */
// ที่อยู่เดิมของฟอร์มเพิ่มไฟล์ (ในแถบด้านบนมุมขวา) ไว้ย้ายกลับเมื่อไม่ได้เปิดจากโฟลเดอร์
const addFilePanelHome = document.getElementById('viewCreate') || addFilePanel.parentElement;

/**
 * ย้ายฟอร์มเพิ่มไฟล์ไปแปะใต้โฟลเดอร์ที่กดมา เพื่อให้ป๊อปอัปโผล่ตรงโฟลเดอร์นั้น
 * ไม่ใช่ไปโผล่มุมขวาบนซึ่งอยู่คนละที่กับที่ผู้ใช้กด
 */
function anchorAddFilePanel_(anchorEl) {
  anchorEl = null; // แสดงเป็นหน้ากลางเสมอ ไม่เด้งที่โฟลเดอร์แล้ว
  const host = anchorEl || addFilePanelHome;
  if (addFilePanel.parentElement !== host) host.appendChild(addFilePanel);
  addFilePanel.classList.toggle('topmenu__panel--anchored', !!anchorEl);
  if (!anchorEl) {
    addFilePanel.style.left = '';
    addFilePanel.style.right = '';
    addFilePanel.style.transform = '';
    return;
  }

  // โฟลเดอร์ที่อยู่ค่อนไปทางขวาของจอ ถ้าแปะชิดซ้ายฟอร์มจะล้นออกนอกจอ ให้สลับไปชิดขวาแทน
  addFilePanel.style.left = '0';
  addFilePanel.style.right = 'auto';
  addFilePanel.style.transform = '';
  let rect = addFilePanel.getBoundingClientRect();
  if (rect.right > window.innerWidth - 12) {
    addFilePanel.style.left = 'auto';
    addFilePanel.style.right = '0';
    rect = addFilePanel.getBoundingClientRect();
  }
  // จอแคบๆ ฟอร์มกว้างเกือบเต็มจอ สลับข้างแล้วอาจทะลุขอบซ้ายแทน ดันกลับเข้ามาให้พอดี
  if (rect.left < 12) addFilePanel.style.transform = `translateX(${Math.round(12 - rect.left)}px)`;
}

function openAddFilePanel_(folderName, anchorEl) {
  bookTrashPanel.hidden = true;
  createBookPanel.hidden = true;
  addFilePanel.hidden = false;
  addBookName.value = '';
  addBookUrl.value = '';
  if (addBookFile) addBookFile.value = '';
  setAddMode_('link');
  anchorAddFilePanel_(anchorEl);
  // เลือกโฟลเดอร์ที่กดมาไว้ให้เลย ถ้าไม่มีชื่อนี้ในรายการก็ปล่อยเป็นค่าเดิม
  if (addBookFolder && folderName) {
    const match = Array.from(addBookFolder.options).some(o => o.value === folderName);
    if (match) addBookFolder.value = folderName;
  }
  addBookName.focus();
}

if (addBookCancel) addBookCancel.addEventListener('click', closeAddFilePanel_);

/* ===== เพิ่มไฟล์: เลือกได้ว่าจะวางลิงก์ หรือแนบไฟล์จากเครื่อง ===== */

let addMode = 'link'; // 'link' = วางลิงก์ Google Sheet | 'file' = แนบไฟล์ .xlsx/.xls/.csv จากเครื่อง

function setAddMode_(mode) {
  addMode = mode;
  const isFile = mode === 'file';
  addModeLink.dataset.active = String(!isFile);
  addModeFile.dataset.active = String(isFile);
  addBookUrlField.hidden = isFile;
  addBookFileField.hidden = !isFile;
  addBookSubmit.textContent = isFile ? 'นำเข้าไฟล์' : 'เพิ่มไฟล์';
  setAddBookStatus('', null);
}

addModeLink.addEventListener('click', () => setAddMode_('link'));
addModeFile.addEventListener('click', () => setAddMode_('file'));

// ชื่อไฟล์ว่างอยู่ ให้เติมชื่อไฟล์ที่แนบมาให้อัตโนมัติ (ตัดนามสกุลออก)
addBookFile.addEventListener('change', () => {
  const file = addBookFile.files && addBookFile.files[0];
  if (file && !addBookName.value.trim()) {
    addBookName.value = file.name.replace(/\.(xlsx|xls|csv)$/i, '');
  }
});

/**
 * ความยาวสูงสุดของข้อมูลต่อ 1 คำขอตอนนำเข้าไฟล์ นับเป็น "ความยาวหลังเข้ารหัสใส่ URL"
 *
 * ระบบนี้คุยกับ Apps Script ด้วย JSONP ซึ่งส่งข้อมูลผ่าน URL จึงส่งไฟล์ทั้งก้อนไม่ได้
 * หน้าเว็บจึงอ่านไฟล์เองในเบราว์เซอร์ แล้วทยอยส่งข้อมูลเป็นชุดๆ
 *
 * สำคัญ: ต้องวัดความยาว "หลัง encodeURIComponent" ไม่ใช่ความยาวข้อความดิบ
 * เพราะภาษาไทย 1 ตัวอักษรกลายเป็น 9 ตัวอักษรใน URL (เช่น ก → %E0%B8%81)
 * ถ้าวัดจากข้อความดิบ ข้อมูลภาษาไทย 5,000 ตัวอักษรจะกลายเป็น URL ยาวเกือบ 40,000 ตัวอักษร
 * ซึ่งเกินเพดานของเซิร์ฟเวอร์ไปมาก และคำขอจะล้มเหลวทั้งชุด
 */
const UPLOAD_CHUNK_URL_CHARS = 6000; // เผื่อที่ให้ส่วนอื่นของ URL (token, key, ชื่อไฟล์) อีกราว 2,000
const UPLOAD_MAX_ROWS_PER_CALL = 200; // ต้องไม่เกินค่าเดียวกันที่ฝั่ง Code.gs กำหนดไว้

/** ความยาวจริงของข้อความนี้เมื่อใส่ลงไปใน URL */
function urlLength_(text) {
  return encodeURIComponent(text).length;
}

/**
 * แบ่งแถวเป็นชุดๆ ให้แต่ละชุดไม่ยาวเกินขีดจำกัดของ URL และไม่เกินจำนวนแถวต่อครั้ง
 * ถ้ามีแถวเดียวที่ยาวเกินขีดจำกัด จะ throw ออกไปพร้อมบอกว่าเป็นแถวที่เท่าไหร่
 * (ส่งต่อไปก็ล้มเหลวอยู่ดี บอกให้ชัดดีกว่าปล่อยให้พังแบบไม่รู้สาเหตุ)
 */
function chunkRowsForUpload_(rows) {
  const chunks = [];
  let current = [];
  // เริ่มที่ 6 เพราะวงเล็บก้ามปูเปิด-ปิดของ JSON array กลายเป็น %5B และ %5D อย่างละ 3 ตัวอักษร
  const BRACKETS = 6;
  const COMMA = 3; // เครื่องหมายจุลภาคคั่นแถว กลายเป็น %2C
  let size = BRACKETS;

  for (let i = 0; i < rows.length; i++) {
    const len = urlLength_(JSON.stringify(rows[i])) + COMMA;
    if (len + BRACKETS > UPLOAD_CHUNK_URL_CHARS) {
      throw new Error(`แถวที่ ${i + 1} ของไฟล์มีข้อมูลยาวเกินไป (ส่งผ่านระบบนี้ได้ไม่เกินราว ${UPLOAD_CHUNK_URL_CHARS} ตัวอักษรต่อแถว) กรุณาย่อข้อมูลแถวนั้นก่อน`);
    }
    if (current.length > 0 && (size + len > UPLOAD_CHUNK_URL_CHARS || current.length >= UPLOAD_MAX_ROWS_PER_CALL)) {
      chunks.push(current);
      current = [];
      size = BRACKETS;
    }
    current.push(rows[i]);
    size += len;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

/** อ่านไฟล์ Excel/CSV ในเบราว์เซอร์ แล้วคืนรายการแถวของแท็บแรก */
function readSpreadsheetFile_(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
    if (typeof XLSX === 'undefined') {
      // ไลบรารีอ่านไฟล์ Excel โหลดมาจาก CDN ภายนอก ถ้าเน็ตมีปัญหาหรือถูกบล็อกจะไม่มีตัวนี้
      reject(new Error('ตัวอ่านไฟล์ Excel ยังโหลดไม่เสร็จหรือถูกบล็อก กรุณารีเฟรชหน้าเว็บแล้วลองใหม่ หรือใช้วิธีวางลิงก์ Google Sheet แทน'));
      return;
    }
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        const firstSheetName = wb.SheetNames[0];
        if (!firstSheetName) throw new Error('ไฟล์นี้ไม่มีแท็บข้อมูล');
        // defval: '' เพื่อให้ช่องว่างยังนับเป็นคอลัมน์ ไม่ทำให้คอลัมน์เลื่อน
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheetName], { header: 1, defval: '', raw: false });
        const trimmed = rows.filter(r => r.some(c => (c || '').toString().trim() !== ''));
        if (trimmed.length === 0) throw new Error('ไฟล์นี้ไม่มีข้อมูล');
        resolve({ sheetName: firstSheetName, rows: trimmed, totalSheets: wb.SheetNames.length });
      } catch (err) {
        reject(new Error('อ่านไฟล์ไม่สำเร็จ: ' + err.message));
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

addBookSubmit.addEventListener('click', async () => {
  const name = addBookName.value.trim();
  const folder = addBookFolder ? addBookFolder.value : '';

  if (!name) { setAddBookStatus('กรุณากรอกชื่อไฟล์', 'error'); return; }

  if (addMode === 'file') {
    await importBookFromFile_(name, folder);
    return;
  }

  const sheetUrl = addBookUrl.value.trim();
  if (!sheetUrl) { setAddBookStatus('กรุณาวางลิงก์ Google Sheet', 'error'); return; }

  addBookSubmit.disabled = true;
  setAddBookStatus('กำลังตรวจสอบและเพิ่มไฟล์...', null);
  try {
    const result = await jsonpRequest(apiUrl({ action: 'addBook', name, sheetUrl, folder }));
    if (!result.ok) throw new Error(result.error || 'เพิ่มไฟล์ไม่สำเร็จ');

    setAddBookStatus(result.message, 'success');
    addBookName.value = ''; addBookUrl.value = '';
    await loadBooks(); // ไฟล์ใหม่ต้องไปโผล่ในโฟลเดอร์ด้านบนทันที
  } catch (err) {
    setAddBookStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  } finally {
    addBookSubmit.disabled = false;
  }
});

/**
 * นำเข้าไฟล์จากเครื่อง: อ่านไฟล์ในเบราว์เซอร์ → สร้างไฟล์ Google Sheet ใหม่ → ทยอยส่งข้อมูลเข้าไป
 *
 * ถ้าส่งข้อมูลไม่ครบกลางคัน ไฟล์ที่สร้างไว้จะยังอยู่พร้อมข้อมูลเท่าที่ส่งไปได้
 * จึงต้องบอกผู้ใช้ให้ชัดว่าเข้าไปได้กี่แถว ไม่ใช่แจ้งแค่ว่าล้มเหลวเฉยๆ
 */
async function importBookFromFile_(name, folder) {
  const file = addBookFile.files && addBookFile.files[0];
  if (!file) { setAddBookStatus('กรุณาเลือกไฟล์จากเครื่องก่อน', 'error'); return; }

  addBookSubmit.disabled = true;
  let createdBook = '';
  let sent = 0;
  try {
    setAddBookStatus('กำลังอ่านไฟล์...', null);
    const parsed = await readSpreadsheetFile_(file);
    const chunks = chunkRowsForUpload_(parsed.rows);

    // ข้อมูลต้องส่งทีละชุดผ่าน URL ไฟล์ใหญ่จึงใช้เวลานาน บอกให้ผู้ใช้ตัดสินใจก่อน
    if (chunks.length > 40) {
      const minutes = Math.ceil(chunks.length * 1.5 / 60);
      const go = confirm(
        `ไฟล์นี้มี ${parsed.rows.length.toLocaleString()} แถว ต้องส่งข้อมูล ${chunks.length} รอบ ` +
        `คาดว่าใช้เวลาประมาณ ${minutes} นาที\n\nระหว่างนี้ห้ามปิดหน้าเว็บ ต้องการทำต่อหรือไม่?`
      );
      if (!go) { setAddBookStatus('ยกเลิกการนำเข้าแล้ว', null); addBookSubmit.disabled = false; return; }
    }

    setAddBookStatus('กำลังสร้างไฟล์ Google Sheet ใหม่...', null);
    const created = await jsonpRequest(apiUrl({
      action: 'createBook', name, sheetName: parsed.sheetName, folder
    }));
    if (!created.ok) throw new Error(created.error || 'สร้างไฟล์ไม่สำเร็จ');
    createdBook = created.bookName || name;
    const targetSheet = created.sheetName || parsed.sheetName;

    for (let i = 0; i < chunks.length; i++) {
      setAddBookStatus(`กำลังนำเข้าข้อมูล... ${sent.toLocaleString()} / ${parsed.rows.length.toLocaleString()} แถว`, null);
      const res = await jsonpRequest(apiUrl({
        action: 'uploadRows', book: createdBook, sheet: targetSheet, rows: JSON.stringify(chunks[i])
      }));
      if (!res.ok) throw new Error(res.error || 'นำเข้าข้อมูลไม่สำเร็จ');
      sent += chunks[i].length;
    }

    const note = parsed.totalSheets > 1
      ? ` (ไฟล์ต้นฉบับมี ${parsed.totalSheets} แท็บ ระบบนำเข้าให้เฉพาะแท็บแรก)`
      : '';
    setAddBookStatus(`นำเข้าไฟล์ "${createdBook}" สำเร็จ ${sent.toLocaleString()} แถว${note}`, 'success');
    addBookName.value = '';
    addBookFile.value = '';
    await loadBooks();
  } catch (err) {
    if (createdBook) {
      setAddBookStatus(`นำเข้าได้ ${sent.toLocaleString()} แถวแล้วหยุดเพราะ: ${err.message} — ไฟล์ "${createdBook}" ถูกสร้างไว้แล้ว ตรวจสอบแล้วลองนำเข้าส่วนที่เหลือเองได้`, 'error');
      await loadBooks();
    } else {
      setAddBookStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    }
  } finally {
    addBookSubmit.disabled = false;
  }
}

function setAddBookStatus(message, type) {
  addBookStatus.textContent = message;
  addBookStatus.className = 'sidebar-panel__status' + (type ? ` sidebar-panel__status--${type}` : '');
}

/* ===== สร้างไฟล์ Google Sheet ใหม่ทั้งไฟล์ (ยังไม่มีมาก่อน) ===== */

/** ปิดฟอร์มสร้างไฟล์ใหม่ แล้วล้างค่าที่กรอกไว้ */
function closeCreateBookPanel_() {
  createBookPanel.hidden = true;
  createBookName.value = '';
  createBookSheetName.value = '';
  setCreateBookStatus('', null);
}

createBookToggle.addEventListener('click', () => {
  // ปุ่มนี้คือ "เพิ่มไฟล์ Sheet" (ลิงก์ / แนบไฟล์) ใช้ฟอร์มเพิ่มไฟล์เดิม แสดงเป็นหน้ากลาง
  if (!addFilePanel.hidden) { closeAddFilePanel_(); return; }
  bookTrashPanel.hidden = true;
  openAddFilePanel_('', null);
});

if (createBookCancel) createBookCancel.addEventListener('click', closeCreateBookPanel_);

createBookSubmit.addEventListener('click', async () => {
  const name = createBookName.value.trim();
  const sheetName = createBookSheetName.value.trim();
  if (!name) { setCreateBookStatus('กรุณากรอกชื่อไฟล์', 'error'); return; }

  createBookSubmit.disabled = true;
  setCreateBookStatus('กำลังสร้างไฟล์ Google Sheet ใหม่...', null);
  try {
    const result = await jsonpRequest(apiUrl({
      action: 'createBook', name, sheetName,
      folder: createBookFolder ? createBookFolder.value : ''
    }));
    if (!result.ok) throw new Error(result.error || 'สร้างไฟล์ไม่สำเร็จ');

    createBookStatus.innerHTML = `${escapeHtml(result.message)} — <a href="${result.url}" target="_blank" rel="noopener noreferrer">เปิดไฟล์ใน Google Sheets ↗</a>`;
    createBookStatus.className = 'sidebar-panel__status sidebar-panel__status--success';
    createBookName.value = ''; createBookSheetName.value = '';
    await loadBooks(); // ไฟล์ใหม่ต้องไปโผล่ในโฟลเดอร์ด้านบนทันที
  } catch (err) {
    setCreateBookStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  } finally {
    createBookSubmit.disabled = false;
  }
});

function setCreateBookStatus(message, type) {
  createBookStatus.textContent = message;
  createBookStatus.className = 'sidebar-panel__status' + (type ? ` sidebar-panel__status--${type}` : '');
}

/* ===== ประวัติการแก้ไข (ปุ่มมุมขวาบน กดแล้วกล่องเด้งลงมา) ===== */

const historyMenu = document.getElementById('historyMenu');
const historyToggle = document.getElementById('historyToggle');
const historyPanel = document.getElementById('historyPanel');

// ประวัติการแก้ไขเป็นหน้ากลางจอแล้ว (สลับหน้าด้วยเมนูซ้าย) — กดแล้วโหลดเหตุการณ์ล่าสุดใหม่ทุกครั้ง
if (historyToggle) {
  historyToggle.addEventListener('click', () => {
    closeAllFolders();
    loadDailyReport();
  });
}

/* ===== ถังขยะไฟล์ ===== */

// เอาเมาส์ไปวางที่ปุ่มถังขยะ = เริ่มโหลดรอไว้เลย พอกดเปิดก็เห็นข้อมูลทันที (กันยิงซ้ำภายใน 30 วินาที)
let trashPrefetchedAt_ = 0;
bookTrashToggle.addEventListener('mouseenter', () => {
  if (!currentSessionToken || Date.now() - trashPrefetchedAt_ < 30000) return;
  trashPrefetchedAt_ = Date.now();
  loadBookTrash();
});

bookTrashToggle.addEventListener('click', () => {
  const isOpen = !bookTrashPanel.hidden;
  bookTrashPanel.hidden = isOpen;
  addFilePanel.hidden = true;
  createBookPanel.hidden = true;
  if (!isOpen && Date.now() - trashPrefetchedAt_ > 5000) loadBookTrash();
});

const dataTrashList = document.getElementById('dataTrashList');
const dataTrashStatus = document.getElementById('dataTrashStatus');

function setDataTrashStatus(message, type) {
  if (!dataTrashStatus) return;
  dataTrashStatus.textContent = message;
  dataTrashStatus.className = 'sidebar-panel__status' + (type ? ` sidebar-panel__status--${type}` : '');
}

/**
 * ข้อมูลที่ลบ (แถว/คอลัมน์) ของ "ทุกไฟล์" รวมไว้ที่เดียว
 * แต่ละไฟล์เก็บถังขยะของตัวเองไว้ในแท็บซ่อน _Trash จึงต้องถามทีละไฟล์ (ยิงพร้อมกัน)
 * ไฟล์ที่เปิดอยู่ขึ้นก่อน เพราะเป็นไฟล์ที่ผู้ใช้น่าจะเพิ่งลบของไป
 */
async function loadDataTrash() {
  if (!dataTrashList) return;
  const books = [];
  (knownFolders || []).forEach(f => (f.books || []).forEach(b => { if (books.indexOf(b) === -1) books.push(b); }));
  if (currentBook && books.indexOf(currentBook) > 0) {
    books.splice(books.indexOf(currentBook), 1);
    books.unshift(currentBook);
  }
  if (!books.length) { dataTrashList.innerHTML = ''; setDataTrashStatus('ยังไม่มีไฟล์ในระบบ', null); return; }

  // รายการรอบก่อนยังแสดงค้างไว้ระหว่างโหลด (ไม่ล้างเป็นหน้าว่าง) แล้ววาดใหม่ทีละไฟล์ทันทีที่ได้คำตอบ
  // ไม่รอให้ครบทุกไฟล์ก่อน — ไฟล์ที่ตอบเร็วขึ้นก่อน
  setDataTrashStatus(dataTrashList.children.length ? 'กำลังอัปเดต...' : 'กำลังโหลด...', null);
  const results = books.map(book => ({ book, items: null, error: '' }));
  const redraw = () => {
    const done = results.filter(r => r.items !== null);
    if (!done.length) return;
    dataTrashList.innerHTML = '';
    let total = 0;
    done.forEach(r => r.items.forEach(item => {
      item.book = r.book;
      dataTrashList.appendChild(buildDataTrashRow_(item));
      total++;
    }));
    const failed = done.filter(r => r.error).map(r => r.book);
    const pending = results.length - done.length;
    const failNote = failed.length ? ` (โหลดไม่สำเร็จ: ${failed.join(', ')})` : '';
    if (pending) setDataTrashStatus(`กำลังโหลดอีก ${pending} ไฟล์...` + failNote, null);
    else setDataTrashStatus(total === 0 ? 'ยังไม่มีข้อมูลที่ถูกลบ' + failNote : failNote, failed.length ? 'error' : null);
  };
  await Promise.all(results.map(r =>
    jsonpRequest(apiUrl({ action: 'trash', book: r.book }))
      .then(res => { r.items = (res && res.ok && Array.isArray(res.items)) ? res.items : []; r.error = (res && !res.ok) ? res.error : ''; })
      .catch(err => { r.items = []; r.error = err.message; })
      .then(redraw)
  ));
}

function buildDataTrashRow_(item) {
  const row = document.createElement('div');
  row.className = 'trash-item';
  const typeLabel = item.type === 'row' ? 'ลบแถว' : 'ลบคอลัมน์';
  row.innerHTML = `
    <div class="trash-item__info">
      <div class="trash-item__meta">${escapeHtml(typeLabel)} · ${escapeHtml(formatDateTime(item.deletedAt))}</div>
      <div class="trash-item__where">📄 ${escapeHtml(item.book)} · ${escapeHtml(item.sheetName)}</div>
      <div class="trash-item__preview">${escapeHtml(item.preview)}</div>
    </div>`;
  const restoreBtn = document.createElement('button');
  restoreBtn.type = 'button';
  restoreBtn.className = 'trash-item__restore';
  restoreBtn.textContent = 'กู้คืน';
  restoreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    restoreDataTrashItem_(item, row, restoreBtn);
  });
  row.appendChild(restoreBtn);
  return row;
}

async function restoreDataTrashItem_(item, rowEl, buttonEl) {
  buttonEl.disabled = true;
  buttonEl.textContent = 'กำลังกู้คืน...';
  try {
    // ต้องส่งไฟล์ของรายการนั้นเอง ไม่ใช่ไฟล์ที่เปิดอยู่ เพราะถังขยะรวมรายการของทุกไฟล์
    const result = await jsonpRequest(apiUrl({ action: 'restore', book: item.book, id: item.id }));
    if (!result.ok) throw new Error(result.error || 'กู้คืนไม่สำเร็จ');
    rowEl.remove();
    setDataTrashStatus(result.message, 'success');
    if (item.book === currentBook && selectedSheet === item.sheetName) {
      await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
    }
  } catch (err) {
    setDataTrashStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    buttonEl.disabled = false;
    buttonEl.textContent = 'กู้คืน';
  }
}

async function loadBookTrash() {
  loadDataTrash();
  // รายการรอบก่อนแสดงค้างไว้ระหว่างโหลด ไม่ล้างเป็นหน้าว่าง
  setBookTrashStatus(bookTrashList.children.length ? 'กำลังอัปเดต...' : 'กำลังโหลด...', null);
  try {
    const result = await jsonpRequest(apiUrl({ action: 'bookTrash' }));
    if (!result.ok) throw new Error(result.error || 'โหลดถังขยะไฟล์ไม่สำเร็จ');
    const items = Array.isArray(result.items) ? result.items : [];
    renderBookTrashItems(items);
    setBookTrashStatus(items.length === 0 ? 'ยังไม่มีไฟล์ที่ถูกเอาออก' : '', null);
  } catch (err) {
    setBookTrashStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

function renderBookTrashItems(items) {
  bookTrashList.innerHTML = '';
  items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'trash-item';
    row.innerHTML = `
      <div class="trash-item__info">
        <div class="trash-item__meta">เอาไฟล์ออก · ${escapeHtml(formatDateTime(item.removedAt))}</div>
        <div class="trash-item__preview">${escapeHtml(item.name)}</div>
      </div>`;
    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'trash-item__restore';
    restoreBtn.textContent = 'กู้คืน';
    restoreBtn.addEventListener('click', () => restoreBookItem(item, row, restoreBtn));
    row.appendChild(restoreBtn);
    bookTrashList.appendChild(row);
  });
}

async function restoreBookItem(item, rowEl, buttonEl) {
  buttonEl.disabled = true;
  buttonEl.textContent = 'กำลังกู้คืน...';
  try {
    const result = await jsonpRequest(apiUrl({ action: 'restoreBook', id: item.id }));
    if (!result.ok) throw new Error(result.error || 'กู้คืนไม่สำเร็จ');
    rowEl.remove();
    setBookTrashStatus(result.message, 'success');
    await loadBooks(); // ไฟล์ที่กู้คืนต้องกลับมาอยู่ในโฟลเดอร์ด้านบนทันที
  } catch (err) {
    setBookTrashStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    buttonEl.disabled = false;
    buttonEl.textContent = 'กู้คืน';
  }
}

function setBookTrashStatus(message, type) {
  bookTrashStatus.textContent = message;
  bookTrashStatus.className = 'sidebar-panel__status' + (type ? ` sidebar-panel__status--${type}` : '');
}

/* ===== กลาง: เปิดไฟล์ → เลือกแท็บ ===== */

async function openBook(book, initialSheet, initialKeyword) {
  if (book !== currentBook && !confirmDiscardAddForm_()) return;
  currentBook = book;
  selectedSheet = '';
  lastKeyword = '';
  input.value = '';

  try { localStorage.setItem('sheetSearchLastBook', book); sessionStorage.removeItem(HOME_KEY_); sessionStorage.setItem(VIEW_KEY_, 'search'); } catch (e) { /* ignore */ }

  mainEmpty.hidden = true;
  workspace.hidden = false;
  clearCrossResults_();

  markActiveFolderItem();

  resetPanels();
  statusFilter.hidden = true;
  manageToggle.hidden = true;
  tabsBar.innerHTML = '';
  showHint('กำลังโหลดรายชื่อแท็บ...', false);

  try {
    const result = await jsonpRequest(apiUrl({ action: 'sheets', book }));
    if (!result.ok) throw new Error(result.error || 'โหลดแท็บไม่สำเร็จ');
    renderTabs(result.sheets);

    // ดึงโครงสร้างของทุกแท็บในไฟล์มาจำไว้ด้วยคำขอเดียว
    // หลังจากนี้การกดแท็บเหลือคำขอเดียว (ขอข้อมูลแถว) แทนที่จะเป็นสองคำขอเรียงกัน
    // ไม่ต้องรอผล เพราะแท็บแรกเริ่มโหลดได้เลย แท็บที่เหลือได้ประโยชน์ตอนผู้ใช้กด
    if (typeof supaWarmBookMeta === 'function' && typeof supaReady === 'function' && supaReady()) {
      supaWarmBookMeta(book).catch(() => { /* ไม่สำเร็จก็แค่กลับไปถามทีละแท็บเหมือนเดิม */ });
    }
    // ถ้าระบุแท็บล่าสุดไว้ (เช่น ตอนรีเฟรชหน้าเว็บ) และแท็บนั้นยังมีอยู่จริง ให้เปิดแท็บนั้นต่อ
    // ไม่งั้นเปิดแท็บแรกของไฟล์ให้เลย (ไม่มีโหมดรวมทุกแท็บแล้ว)
    // เปิดไฟล์จากการกดเลือก: ไม่เลือกแท็บให้เอง ให้ผู้ใช้เลือกจาก Dropdown ("กรุณาเลือกแท็บข้อมูลในชีท")
    // ยกเว้นตอนรีเฟรชหน้าเว็บ (มีแท็บล่าสุดจำไว้) ให้กลับไปแท็บเดิม
    const sheetToSelect = (initialSheet && result.sheets.some(s => s.name === initialSheet)) ? initialSheet : '';
    if (!result.sheets.length) {
      showHint('ไฟล์นี้ยังไม่มีแท็บข้อมูล', false);
    } else if (sheetToSelect) {
      selectTab(sheetToSelect, initialKeyword);
      setTimeout(() => prefetchAllTabsInBook_(result.sheets, sheetToSelect), 1200);
    } else {
      showHint('กรุณาเลือกแท็บข้อมูลในชีท', false);
      setTimeout(() => prefetchAllTabsInBook_(result.sheets, ''), 600);
    }
  } catch (err) {
    showHint('เกิดข้อผิดพลาด: ' + err.message, true);
  }
}

/**
 * แสดงเฉพาะแท็บที่มีอยู่จริงในไฟล์นี้
 * เดิมมีปุ่ม "ทั้งหมดในไฟล์นี้" ที่ดึงข้อมูลทุกแท็บมารวมกันในครั้งเดียว ซึ่งเป็นคำสั่งที่หนักที่สุดในระบบ
 * (ไฟล์ที่มีหลายแท็บและแต่ละแท็บหลายพันแถว ต้องอ่านทั้งไฟล์) จึงเอาออกเพื่อไม่ให้เผลอกดแล้วรอนาน
 */
// ไฟล์ที่มีแท็บเยอะมาก → แสดงเป็น Dropdown เลือกแท็บแทนปุ่ม (ตอนนี้มีแค่ New Item in Patch)


function renderTabs(sheets) {
  tabsBar.innerHTML = '';
  // ทุกไฟล์ใช้ Dropdown เลือกแท็บ
  tabsBar.appendChild(createTabSelect_(sheets));
}

function createTabSelect_(sheets) {
  const select = document.createElement('select');
  select.className = 'tab-select';
  select.setAttribute('aria-label', 'เลือกแท็บ');
  const blank = document.createElement('option');
  blank.value = '';
  blank.textContent = 'กรุณาเลือกแท็บที่ต้องการ';
  select.appendChild(blank);
  sheets.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.name;
    opt.textContent = s.name;
    select.appendChild(opt);
  });
  select.value = selectedSheet && sheets.some(s => s.name === selectedSheet) ? selectedSheet : '';
  select.addEventListener('change', () => {
    if (!select.value) { select.value = selectedSheet || ''; return; }
    selectTab(select.value);
  });
  return select;
}

function createTabPill(label, sheetName) {
  const pill = document.createElement('button');
  pill.type = 'button';
  pill.className = 'tab-pill';
  pill.textContent = label;
  pill.dataset.sheet = sheetName;
  pill.setAttribute('aria-pressed', 'false');
  pill.addEventListener('click', () => selectTab(sheetName));
  // เอาเมาส์ไปวางก่อนกดจริงมักมีจังหวะ 200-500 มิลลิวินาที ใช้จังหวะนั้นโหลดรอไว้เลย
  pill.addEventListener('mouseenter', () => prefetchTabOnHover_(sheetName));
  pill.addEventListener('focus', () => prefetchTabOnHover_(sheetName));
  return pill;
}

function updateTabPillStates() {
  const tabSelect = tabsBar.querySelector('select.tab-select');
  if (tabSelect) { tabSelect.value = selectedSheet || ''; return; }
  Array.from(tabsBar.children).forEach(pill => {
    pill.setAttribute('aria-pressed', String(pill.dataset.sheet === selectedSheet));
  });
}

function isDateSortHeader_(name) {
  return /วันที่|^\s*date\s*$/i.test((name || '').toString());
}

/** สลับลำดับวันที่ เก่า→ใหม่ / ใหม่→เก่า แล้วโหลดหน้าแรกของแท็บนี้ใหม่ */
function toggleDateSort_() {
  sortNewestFirst = !sortNewestFirst;
  try { localStorage.setItem('sheetSearchSortNewest', sortNewestFirst ? '1' : '0'); } catch (e) { /* ignore */ }
  if (selectedSheet) loadSingleTabView(selectedSheet, lastKeyword || '', 1);
}

async function selectTab(sheetName, initialKeyword) {
  // ถ้ากรอกฟอร์มเพิ่มข้อมูลค้างไว้ ให้ถามก่อน ไม่งั้นข้อมูลหายเงียบๆ
  if (sheetName !== selectedSheet && !confirmDiscardAddForm_()) return;
  selectedSheet = sheetName;
  try { localStorage.setItem('sheetSearchLastSheet', sheetName || ''); } catch (e) { /* ignore */ }
  clearCrossResults_();
  updateTabPillStates();
  resetPanels();
  manageToggle.hidden = !sheetName;

  if (sheetName) await loadSingleTabView(sheetName, initialKeyword || '');
}

/* ===== โหมดแท็บเดียว: ตารางเต็มคอลัมน์ + ตัวกรองสถานะ ===== */

/**
 * เติมชื่อไฟล์และชื่อแท็บกลับเข้าไปในแต่ละแถว
 * ฝั่งเซิร์ฟเวอร์ตัดออกตอนส่งมาเพื่อลดขนาดข้อมูล (ค่าซ้ำกันทุกแถวอยู่แล้วเพราะดูแท็บเดียว)
 * แต่โค้ดส่วนแก้ไข/ลบ/แสดงผล ใช้ row.sheet อยู่ จึงต้องเติมกลับให้ครบก่อนนำไปใช้
 */
function fillRowSource_(rows, sheetName) {
  (rows || []).forEach(r => {
    if (!r.book) r.book = currentBook;
    if (!r.sheet) r.sheet = sheetName;
  });
  return rows || [];
}

/**
 * โหลด "หน้าที่กำลังดูอยู่" ของแท็บ (ไม่ใช่ทั้งแท็บ)
 *
 * เดิมดึงข้อมูลมาทั้งแท็บแล้วค่อยแบ่งหน้า/กรองสถานะในเครื่อง แท็บ 8,500 แถวจึงต้องรอ ~15 วินาที
 * ทั้งที่หน้าจอแสดงแค่ 100 แถว ตอนนี้ขอเฉพาะแถวของหน้านั้น เวลาโหลดจึงไม่ขึ้นกับขนาดแท็บอีกต่อไป
 *
 * ข้อแลกเปลี่ยน: เปลี่ยนหน้า/กรองสถานะ/ค้นหา ต้องยิงคำขอใหม่ทุกครั้ง (รอ 1-2 วินาที)
 * แต่ไม่ต้องรอยาวตอนเปิดแท็บอีกแล้ว
 *
 * หัวตารางและตัวเลือก dropdown เซิร์ฟเวอร์ส่งมาเฉพาะตอน offset = 0 เท่านั้น
 * หน้าถัดๆ ไปจึงใช้ของเดิมที่เก็บไว้ ไม่ต้องอ่านซ้ำ
 */
async function loadSingleTabView(sheetName, keyword, page) {
  lastKeyword = keyword;
  input.value = keyword;
  try { localStorage.setItem('sheetSearchLastKeyword', keyword || ''); } catch (e) { /* ignore */ }
  const targetPage = Math.max(1, parseInt(page, 10) || 1);

  // กันปัญหาข้อมูล/ลิงก์ Ticket ขึ้นๆ หายๆ ที่เกิดจาก "คำขอเก่าที่ช้ากว่า" กลับมาถึงทีหลัง
  // คำขอที่ใหม่กว่า แล้วไปเขียนทับผลลัพธ์ล่าสุดด้วยข้อมูลเก่า (race condition) — ถ้ามีคนกดค้นหา/สลับแท็บ
  // ซ้อนกันเร็วๆ ให้ยึดเฉพาะคำขอล่าสุดเท่านั้น คำขอเก่าที่ตอบกลับมาทีหลังจะถูกทิ้งไปเงียบๆ
  const requestId = ++loadRequestSeq;

  // เปลี่ยนแท็บแล้ว ตัวกรองสถานะของแท็บเดิมใช้ต่อไม่ได้ ต้องล้างก่อนยิงคำขอ
  // ไม่งั้นจะเผลอส่งค่าสถานะของแท็บเก่าไปกรองแท็บใหม่ แล้วขึ้นว่าไม่พบข้อมูล
  if (sheetName !== statusOptionsSheet) {
    discoveredStatusValues = new Set();
    statusOptionsSheet = sheetName;
    statusFilter.value = '';
    filteredRows = [];
  }

  const status = statusFilter.hidden ? '' : statusFilter.value;
  const cacheKey = tabCacheKey_(currentBook, sheetName, keyword, status, pageSize, targetPage);
  const cached = tabCacheGet_(cacheKey);

  // เคยโหลดหน้านี้แล้ว เอาขึ้นจอทันทีโดยไม่ต้องรอ แล้วค่อยเช็คของจริงเบื้องหลัง
  const servedFromCache = !!(cached && applyTabViewResult_(cached, sheetName, targetPage));
  if (!servedFromCache) {
    setLoading(true);
    if (!filteredRows.length) showHint('กำลังโหลด...', false);
  }

  try {
    const viewResult = await jsonpRequest(apiUrl({
      action: 'tabView', book: currentBook, sheet: sheetName, q: keyword,
      offset: (targetPage - 1) * pageSize, limit: pageSize, slim: 1, status: status,
      order: sortNewestFirst ? 'desc' : 'asc'
    }), BIG_TAB_TIMEOUT_MS);
    if (requestId !== loadRequestSeq) return;
    if (!viewResult.ok) throw new Error(viewResult.error || 'โหลดข้อมูลไม่สำเร็จ');

    tabCacheSet_(cacheKey, viewResult);
    applyTabViewResult_(viewResult, sheetName, targetPage);

    // ประวัติการแก้ไขเป็นภาพรวมทุกไฟล์ โหลดตั้งแต่เปิดหน้าเว็บแล้ว
    // ตรงนี้แค่ดึงใหม่ให้เห็นรายการล่าสุดหลังเพิ่ม/แก้ไข/ลบข้อมูล (ไม่ต้อง await)
    loadDailyReport();

    // ดักโหลดหน้าถัดไป/ก่อนหน้าไว้เงียบๆ กดเปลี่ยนหน้าแล้วจะขึ้นทันที
    prefetchNeighbourPages_(sheetName, keyword, status, targetPage, viewResult.total || 0);
  } catch (err) {
    if (requestId !== loadRequestSeq) return;
    markPagerActive_(currentPage); // ไปหน้านั้นไม่สำเร็จ ไฮไลต์ต้องกลับมาที่หน้าที่ยังแสดงอยู่จริง
    // ถ้ามีของเก่าขึ้นจออยู่แล้ว อย่าล้างทิ้ง แค่บอกว่าอัปเดตไม่สำเร็จ ดีกว่าหน้าจอว่างเปล่า
    if (!servedFromCache) showHint('เกิดข้อผิดพลาด: ' + err.message, true);
  } finally {
    if (requestId === loadRequestSeq) setLoading(false);
  }
}

/**
 * เอาผลลัพธ์ที่ได้ (จากเซิร์ฟเวอร์หรือจากแคช) ขึ้นแสดงบนตาราง
 * @return {boolean} true ถ้าแสดงผลได้จริง
 */
function applyTabViewResult_(viewResult, sheetName, targetPage) {
  // ได้หัวตารางมาด้วย = คำขอนี้เป็นหน้าแรก (เปลี่ยนแท็บ / ค้นหา / กรองใหม่) จึงตั้งค่าโครงตารางใหม่
  const gotHeaders = !!(viewResult.headers && viewResult.headers.length);

  // หน้าถัดๆ ไปเซิร์ฟเวอร์ไม่ส่งหัวตารางมา ต้องใช้ของเดิมที่เก็บไว้
  // ถ้าบังเอิญไม่มีของเดิม (เช่น เอาหน้า 3 จากแคชมาแสดงตอนเพิ่งเปิดเว็บ) ก็ใช้ไม่ได้ ต้องรอของจริง
  if (!gotHeaders && (!currentTableHeaders.length || sheetName !== statusOptionsSheet)) return false;

  if (gotHeaders) {
    currentTableHeaders = viewResult.headers;
    statusColIndex = viewResult.statusIndex;
    currentHeadersMeta = viewResult.headersMeta || [];
    fetchedLinkRows_.clear();
  }

  currentRows = fillRowSource_(viewResult.results, sheetName);
  filteredRows = currentRows;
  serverTotal = viewResult.total || 0;
  currentPage = targetPage;
  lastTruncated = !!viewResult.truncated;
  // แท็บนี้ใหญ่เกินกว่าจะส่งลิงก์ Ticket มาพร้อมกัน จะขอทีหลังเฉพาะแถวที่แสดงอยู่
  linksDeferred = !!viewResult.linksDeferred;

  // กันเหนียว: ถ้าหัวตารางที่ได้มาสั้นกว่าข้อมูลจริงของบางแถว (ไม่ว่าจะด้วยสาเหตุใด)
  // ให้ขยายหัวตารางเพิ่มโดยอัตโนมัติ เพื่อไม่ให้มีคอลัมน์ไหนถูกตัดทิ้งไปเงียบๆ อีก
  const maxCells = currentRows.reduce((max, r) => Math.max(max, r.cells.length), currentTableHeaders.length);
  while (currentTableHeaders.length < maxCells) {
    currentTableHeaders.push(`คอลัมน์ ${currentTableHeaders.length + 1}`);
  }

  if (gotHeaders) {
    // ซ่อนคอลัมน์ที่ไม่มีชื่อหัวตารางจริงในชีต (ไม่มีอยู่จริง) ออกจากตารางที่แสดงบนหน้าเว็บไซต์
    // ตารางรายการแสดงแค่คอลัมน์ที่เซิร์ฟเวอร์ส่งมา (วันที่ / EXE ID / Ticket)
    // คอลัมน์ที่เหลือดูได้จากปุ่ม "ดูข้อมูล" ของแต่ละแถว
    visibleColumnIndices = (viewResult.listColumns && viewResult.listColumns.length)
      ? viewResult.listColumns.filter(i => (currentTableHeaders[i] || '').trim() !== '')
      : currentTableHeaders.map((h, i) => i).filter(i => currentTableHeaders[i].trim() !== '');
    setupStatusFilter();
  }

  renderCurrentPage();
  return true;
}

/* ===== ดักโหลดล่วงหน้า =====
 * คนมักกดหน้าถัดไป หรือสลับไปมาระหว่างแท็บเดิมๆ โหลดรอไว้ก่อนตั้งแต่ยังไม่กด
 * พอกดจริงข้อมูลอยู่ในแคชแล้ว จึงขึ้นทันทีโดยไม่ต้องรอ
 *
 * คำขอพวกนี้ห้ามไปยุ่งกับหน้าจอ และห้ามแตะ loadRequestSeq เด็ดขาด
 */
let prefetchInFlight_ = 0;
const PREFETCH_MAX_PARALLEL = 2; // ยิงพร้อมกันมากไปจะไปแย่งคิวกับคำขอที่ผู้ใช้กำลังรออยู่

async function prefetchTabPage_(sheetName, keyword, status, page) {
  if (!sheetName || page < 1) return;
  if (prefetchInFlight_ >= PREFETCH_MAX_PARALLEL) return;
  const key = tabCacheKey_(currentBook, sheetName, keyword, status, pageSize, page);
  if (tabPageCache_.has(key)) return;

  prefetchInFlight_++;
  const book = currentBook;
  try {
    const result = await jsonpRequest(apiUrl({
      action: 'tabView', book: book, sheet: sheetName, q: keyword,
      offset: (page - 1) * pageSize, limit: pageSize, slim: 1, status: status,
      order: sortNewestFirst ? 'desc' : 'asc'
    }), BIG_TAB_TIMEOUT_MS);
    // ผู้ใช้สลับไฟล์ไปแล้วระหว่างรอ ของที่ได้มาใช้ไม่ได้
    if (result && result.ok && book === currentBook) tabCacheSet_(key, result);
  } catch (e) {
    // ดักโหลดไม่สำเร็จไม่ใช่เรื่องใหญ่ ตอนกดจริงจะโหลดใหม่เองตามปกติ
  } finally {
    prefetchInFlight_--;
  }
}

function prefetchNeighbourPages_(sheetName, keyword, status, page, total) {
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  // หน่วงไว้นิดหนึ่ง ให้หน้าที่ผู้ใช้กำลังดูวาดเสร็จและโหลดลิงก์ Ticket ของหน้านั้นก่อน
  setTimeout(() => {
    if (sheetName !== selectedSheet) return; // ผู้ใช้เปลี่ยนแท็บไปแล้ว ไม่ต้องดักโหลดของเก่า
    if (page < totalPages) prefetchTabPage_(sheetName, keyword, status, page + 1);
    if (page > 1) prefetchTabPage_(sheetName, keyword, status, page - 1);
  }, 400);
}

// ค่าสถานะที่เคยเจอในข้อมูลของแท็บนี้ (สะสมข้ามหน้า) — ล้างเมื่อเปลี่ยนแท็บ
let discoveredStatusValues = new Set();
let statusOptionsSheet = '';

/**
 * ดักโหลดหน้าแรกของ "ทุกแท็บในไฟล์" ไว้เงียบๆ หลังเปิดไฟล์
 *
 * เป้าหมาย: กดแท็บไหนก็ขึ้นทันที ไม่ใช่แค่แท็บที่เผลอเอาเมาส์ไปวางไว้ก่อน
 * เพราะหลายคนกดตรงไปที่แท็บเลยโดยไม่ได้ลากเมาส์ผ่าน การดักโหลดตอน hover จึงไม่ทัน
 *
 * ทำเฉพาะตอนใช้ Supabase เท่านั้น
 * ถ้ายังใช้ Apps Script อยู่ การยิง 26 คำขอรวดเดียวจะไปแย่งคิวกับคำขอที่ผู้ใช้กำลังรอ
 * แล้วกลายเป็นช้าลงกว่าเดิม (Apps Script รับงานพร้อมกันได้จำกัดมาก)
 *
 * ยิงทีละคำขอเรียงกัน ไม่ยิงพร้อมกันทั้งหมด เพื่อให้คำขอที่ผู้ใช้กดจริงได้คิวก่อนเสมอ
 */
async function prefetchAllTabsInBook_(sheets, skipSheet) {
  if (typeof supaReady !== 'function' || !supaReady()) return;
  const book = currentBook;
  for (const s of sheets) {
    if (book !== currentBook) return;  // ผู้ใช้สลับไฟล์ไปแล้ว หยุดทันที
    if (s.name === skipSheet) continue;
    const key = tabCacheKey_(book, s.name, '', '', pageSize, 1);
    if (tabPageCache_.has(key)) continue;
    await prefetchTabPage_(s.name, '', '', 1);
    // เว้นจังหวะให้คำขอที่ผู้ใช้กดจริงแทรกเข้ามาได้ ไม่ให้การดักโหลดกินช่องทางทั้งหมด
    await new Promise(r => setTimeout(r, 120));
  }
}

/** ดักโหลดหน้าแรกของแท็บที่เอาเมาส์ไปวาง (ยังไม่ได้กด) */
function prefetchTabOnHover_(sheetName) {
  if (!sheetName || sheetName === selectedSheet) return;
  prefetchTabPage_(sheetName, '', '', 1);
}

function setupStatusFilter() {
  if (statusColIndex === -1) {
    statusFilter.hidden = true;
    statusFilter.innerHTML = '';
    return;
  }
  // ตัวเลือกสถานะ = รายการ Dropdown จริงที่ตั้งไว้ในชีต (เรียงตามลำดับในชีต) รวมกับค่าที่พบจริงในข้อมูล
  // ที่อาจไม่ได้อยู่ใน Dropdown ก็ตาม (เผื่อกรอกมาแบบพิมพ์เองก่อนหน้านี้) — ไม่ซ้ำกัน
  const headerName = currentTableHeaders[statusColIndex];
  const headerMeta = currentHeadersMeta.find(h => h.name === headerName);
  let validationOptions = (headerMeta && headerMeta.options) || [];
  // แท็บที่อ่าน Dropdown จากชีทไม่ได้ → ใส่ รอตรวจสอบ / แก้ไขแล้ว ไว้ก่อนเสมอ (กันกรณีทั้งแท็บมีแค่สถานะเดียว)
  if (!validationOptions.length || (headerMeta && headerMeta.optionsFromData)) {
    validationOptions = DEFAULT_STATUS_OPTIONS.concat(validationOptions);
  }

  const ordered = [];
  const seen = new Set();
  validationOptions.forEach(v => {
    const s = (v || '').toString().trim();
    if (s && !seen.has(s)) { seen.add(s); ordered.push(s); }
  });

  // สะสมค่าที่เจอจริงในข้อมูลไว้ข้ามหน้า เพราะตอนนี้ในเครื่องมีแค่แถวของหน้าที่ดูอยู่
  // ถ้าสร้างรายการจากหน้าปัจจุบันอย่างเดียว พอกรองสถานะหนึ่งแล้ว ตัวเลือกอื่นจะหายไปหมด
  currentRows.forEach(row => {
    const v = (row.cells[statusColIndex] || '').toString().trim();
    if (v) discoveredStatusValues.add(v);
  });
  Array.from(discoveredStatusValues).sort((a, b) => a.localeCompare(b, 'th')).forEach(v => {
    if (!seen.has(v)) { seen.add(v); ordered.push(v); }
  });

  if (ordered.length === 0) {
    statusFilter.hidden = true;
    statusFilter.innerHTML = '';
    return;
  }
  // จำค่าที่ผู้ใช้เลือกไว้ แล้วใส่กลับหลังสร้างตัวเลือกใหม่
  // ไม่งั้นทุกครั้งที่กรองหรือค้นหาใหม่ ช่องนี้จะเด้งกลับเป็น "ทุกสถานะ" เอง
  const previous = statusFilter.value;
  statusFilter.innerHTML = '<option value="">ทุกสถานะ</option>' +
    ordered.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
  statusFilter.hidden = false;
  statusFilter.value = ordered.indexOf(previous) !== -1 ? previous : '';
}

statusFilter.addEventListener('change', () => applyStatusFilterAndRender());

/**
 * @param {boolean} [keepPage] true = อยู่หน้าเดิม (ใช้ตอนแท็บใหญ่ทยอยโหลดข้อมูลมาต่อท้าย
 *   ถ้าเด้งกลับหน้า 1 ทุกครั้งที่ได้ข้อมูลเพิ่ม ผู้ใช้ที่กำลังดูหน้าอื่นอยู่จะใช้งานไม่ได้เลย)
 */
function applyStatusFilterAndRender() {
  goToPage_(1); // กรองใหม่ต้องกลับไปหน้า 1 และให้เซิร์ฟเวอร์กรองให้ (ในเครื่องมีแค่แถวของหน้านี้)
}

/* หมายเหตุ: การ render ตารางจริงทำผ่าน renderCurrentPage() + buildSingleRow() ด้านล่าง (รองรับแบ่งหน้า) */

/* ===== ค้นหา ===== */

/* ปุ่ม × ล้างคำค้นหา: โผล่เมื่อมีข้อความในช่อง กดแล้วล้างและวางเคอร์เซอร์กลับที่ช่อง */
(function setupSearchClear_() {
  const clearBtn = document.getElementById('searchClear');
  if (!clearBtn) return;
  const sync = () => { clearBtn.hidden = !input.value; };
  input.addEventListener('input', sync);
  clearBtn.addEventListener('click', () => {
    input.value = '';
    sync();
    input.focus();
  });
  // ค่าในช่องอาจถูกตั้งจากโค้ด (เช่น หลังค้นหา/สลับแท็บ) ซึ่งไม่ยิง input event
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  if (desc && desc.set) {
    Object.defineProperty(input, 'value', {
      get() { return desc.get.call(this); },
      set(v) { desc.set.call(this, v); sync(); },
      configurable: true
    });
  }
  sync();
})();

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  searchAcrossTabs_(input.value.trim());
});

/** ลำดับแท็บตามที่แสดงใน dropdown (ซ้าย→ขวาในชีท) */
function tabOrderInBar_() {
  const sel = tabsBar && tabsBar.querySelector('select.tab-select');
  if (sel) return Array.from(sel.options).map(o => o.value).filter(Boolean);
  return Array.from((tabsBar && tabsBar.children) || []).map(p => p.dataset && p.dataset.sheet).filter(Boolean);
}

/**
 * ค้นหาจาก "ทุกไฟล์ ทุกแท็บ ทุกโฟลเดอร์" ไม่ต้องเลือกอะไรก่อน
 * ลำดับที่เลือกให้ (เมื่อพบหลายที่):
 *   1) แท็บที่เปิดอยู่ถ้ามีผลลัพธ์ → ค้นในแท็บนั้นตามปกติ
 *   2) แท็บอื่นในไฟล์ที่เปิดอยู่
 *   3) ไฟล์อื่น เรียงตามลำดับโฟลเดอร์/ไฟล์ในแถบด้านบน
 * ที่ไหนก็ตามที่พบ ระบบจะสลับไปโฟลเดอร์ → ไฟล์ → แท็บนั้นให้ทันที (โลโก้/พื้นหลังเปลี่ยนตามเกม)
 */
/**
 * ค้นข้ามไฟล์แบบลองซ้ำอัตโนมัติ: ครั้งแรกมักพลาดเพราะตั๋ว Supabase เพิ่งหมดอายุ/เน็ตสะดุด
 * (ได้ error หรือได้ 0 แถวทั้งที่มีข้อมูล) เดิมระบบถอยไปค้นแค่แท็บที่เปิดอยู่แล้วขึ้น "ไม่พบ"
 * ผู้ใช้ต้องกดค้นอีกรอบ ตอนนี้ลองซ้ำให้เอง: ต่ออายุตั๋วก่อนแล้วค้นใหม่ สูงสุด 2 รอบ
 */
async function findMatchesWithRetry_(keyword) {
  let last = null, lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0 && typeof supaRefreshSession_ === 'function') {
        try { await supaRefreshSession_(); } catch (e) { /* ใช้ตั๋วเดิมต่อ */ }
        await new Promise(r => setTimeout(r, 400 * attempt));
      }
      last = await supaFindMatches(keyword);
      lastErr = null;
      if (last && last.length) return last;   // เจอแล้ว
    } catch (err) { lastErr = err; }
  }
  if (lastErr) throw lastErr;
  return last;                                 // ลองครบแล้วยังว่างจริง = ไม่มีข้อมูล
}

/**
 * ค้นจากหน้าค้นหา (ยังไม่ได้เปิดไฟล์): อยู่หน้าเดิม แสดงผลแยกเป็นกลุ่มตามแท็บ
 * แต่ละกลุ่มมีแถบ "โฟลเดอร์ › ไฟล์ › แท็บ" กดแล้วไปเปิดโฟลเดอร์/ชีตนั้น
 */
async function searchHome_(keyword) {
  keyword = (keyword || '').trim();
  const box = document.getElementById('homeResults');
  if (!box) return searchAcrossTabs_(keyword);
  if (!keyword) { clearCrossResults_(); return; }
  if (typeof supaFindMatches !== 'function') return searchAcrossTabs_(keyword);
  const seq = ++crossTabSearchSeq_;
  setGlobalSearchLoading_(true);
  let matches = null;
  try { matches = await findMatchesWithRetry_(keyword); } catch (err) { matches = null; }
  setGlobalSearchLoading_(false);
  if (seq !== crossTabSearchSeq_) return;
  if (!matches) { showInfoToast_('ค้นหาไม่สำเร็จ ลองใหม่อีกครั้ง'); return; }

  const bookOrder = [];
  (knownFolders || []).forEach(f => (f.books || []).forEach(b => bookOrder.push(b)));
  const list = matches
    .filter(m => !bookOrder.length || bookOrder.indexOf(m.book) !== -1)
    .sort((x, y) => {
      const bx = bookOrder.indexOf(x.book), by = bookOrder.indexOf(y.book);
      return ((bx === -1 ? 999 : bx) - (by === -1 ? 999 : by)) || (y.n - x.n);
    });
  if (!list.length) {
    clearCrossResults_();
    box.hidden = false;
    box.innerHTML = '<p class="cross-results__title">ไม่พบข้อมูลที่ตรงกับ "' + escapeHtml(keyword) + '" ในทุกไฟล์</p>';
    return;
  }
  await renderCrossResults_(keyword, list, null, box);
}

let crossTabSearchSeq_ = 0;
async function searchAcrossTabs_(keyword) {
  keyword = (keyword || '').trim();
  if (!keyword) {
    clearCrossResults_();
    if (currentBook && selectedSheet) loadSingleTabView(selectedSheet, '');
    return;
  }
  if (typeof supaFindMatches !== 'function') {
    if (selectedSheet) loadSingleTabView(selectedSheet, keyword);
    return;
  }
  const seq = ++crossTabSearchSeq_;
  setLoading(true);
  setGlobalSearchLoading_(true);
  let matches = null;
  try {
    matches = await findMatchesWithRetry_(keyword);
  } catch (err) {
    matches = null;
  } finally {
    setLoading(false);
    setGlobalSearchLoading_(false);
  }
  if (seq !== crossTabSearchSeq_) return;

  if (!matches) { // ค้นข้ามไฟล์ไม่ได้ → ใช้วิธีเดิมเฉพาะแท็บที่เปิดอยู่
    if (selectedSheet) loadSingleTabView(selectedSheet, keyword);
    else showInfoToast_('ค้นหาไม่สำเร็จ ลองใหม่อีกครั้ง');
    return;
  }

  // ลำดับไฟล์ตามแถบโฟลเดอร์ + ลำดับแท็บของไฟล์ที่เปิดอยู่
  const bookOrder = [];
  (knownFolders || []).forEach(f => (f.books || []).forEach(b => bookOrder.push(b)));
  const tabOrder = tabOrderInBar_();
  const rank = (m) => {
    if (m.book === currentBook && m.sheet === selectedSheet) return [0, 0, 0];
    if (m.book === currentBook) { const t = tabOrder.indexOf(m.sheet); return [1, t === -1 ? 999 : t, 0]; }
    const bi = bookOrder.indexOf(m.book);
    return [2, bi === -1 ? 999 : bi, -m.n];
  };
  const list = matches
    .filter(m => !bookOrder.length || bookOrder.indexOf(m.book) !== -1)
    .sort((x, y) => { const a = rank(x), b = rank(y); return (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]); });

  if (!list.length) {
    clearCrossResults_();
    if (currentBook && selectedSheet) { loadSingleTabView(selectedSheet, keyword); } // ให้ขึ้นข้อความไม่พบตามปกติ
    else showInfoToast_('ไม่พบข้อมูลที่ตรงกับ "' + keyword + '" ในทุกไฟล์');
    return;
  }

  const t = list[0];
  if (t.book === currentBook && t.sheet === selectedSheet) {
    loadSingleTabView(selectedSheet, keyword);
    renderCrossResults_(keyword, list.slice(1), list[0]);
    if (list.length > 1) showInfoToast_(describeMatches_(list));
    return;
  }

  closeAllFolders();
  if (t.book !== currentBook) {
    await openBook(t.book, t.sheet, keyword);   // เปลี่ยนไฟล์ (และโฟลเดอร์/โลโก้ตามไฟล์) แล้วเปิดแท็บที่พบพร้อมคำค้นหา
    if (currentBook !== t.book) return;          // ผู้ใช้กดยกเลิกตอนถามว่าจะทิ้งฟอร์มที่กรอกค้างไว้ไหม
  } else {
    await selectTab(t.sheet, keyword);
    if (selectedSheet !== t.sheet) return;
  }
  if (seq !== crossTabSearchSeq_) return;
  renderCrossResults_(keyword, list.slice(1), list[0]);
  showInfoToast_(describeMatches_(list));
}

/* ===== ผลค้นหาในแท็บ/ไฟล์อื่นที่พบคำเดียวกัน (แสดงใต้ตารางหลัก) ===== */

function clearCrossResults_() {
  const ml = document.getElementById('mainTableLabel');
  if (ml) { ml.hidden = true; ml.innerHTML = ''; }
  const box = document.getElementById('crossResults');
  if (box) { box.hidden = true; box.innerHTML = ''; }
  const hb = document.getElementById('homeResults');
  if (hb) { hb.hidden = true; hb.innerHTML = ''; }
  crossRenderSeq_++;
}

/** ป้ายบอกตำแหน่งเหนือตารางหลัก (โผล่เมื่อคำค้นหานี้พบมากกว่า 1 แท็บ): โฟลเดอร์ › ไฟล์ › แท็บ */
function renderMainTableLabel_(others, main) {
  const ml = document.getElementById('mainTableLabel');
  if (!ml) return;
  ml.innerHTML = '';
  if (!others || !others.length || !currentBook || !selectedSheet) { ml.hidden = true; return; }
  const fn = folderNameOfBook_(currentBook);
  const path = document.createElement('span');
  path.className = 'cross-results__path';
  path.textContent = [fn, currentBook, selectedSheet].filter(Boolean).join(' › ');
  ml.appendChild(path);
  if (main && main.n) {
    const c = document.createElement('span');
    c.className = 'cross-results__count';
    c.textContent = main.n + ' รายการ';
    ml.appendChild(c);
  }
  const now = document.createElement('span');
  now.className = 'cross-results__go';
  now.textContent = 'กำลังดูแท็บนี้';
  ml.appendChild(now);
  ml.hidden = false;
}

let crossRenderSeq_ = 0;
async function renderCrossResults_(keyword, others, main, targetBox) {
  const isHome = !!targetBox;                       // ค้นจากหน้าค้นหา: แสดงทุกแท็บที่พบ ไม่เปิดไฟล์ใด
  const box = targetBox || document.getElementById('crossResults');
  if (!box) return;
  const seq = ++crossRenderSeq_;
  box.innerHTML = '';
  if (!isHome) renderMainTableLabel_(others, main);
  if (!others || !others.length || typeof supaTabView !== 'function') { box.hidden = true; return; }
  box.hidden = false;

  const title = document.createElement('p');
  title.className = 'cross-results__title';
  title.textContent = isHome
    ? 'พบ "' + keyword + '" ใน ' + others.length + ' แท็บ — กดชื่อแท็บเพื่อเปิดดูทั้งหมด'
    : 'พบข้อมูลนี้ในแท็บอื่นด้วย (' + others.length + ' แท็บ)';
  box.appendChild(title);

  for (const m of others.slice(0, isHome ? 12 : 8)) {
    if (seq !== crossRenderSeq_) return;
    const sec = document.createElement('section');
    sec.className = 'cross-results__section';

    const found = document.createElement('p');
    found.className = 'cross-results__found';
    found.textContent = 'พบ ' + m.n + ' รายการ';
    sec.appendChild(found);

    const head = document.createElement('button');
    head.type = 'button';
    head.className = 'cross-results__tab';
    const fn = folderNameOfBook_(m.book);
    head.innerHTML = '<span class="cross-results__path"></span><span class="cross-results__count"></span><span class="cross-results__go">เปิดแท็บนี้ →</span>';
    head.querySelector('.cross-results__path').textContent = [fn, m.book, m.sheet].filter(Boolean).join(' › ');
    head.querySelector('.cross-results__count').textContent = m.n + ' รายการ';
    head.title = 'เปิดแท็บ "' + m.sheet + '" แสดงทั้งหมด';
    head.addEventListener('click', () => switchToMatch_(m, keyword, others));
    sec.appendChild(head);

    const wrap = document.createElement('div');
    wrap.className = 'cross-results__table table-wrap';
    wrap.textContent = 'กำลังโหลด...';
    wrap._found = found;
    sec.appendChild(wrap);
    box.appendChild(sec);

    try {
      const res = await supaTabView({ book: m.book, sheet: m.sheet, q: keyword, offset: 0, limit: 10, slim: true, order: sortNewestFirst ? 'desc' : 'asc' });
      if (seq !== crossRenderSeq_) return;
      fillCrossTable_(wrap, res, m, keyword, others);
    } catch (err) {
      wrap.textContent = 'โหลดไม่สำเร็จ: ' + err.message;
    }
  }
}

function fillCrossTable_(wrap, res, m, keyword, others) {
  const headers = res.headers || [];
  const rows = res.results || [];
  if (wrap._found && typeof res.total === 'number') wrap._found.textContent = 'พบ ' + res.total + ' รายการ';
  const hasValue = (i) => rows.some(r => (r.cells[i] || '').toString().trim() !== '' || (r.links && r.links[i]));
  let cols = (res.listColumns && res.listColumns.length) ? res.listColumns.slice() : headers.map((_, i) => i);
  // คอลัมน์ Ticket ต้องมีเสมอถ้ามีลิงก์ (ลิงก์เก็บแยกจากข้อความในเซลล์ — ข้อความอาจว่างแต่ลิงก์มี)
  headers.forEach((name, i) => { if (isTicketColumn(name) && cols.indexOf(i) === -1) cols.push(i); });
  cols = cols.filter(i => headers[i] && hasValue(i)).sort((x, y) => x - y).slice(0, 9);
  wrap.textContent = '';
  if (!rows.length || !cols.length) { wrap.textContent = 'ไม่พบข้อมูล'; return; }

  const table = document.createElement('table');
  table.className = 'data-table';
  const thead = document.createElement('thead');
  const trh = document.createElement('tr');
  const th0 = document.createElement('th'); th0.className = 'data-table__rownum-col'; th0.textContent = 'แถวที่'; trh.appendChild(th0);
  cols.forEach(i => {
    const th = document.createElement('th');
    if (isTicketColumn(headers[i])) th.className = 'data-table__ticket-col';
    th.textContent = headers[i]; trh.appendChild(th);
  });
  thead.appendChild(trh); table.appendChild(thead);

  const tbody = document.createElement('tbody');
  rows.forEach(r => {
    const tr = document.createElement('tr');
    if (r.color) tr.style.setProperty('--row-color', r.color);
    const c0 = document.createElement('td'); c0.className = 'data-table__rownum'; c0.textContent = r.row; tr.appendChild(c0);
    cols.forEach(i => {
      const td = document.createElement('td');
      const v = (r.cells[i] || '').toString();
      // ลิงก์จริงของเซลล์ (ถ้ามี) หรือถ้าข้อความในเซลล์เป็น URL ตรงๆ ก็ใช้ข้อความนั้นเป็นลิงก์ (เหมือนตารางหลัก แสดงเป็นปุ่มสั้นๆ)
      const link = (r.links && r.links[i]) || (isTicketColumn(headers[i]) && isLikelyUrl(v) ? v.trim() : '');
      if (link && isLikelyUrl(link)) {
        td.className = 'data-table__ticket-col';
        const a = document.createElement('a');
        a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.className = 'ticket-link';
        a.textContent = v && !isLikelyUrl(v) ? shortenTicketLabel(v) : 'เปิด Ticket ↗';
        a.title = link;
        a.addEventListener('click', (e) => e.stopPropagation()); // กดลิงก์ = เปิด Ticket ไม่ใช่เปิดรายละเอียด
        td.appendChild(a);
      } else {
        td.textContent = v.length > 160 ? v.slice(0, 160) + '…' : v;
        if (v) td.title = v;
      }
      tr.appendChild(td);
    });
    // กดแถว = เปิดรายละเอียดข้อมูลทั้งแถว เหมือนตารางหลัก (ระบุไฟล์/แท็บของตารางนี้เอง)
    makeRowClickable_(tr, { book: m.book, sheet: m.sheet, row: r.row });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);

  if ((res.total || 0) > rows.length) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'cross-results__more';
    more.textContent = 'ดูทั้งหมด ' + res.total + ' รายการในแท็บนี้ →';
    more.addEventListener('click', () => switchToMatch_(m, keyword, others));
    wrap.appendChild(more);
  }
}

/** กดชื่อแท็บในรายการ "พบในแท็บอื่น" → สลับไปแท็บนั้น (และไฟล์/โฟลเดอร์ถ้าต่างกัน) แล้วแสดงแท็บเดิมไว้ใต้ตารางแทน */
async function switchToMatch_(m, keyword, others) {
  const rest = others.filter(x => !(x.book === m.book && x.sheet === m.sheet));
  if (currentBook && selectedSheet) rest.unshift({ book: currentBook, sheet: selectedSheet, n: serverTotal || 0 });
  closeAllFolders();
  if (m.book !== currentBook) {
    await openBook(m.book, m.sheet, keyword);
    if (currentBook !== m.book) return;
  } else {
    await selectTab(m.sheet, keyword);
    if (selectedSheet !== m.sheet) return;
  }
  renderCrossResults_(keyword, rest, m);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function folderNameOfBook_(book) {
  const f = (knownFolders || []).find(x => (x.books || []).indexOf(book) !== -1);
  return f ? f.name : '';
}

function describeMatches_(list) {
  const t = list[0];
  const fn = folderNameOfBook_(t.book);
  const where = [fn, t.book, t.sheet].filter(Boolean).join(' › ');
  const others = list.length - 1;
  return 'พบใน ' + where + (others > 0 ? ' (และอีก ' + others + ' แท็บ)' : '');
}

/* ช่องค้นหาตอนยังไม่ได้เปิดไฟล์ใด (หน้าแรก) — ค้นข้ามทุกไฟล์แบบเดียวกัน */
function setGlobalSearchLoading_(on) {
  const btn = document.getElementById('globalSearchButton');
  if (btn) { btn.disabled = !!on; btn.textContent = on ? 'กำลังค้นหา...' : 'ค้นหา'; }
}
(function setupGlobalSearch_() {
  const form = document.getElementById('globalSearchForm');
  const gi = document.getElementById('globalSearchInput');
  if (!form || !gi) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const kw = gi.value.trim();
    if (kw) searchHome_(kw);
  });
})();

/** แจ้งเตือนสั้นๆ มุมล่างของจอ หายเองใน 4 วินาที (ใช้กับผลค้นหาข้ามไฟล์ — แยกจาก showToast_ ของการบันทึก) */
function showInfoToast_(msg) {
  let el = document.getElementById('crossTabToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'crossTabToast';
    el.className = 'cross-tab-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('is-visible'), 4000);
}

function showHint(message, isError) {
  hint.textContent = message;
  hint.hidden = false;
  hint.classList.toggle('results__hint--error', !!isError);
  countLabel.hidden = true;
  tableWrap.hidden = true;
}

function setLoading(isLoading) {
  button.disabled = isLoading;
  button.textContent = isLoading ? 'กำลังค้นหา...' : 'ค้นหา';
}

/* ===== ลบแถว ===== */

async function deleteRow(row, rowEl, buttonEl) {
  const confirmed = await showConfirm_(`ยืนยันลบข้อมูลแถวที่ ${row.row} ในแท็บ "${row.sheet}" ออกจากชีตจริง?\n\nการลบนี้ย้อนกลับไม่ได้ทันที (กู้คืนได้ที่ปุ่มถังขยะ)`, 'ใช่, ลบ', 'ยกเลิก');
  if (!confirmed) return;

  buttonEl.disabled = true;
  try {
    await ensureFullRow_(row); // ต้องมีข้อมูลครบทุกคอลัมน์ก่อน ไม่งั้นลายนิ้วมือแถวจะไม่ตรง
    const result = await jsonpRequest(apiUrl({
      action: 'deleteRow', book: row.book || currentBook, sheet: row.sheet, row: row.row, fp: rowFp_(row)
    }));
    if (!result.ok) throw new Error(result.error || 'ลบไม่สำเร็จ');

    // ต้องโหลดข้อมูลใหม่ทั้งหมด ห้ามแค่ลบแถวนั้นออกจากตารางในหน่วยความจำ
    // เพราะการลบแถวในชีททำให้แถวที่อยู่ข้างล่างเลื่อนขึ้นมาทั้งหมด เลขแถวที่ค้างอยู่บนหน้าจอจะผิดทันที
    // (ถ้าไม่โหลดใหม่ การกดลบ/แก้ไขครั้งถัดไปจะไปโดนข้อมูลของเคสอื่น)
    if (row.__fromModal) {
      closeCaseModal();
      loadGlobalDashboard();
    }
    if (selectedSheet) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
    showToast_('ลบข้อมูลแล้ว ✓ (กู้คืนได้ที่ถังขยะ)', 'success');
  } catch (err) {
    if (isRowChangedError_(err)) {
      handleRowChangedError_(row);
      alert('ยังไม่ได้ลบ — แถวนี้ในชีทเพิ่งถูกแก้ไขหรือเลื่อนตำแหน่ง ระบบโหลดข้อมูลล่าสุดให้แล้ว กรุณาตรวจแล้วลองอีกครั้ง');
      if (selectedSheet) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
    } else {
      alert('เกิดข้อผิดพลาด: ' + err.message);
    }
    buttonEl.disabled = false;
  }
}

/* ===== แก้ไขข้อมูลแถว (ใช้ได้ทุกไฟล์ ทุกแท็บ ทั้งโหมดแท็บเดียวและโหมดทั้งหมดในไฟล์) ===== */

const editModal = document.getElementById('editModal');
const editModalMeta = document.getElementById('editModalMeta');
const editFields = document.getElementById('editFields');
const editCancel = document.getElementById('editCancel');
const editSubmit = document.getElementById('editSubmit');
const editStatus = document.getElementById('editStatus');

let editingRow = null; // แถวที่กำลังแก้ไขอยู่ (เก็บ book/sheet/row ไว้ใช้ตอนบันทึก)
let editingRowHeaders = []; // ชื่อคอลัมน์ของแท็บนั้น เรียงตามตำแหน่งจริง ใช้อัปเดตแถวในหน้าจอหลังบันทึก

/**
 * เปิดหน้าต่างแก้ไขข้อมูลแถว: โหลดรายชื่อคอลัมน์ + ตัวเลือก dropdown จริงของแท็บนั้น (action=headers)
 * และโหลดหัวตารางเต็ม (action=tableHeaders) เพื่อจับคู่ค่าปัจจุบันของแต่ละคอลัมน์ให้ตรงตำแหน่งใน row.cells
 * ใช้ row.sheet เสมอ (ไม่ใช่ selectedSheet) เพื่อให้ปลอดภัยแม้ข้อมูลมาจากแท็บอื่น
 */
async function openEditModal(row, prefill) {
  editingRow = row;
  editModalMeta.textContent = `แก้ไขแถวที่ ${row.row} ในแท็บ "${row.sheet}"`;
  editFields.innerHTML = '';
  editSubmit.disabled = true;
  setEditStatus('กำลังโหลดคอลัมน์...', null);
  if (editColorToggle) resetColorPicker_(editColorToggle, editColorPickers, editColorBg, editColorFont);
  editModal.hidden = false;

  try {
    // ดึงข้อมูลทั้งแถวมาด้วย เพราะตารางรายการมีแค่ไม่กี่คอลัมน์
    const [headersResult, tableHeadersResult] = await Promise.all([
      loadHeadersWithStatusOptions_(row.book || currentBook, row.sheet),
      jsonpRequest(apiUrl({ action: 'tableHeaders', book: row.book || currentBook, sheet: row.sheet })),
      ensureFullRow_(row)
    ]);
    if (!headersResult.ok) throw new Error(headersResult.error || 'โหลดคอลัมน์ไม่สำเร็จ');
    if (!tableHeadersResult.ok) throw new Error(tableHeadersResult.error || 'โหลดหัวตารางไม่สำเร็จ');

    const fullHeaders = tableHeadersResult.headers;
    editingRowHeaders = fullHeaders; // เก็บไว้ใช้อัปเดตแถวในหน้าจอทันทีหลังบันทึก
    renderEditFields(headersResult.headers, fullHeaders, row);
    if (prefill) {
      // เติมค่าที่ผู้ใช้กรอกไว้รอบก่อนกลับเข้าไป (กรณีบันทึกไม่สำเร็จ) จะได้ไม่ต้องพิมพ์ใหม่
      editFields.querySelectorAll('input, select, textarea').forEach(el => {
        const v = prefill[el.dataset.header];
        if (v === undefined) return;
        el.value = el.type === 'date' ? toDateInputValue_(v) : v;
      });
    }
    editSubmit.disabled = false;
    setEditStatus('', null);
  } catch (err) {
    setEditStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

function renderEditFields(headers, fullHeaders, row) {
  editFields.innerHTML = '';
  headers.filter(h => !isHiddenFormField_(h.name, row && row.book, row && row.sheet)).forEach(header => {
    const wrap = document.createElement('div');
    wrap.className = 'add-field';
    const label = document.createElement('label');
    label.textContent = header.name;
    label.setAttribute('for', `edit-field-${header.name}`);
    wrap.appendChild(label);

    let inputEl = buildFieldInput(header, 'edit-field-');
    const colIndex = fullHeaders.indexOf(header.name);
    if (colIndex !== -1) {
      const rawValue = (row.cells[colIndex] || '').toString();
      // ค่าปัจจุบันที่ไม่อยู่ในรายการตัวเลือก ต้องเพิ่มเข้าไปก่อน ไม่งั้นช่องเลือกจะว่าง แล้วกดบันทึกค่าเดิมจะหายไป
      if (inputEl.tagName === 'SELECT' && rawValue && !Array.from(inputEl.options).some(o => o.value === rawValue)) {
        const opt = document.createElement('option');
        opt.value = rawValue; opt.textContent = rawValue;
        inputEl.appendChild(opt);
      }
      // ค่าเวลาเดิมที่อ่านเป็นเวลาไม่ได้ (เช่นพิมพ์ข้อความไว้) — ใช้ช่องข้อความแทน ไม่งั้นกดบันทึกแล้วค่าเดิมหาย
      if (inputEl.type === 'date' && /\d{1,2}[:.]\d{2}/.test(rawValue) && parseDateTime_(rawValue)) {
        const dt = buildDateTimeInput_(header, 'edit-field-');
        inputEl = dt;
      }
      if (inputEl.dataset.kind === 'time' && rawValue.trim() && !toTimeInputValue_(rawValue)) {
        inputEl.dataset.kind = 'time-raw'; // ค่าเดิมไม่ใช่เวลา: ปล่อยให้พิมพ์อิสระ ไม่แปลงทิ้ง
      }
      inputEl.value = inputEl.dataset.kind === 'datetime' ? (parseDateTime_(rawValue) ? formatDateTime_(parseDateTime_(rawValue)) : rawValue)
        : inputEl.type === 'date' ? toDateInputValue_(rawValue)
        : inputEl.dataset.kind === 'time' ? toTimeInputValue_(rawValue) : rawValue;
    }
    inputEl.dataset.originalValue = inputEl.value; // ใช้เทียบตอนปิดหน้าต่างว่าแก้ไขอะไรค้างไว้ไหม
    wrap.appendChild(inputEl);
    editFields.appendChild(wrap);
    if (inputEl.tagName === 'TEXTAREA') requestAnimationFrame(() => { inputEl.style.height = 'auto'; inputEl.style.height = inputEl.scrollHeight + 'px'; });
  });
}

/**
 * แปลงค่าวันที่ที่อ่านมาจากชีต (ซึ่งอาจแสดงเป็น dd/MM/yyyy, d-M-yyyy หรือรูปแบบอื่นตามการตั้งค่าเซลล์)
 * ให้เป็นรูปแบบ yyyy-MM-dd ที่ input type="date" ต้องการ ไม่งั้นเบราว์เซอร์จะไม่โชว์ค่าเดิมให้ (ช่องว่างเปล่า)
 */
/** คอลัมน์เวลา: ชื่อมีคำว่า "เวลา" หรือ time (ไม่นับ "ระยะเวลา", timestamp, times/ครั้ง) */
function isTimeHeader_(name) {
  const n = (name || '').toString();
  if (/ระยะเวลา|timestamp|times\b|timeline|timeout/i.test(n)) return false;
  return /เวลา|\btime\b/i.test(n);
}

/** ค่าเวลาจากชีท (13:45, 13:45:20, 1:45 PM, หรือข้อความวันที่+เวลา) → HH:MM สำหรับ input type="time" */
function toTimeInputValue_(raw) {
  const str = (raw || '').toString().trim();
  const m = str.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM|am|pm)?/);
  if (!m) return '';
  let h = +m[1];
  const ap = (m[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  if (h > 23) return '';
  return String(h).padStart(2, '0') + ':' + m[2];
}

function toDateInputValue_(raw) {
  const str = (raw || '').toString().trim();
  if (!str) return '';

  // อยู่ในรูปแบบ yyyy-MM-dd อยู่แล้ว (มีหรือไม่มีเวลาต่อท้าย)
  let m = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;

  // dd/MM/yyyy หรือ dd-MM-yyyy
  m = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;

  // เผื่อรูปแบบอื่นที่ JavaScript แกะได้เอง (เช่น "Sep 30, 2026")
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const yyyy = parsed.getFullYear();
    const mm = (parsed.getMonth() + 1).toString().padStart(2, '0');
    const dd = parsed.getDate().toString().padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  return '';
}

/**
 * แปลงกลับจากค่าที่ input type="date" ส่งมา (รูปแบบ yyyy-MM-dd เสมอตามมาตรฐาน HTML)
 * ให้เป็น dd/MM/yyyy ก่อนบันทึกลงชีตจริง เพื่อให้ตรงกับรูปแบบวันที่ที่ใช้แสดงบนหน้าเว็บ
 * (ถ้าไม่ใช้ฟังก์ชันนี้ ชีตจะได้ค่าเป็น "2026-09-30" ปนกับแถวเดิมที่เป็น "30/09/2026")
 */
function fromDateInputValue_(isoValue) {
  const str = (isoValue || '').toString().trim();
  if (!str) return '';
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return str; // ไม่ใช่รูปแบบที่คาด ส่งค่าเดิมกลับไปเผื่อผู้ใช้พิมพ์เอง
  return `${m[3]}/${m[2]}/${m[1]}`;
}

editCancel.addEventListener('click', () => tryCloseEditModal_()); // ถามก่อนถ้าแก้ไขค้างไว้

// คลิกพื้นหลังนอกกล่องเพื่อปิด (คลิกในกล่องไม่ปิด) — ถามก่อนถ้าแก้ไขค้างไว้
editModal.addEventListener('click', (evt) => {
  if (evt.target === editModal) tryCloseEditModal_();
});

// กด Escape ปิดหน้าต่างแก้ไข
document.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape' && !editModal.hidden) tryCloseEditModal_();
});


/**
 * กล่องยืนยันบนหน้าเว็บ (แทน confirm() ของเบราว์เซอร์)
 * confirm() ของเบราว์เซอร์ถูกปิดได้ ถ้าผู้ใช้เคยติ๊ก "ไม่ต้องแสดงกล่องโต้ตอบจากหน้านี้อีก" แล้วจะผ่านไปเงียบๆ เหมือนกดตกลง
 * @return {Promise<boolean>} true = ผู้ใช้กดยืนยัน
 */
function showConfirm_(message, okLabel, cancelLabel) {
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay confirm-overlay';
    overlay.innerHTML = `<div class="modal-box modal-box--narrow confirm-box" role="alertdialog" aria-modal="true">
      <p class="confirm-box__icon">⚠️</p>
      <p class="confirm-box__msg"></p>
      <div class="confirm-box__actions">
        <button type="button" class="toolbar__btn toolbar__btn--muted" data-act="no"></button>
        <button type="button" class="toolbar__btn confirm-box__ok" data-act="yes"></button>
      </div></div>`;
    overlay.querySelector('.confirm-box__msg').textContent = message;
    overlay.querySelector('[data-act="yes"]').textContent = okLabel || 'ใช่, ยกเลิก';
    overlay.querySelector('[data-act="no"]').textContent = cancelLabel || 'กลับไปแก้ไขต่อ';
    const done = (v) => { document.removeEventListener('keydown', onKey, true); overlay.remove(); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    overlay.addEventListener('click', e => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act === 'yes') done(true); else if (act === 'no' || e.target === overlay) done(false);
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(overlay);
    overlay.querySelector('[data-act="no"]').focus();
  });
}

/** ปิดหน้าต่างแก้ไข โดยถามก่อนถ้ามีการแก้ไขค้างไว้ที่ยังไม่ได้บันทึก */
function tryCloseEditModal_() {
  const touched = Array.from(editFields.querySelectorAll('input, select, textarea'))
    .some(el => el.value !== (el.dataset.originalValue || ''));
  if (!touched) { closeEditModal(); return; }
  if (document.querySelector('.confirm-overlay')) return; // กล่องยืนยันเปิดอยู่แล้ว
  showConfirm_('คุณแก้ไขข้อมูลค้างไว้แต่ยังไม่ได้บันทึก\n\nต้องการยกเลิกใช่หรือไม่? การแก้ไขจะหายไป')
    .then(ok => { if (ok) closeEditModal(); });
}

function closeEditModal() {
  editModal.hidden = true;
  editingRow = null;
  editingRowHeaders = [];
  editFields.innerHTML = '';
  setEditStatus('', null);
  if (editColorToggle) resetColorPicker_(editColorToggle, editColorPickers, editColorBg, editColorFont);
}

editSubmit.addEventListener('click', async () => {
  if (!editingRow) return;
  const row = editingRow;
  const headersAtOpen = editingRowHeaders;
  const data = {};
  editFields.querySelectorAll('input, select, textarea').forEach(el => {
    data[el.dataset.header] = el.type === 'date' ? fromDateInputValue_(el.value) : el.value;
  });
  const colorChanged = !!(editColorToggle && editColorToggle.checked);
  const bg = colorChanged ? chosenColor_(editColorBg) : '';
  const font = colorChanged ? chosenColor_(editColorFont) : '';

  // หน้าต่างยังเปิดอยู่ระหว่างบันทึก แล้วค่อยปิดเมื่อบันทึกเสร็จจริง ผู้ใช้จะรู้ชัดว่าเสร็จแล้ว
  editSubmit.disabled = true;
  setEditStatus('กำลังบันทึก...', null);

  try {
    const result = await jsonpRequest(apiUrl({
      action: 'updateRow', book: row.book || currentBook, sheet: row.sheet, row: row.row,
      data: JSON.stringify(data), fp: rowFp_(row),
      // ส่งสีไปพร้อมกันเลย Apps Script ปรับสีในคำขอเดียวกัน ไม่ต้องรออีกรอบ
      bg: bg || '', font: font || ''
    }));
    if (!result.ok) throw new Error(result.error || 'บันทึกไม่สำเร็จ');

    let statusMessage = '✓ แก้ไขข้อมูลสำเร็จเรียบร้อยแล้ว';
    let colorFailed = false;
    if (colorChanged) {
      // Apps Script เวอร์ชันใหม่ตอบ colored มาแล้ว / เวอร์ชันเก่ายังไม่รองรับ ค่อยยิงแยกเหมือนเดิม
      let colored = result.colored;
      if (typeof colored !== 'boolean') {
        setEditStatus('กำลังปรับสีแถว...', null);
        colored = await applyRowColor_(row.sheet, row.row, bg, font, row.book);
      }
      colorFailed = !colored;
      statusMessage += colored ? ' (ปรับสีแถวแล้ว)' : ' (แต่ปรับสีแถวไม่สำเร็จ)';
    }

    // บันทึกเสร็จแล้ว: อัปเดตแถวบนหน้าจอ ปิดหน้าต่าง แล้วแจ้งผล
    const appliedLocally = !colorChanged && applyRowEditLocally_(row, data, headersAtOpen);
    invalidateFullRow_(row);
    closeEditModal();
    showToast_(statusMessage, colorFailed ? 'error' : 'success');
    // สีมาจากข้อมูลฝั่งชีท ต้องโหลดใหม่ถึงจะเห็น
    if (row.__fromModal) {
      // แก้จากหน้ารายละเอียดเคส: อัปเดตการ์ดด้านซ้าย และตารางถ้ากำลังเปิดแท็บเดียวกันอยู่
      loadGlobalDashboard();
      if (selectedSheet && row.book === currentBook && row.sheet === selectedSheet) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
    } else if (!appliedLocally && selectedSheet) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
  } catch (err) {
    if (isRowChangedError_(err)) {
      // ข้อมูลในชีทเพิ่งเปลี่ยน: โหลดค่าล่าสุดมาแสดงในหน้าต่างเดิมให้ตรวจก่อน
      handleRowChangedError_(row);
      await openEditModal(row, null);
      setEditStatus('ยังไม่ได้บันทึก — แถวนี้ในชีทเพิ่งถูกแก้ไข ค่าที่แสดงคือค่าล่าสุดในชีท กรุณาตรวจแล้วแก้ไขอีกครั้ง', 'error');
    } else {
      // ไม่สำเร็จ: หน้าต่างยังเปิดอยู่พร้อมค่าที่กรอกไว้ กดบันทึกซ้ำได้เลย
      setEditStatus('บันทึกไม่สำเร็จ: ' + err.message + ' — ค่าที่กรอกไว้ยังอยู่ กดบันทึกเพื่อลองใหม่', 'error');
    }
  } finally {
    editSubmit.disabled = false;
  }
});

function setEditStatus(message, type) {
  editStatus.textContent = message;
  editStatus.className = 'add-panel__status' + (type ? ` add-panel__status--${type}` : '');
}

/* ===== ปิดแผงย่อยทั้งหมด (ใช้ตอนสลับแท็บ/สลับโหมด) ===== */

/**
 * เช็กว่าฟอร์มเพิ่มข้อมูลมีอะไรกรอกค้างไว้ไหม
 * ใช้ก่อนปิดฟอร์มโดยไม่ได้บันทึก (สลับแท็บ/สลับไฟล์) จะได้เตือนก่อนข้อมูลหาย
 */
function addFormHasUnsavedInput_() {
  if (!addPanel || addPanel.hidden) return false;
  return Array.from(addFields.querySelectorAll('input, select, textarea'))
    .filter(el => el.type !== 'checkbox' && el.type !== 'radio' && el.type !== 'color')
    .some(el => (el.value || '').toString().trim() !== '');
}

/**
 * ถามก่อนทิ้งข้อมูลที่กรอกค้างไว้ในฟอร์มเพิ่มข้อมูล
 * @return {boolean} true = ไปต่อได้ (ไม่มีข้อมูลค้าง หรือผู้ใช้ยืนยันว่าทิ้งได้)
 */
let addLeaveBypass_ = false; // ผู้ใช้ยืนยันออกจากหน้าเพิ่มข้อมูลแล้ว (กันถามซ้ำสองรอบ)
function confirmDiscardAddForm_() {
  if (addLeaveBypass_) return true;
  if (!addFormHasUnsavedInput_()) return true;
  return confirm('คุณกรอกข้อมูลในฟอร์ม "เพิ่มข้อมูล" ค้างไว้แต่ยังไม่ได้บันทึก\n\nถ้าไปต่อ ข้อมูลที่กรอกไว้จะหายทั้งหมด ต้องการไปต่อหรือไม่?');
}


/**
 * กรอกข้อมูลค้างในหน้า "เพิ่มข้อมูล" แล้วกดเมนูอื่นทางซ้าย (ค้นหาข้อมูล, เคสรอตรวจสอบ, ประวัติ,
 * โฟลเดอร์/ไฟล์ ฯลฯ) → ถามก่อนว่าจะออกจากหน้านี้หรือไม่ ถ้าตอบ "ออก" ค่อยไปต่อตามที่กด
 */
document.addEventListener('click', async (e) => {
  if (addLeaveBypass_) return;
  const t = e.target && e.target.closest ? e.target.closest('.side-nav__item, .folder__file, .folder__add, #createBookToggle, #bookTrashToggle') : null;
  if (!t || t.id === 'navAdd' || e.target.closest('.folder__act')) return;
  if (!addFormHasUnsavedInput_()) return;
  e.preventDefault();
  e.stopPropagation();
  e.stopImmediatePropagation();
  const leave = await showConfirm_('คุณกรอกข้อมูลในหน้า "เพิ่มข้อมูล" ไว้แต่ยังไม่ได้บันทึก\n\nถ้าออกจากหน้านี้ ข้อมูลที่กรอกไว้จะหายทั้งหมด ต้องการออกจากหน้านี้หรือไม่?', 'ออกจากหน้านี้', 'อยู่ต่อ');
  if (!leave) return;
  addLeaveBypass_ = true;
  try { t.click(); } finally { setTimeout(() => { addLeaveBypass_ = false; }, 400); }
}, true);

// ปิด/รีเฟรชหน้าเว็บทั้งที่กรอกค้างอยู่ → ให้เบราว์เซอร์เตือน
window.addEventListener('beforeunload', (e) => {
  if (addFormHasUnsavedInput_()) { e.preventDefault(); e.returnValue = ''; }
});

function resetPanels() {
  addPanel.hidden = true;
  managePanel.hidden = true;
  trashPanel.hidden = true;
  addToggle.setAttribute('aria-pressed', 'false');
  addToggle.textContent = '+ เพิ่มข้อมูล';
  manageToggle.setAttribute('aria-pressed', 'false');
  manageToggle.textContent = 'จัดการข้อมูลชีทนี้';
  trashToggle.setAttribute('aria-pressed', 'false');
  trashToggle.textContent = '🗑 ถังขยะ';
}

/* ===== แถบเพิ่มข้อมูล ===== */

addToggle.addEventListener('click', () => {
  const isOpen = !addPanel.hidden;
  if (isOpen && !confirmDiscardAddForm_()) return;
  addPanel.hidden = isOpen;
  managePanel.hidden = true;
  trashPanel.hidden = true;
  manageToggle.setAttribute('aria-pressed', 'false');
  manageToggle.textContent = 'จัดการข้อมูลชีทนี้';
  trashToggle.setAttribute('aria-pressed', 'false');
  trashToggle.textContent = '🗑 ถังขยะ';
  addToggle.setAttribute('aria-pressed', String(!isOpen));
  addToggle.textContent = '+ เพิ่มข้อมูล'; // ข้อความปุ่มคงที่เสมอ ปิดฟอร์มด้วยปุ่มในฟอร์มแทน
  if (!isOpen) openAddTargetPicker_();
});

/**
 * โหลดรายชื่อคอลัมน์ของฟอร์มเพิ่ม/แก้ไข แล้วเติมตัวเลือกให้คอลัมน์ "สถานะ" ที่ไม่มี Dropdown ให้อ่าน
 *
 * บางแท็บตั้ง Dropdown สถานะแบบ "เลือกจากช่วงเซลล์" ที่ Apps Script อ่านตัวเลือกไม่ออก
 * (เช่น Z4 CS-GP 2026 / บัค - ไอเทมหาย - ถามทั่วไป) ฟอร์มจึงขึ้นเป็นช่องพิมพ์
 * กรณีนี้หน้าเว็บสร้างตัวเลือกเอง จากสถานะที่แท็บนั้นใช้อยู่จริง (นับจาก Supabase เรียงจากใช้บ่อยสุด)
 * ถ้าแท็บยังไม่มีสถานะเลย ใช้ รอตรวจสอบ / แก้ไขแล้ว
 * คอลัมน์ที่มี Dropdown อ่านได้อยู่แล้ว ไม่แตะเลย — ใช้ตัวเลือกจากชีทตามเดิม
 */
const DEFAULT_STATUS_OPTIONS = ['รอตรวจสอบ', 'แก้ไขแล้ว'];
async function loadHeadersWithStatusOptions_(book, sheet) {
  const result = await jsonpRequest(apiUrl({ action: 'headers', book, sheet }));
  if (!result || !result.ok || !Array.isArray(result.headers)) return result;
  const missing = result.headers.filter(h =>
    /^(สถานะ|status)$/i.test((h.name || '').toString().trim()) && !(h.options && h.options.length));
  if (!missing.length) return result;
  let values = [];
  try {
    if (typeof supaReady === 'function' && supaReady() && typeof supaStatusTally === 'function') {
      const t = await supaStatusTally(book, sheet);
      values = Object.keys(t.tally || {})
        .filter(v => v && v !== NO_STATUS_LABEL_CLIENT)
        .sort((a, b) => (t.tally[b] || 0) - (t.tally[a] || 0));
    }
  } catch (e) { values = []; }
  // รวม รอตรวจสอบ / แก้ไขแล้ว เสมอ แม้ข้อมูลในแท็บจะมีแค่สถานะเดียว แล้วต่อด้วยสถานะอื่นที่พบในข้อมูล
  values = DEFAULT_STATUS_OPTIONS.concat(values.filter(v => DEFAULT_STATUS_OPTIONS.indexOf(v) === -1));
  missing.forEach(h => { h.options = values.slice(); h.optionsFromData = true; });
  return result;
}

/* ===== เลือกไฟล์/แท็บปลายทางในฟอร์มเพิ่มข้อมูล (ไม่ต้องเปิดไฟล์/แท็บก่อน) ===== */
let addTarget = { book: '', sheet: '' };
const addTargetBookSel = document.getElementById('addTargetBook');
const addTargetSheetSel = document.getElementById('addTargetSheet');
const addSheetsCache_ = {};

function fillAddBookSelect_() {
  addTargetBookSel.innerHTML = '';
  const ph = document.createElement('option');
  ph.value = ''; ph.textContent = 'กรุณาเลือกไฟล์';
  addTargetBookSel.appendChild(ph);
  const used = {};
  (knownFolders || []).forEach(f => {
    if (!f.books || !f.books.length) return;
    const g = document.createElement('optgroup');
    g.label = f.name;
    f.books.forEach(b => { used[b] = true; const o = document.createElement('option'); o.value = b; o.textContent = b; g.appendChild(o); });
    addTargetBookSel.appendChild(g);
  });
  if (currentBook && !used[currentBook]) {
    const o = document.createElement('option'); o.value = currentBook; o.textContent = currentBook; addTargetBookSel.appendChild(o);
  }
}

async function fillAddSheetSelect_(book, preselect) {
  addTargetSheetSel.innerHTML = '';
  const ph = document.createElement('option');
  ph.value = ''; ph.textContent = 'กรุณาเลือกแท็บ';
  addTargetSheetSel.appendChild(ph);
  addTargetSheetSel.disabled = !book;
  if (!book) return;
  let sheets = addSheetsCache_[book];
  if (!sheets) {
    ph.textContent = 'กำลังโหลดแท็บ...';
    try {
      const r = await jsonpRequest(apiUrl({ action: 'sheets', book }));
      if (!r.ok) throw new Error(r.error || 'โหลดแท็บไม่สำเร็จ');
      sheets = (r.sheets || []).map(s => s.name);
      addSheetsCache_[book] = sheets;
    } catch (err) {
      ph.textContent = '-- โหลดแท็บไม่สำเร็จ --';
      setAddStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
      return;
    }
    if (addTargetBookSel.value !== book) return; // ผู้ใช้เปลี่ยนไฟล์ไปแล้วระหว่างรอ
    ph.textContent = 'กรุณาเลือกแท็บ';
  }
  sheets.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = n; addTargetSheetSel.appendChild(o); });
  if (preselect && sheets.indexOf(preselect) !== -1) addTargetSheetSel.value = preselect;
}

/** เปิดฟอร์มเพิ่มข้อมูล: ตั้งค่าเริ่มต้นเป็นไฟล์/แท็บที่เปิดอยู่ (ถ้ามี) แต่เปลี่ยนได้ทันที */
async function openAddTargetPicker_() {
  addTarget = { book: '', sheet: '' }; // เปิดหน้าเปล่าเสมอ ต้องเลือกไฟล์/แท็บก่อน
  fillAddBookSelect_();
  addTargetBookSel.value = addTarget.book;
  await fillAddSheetSelect_(addTarget.book, addTarget.sheet);
  loadAddFields();
}

async function onAddTargetChange_(level) {
  const newBook = addTargetBookSel.value;
  const newSheet = level === 'book' ? '' : addTargetSheetSel.value;
  const changed = newBook !== addTarget.book || newSheet !== addTarget.sheet;
  if (!changed) return;
  if (addFormHasUnsavedInput_()) {
    const ok = await showConfirm_('คุณกรอกข้อมูลไว้แล้ว ถ้าเปลี่ยนไฟล์/แท็บ ข้อมูลที่กรอกจะหายทั้งหมด\n\nต้องการเปลี่ยนใช่หรือไม่?', 'เปลี่ยน', 'ไม่เปลี่ยน');
    if (!ok) {
      addTargetBookSel.value = addTarget.book;
      if (level === 'book') await fillAddSheetSelect_(addTarget.book, addTarget.sheet);
      else addTargetSheetSel.value = addTarget.sheet;
      return;
    }
  }
  if (level === 'book') {
    addTarget = { book: newBook, sheet: '' };
    await fillAddSheetSelect_(newBook, '');
  } else {
    addTarget = { book: newBook, sheet: newSheet };
  }
  loadAddFields();
}
if (addTargetBookSel) addTargetBookSel.addEventListener('change', () => onAddTargetChange_('book'));
if (addTargetSheetSel) addTargetSheetSel.addEventListener('change', () => onAddTargetChange_('sheet'));

async function loadAddFields() {
  const book = addTarget.book, sheet = addTarget.sheet;
  addPanelSheetName.textContent = sheet;
  addFields.innerHTML = '';
  addSubmitButton.disabled = true;
  addPanel.classList.toggle('add-panel--empty', !book || !sheet);
  if (!book || !sheet) {
    setAddStatus(!book ? 'เลือกไฟล์และแท็บที่ต้องการเพิ่มข้อมูล' : 'เลือกแท็บที่ต้องการเพิ่มข้อมูล', null);
    return;
  }
  setAddStatus('กำลังโหลดคอลัมน์...', null);
  try {
    const result = await loadHeadersWithStatusOptions_(book, sheet);
    if (addTarget.book !== book || addTarget.sheet !== sheet) return; // เลือกที่อื่นไปแล้ว
    if (!result.ok) throw new Error(result.error || 'โหลดคอลัมน์ไม่สำเร็จ');
    renderAddFields(result.headers, book, sheet);
    addSubmitButton.disabled = false;
    setAddStatus('', null);
  } catch (err) {
    setAddStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

/**
 * ช่องที่ไม่ต้องแสดงในฟอร์มเพิ่ม/แก้ไข แยกตาม "ไฟล์|แท็บ" (ค่าในชีทไม่ถูกแตะ เพราะไม่ส่งช่องนั้นไปบันทึก)
 */
const HIDDEN_FORM_FIELDS = {
  'CS TOSM 2026|IAP': ['Purchase Time']
};
function isHiddenFormField_(name, book, sheet) {
  const list = HIDDEN_FORM_FIELDS[(book || currentBook || '').trim() + '|' + (sheet || selectedSheet || '').trim()] || [];
  const n = (name || '').toString().trim().toLowerCase();
  return list.some(x => x.toLowerCase() === n);
}

/** เฉพาะ "พิจารณาปลด 2026 › ชีทพิจารณาปลด": ช่อง EXE ID ใส่ได้หลายไอดี (Shift+Enter ขึ้นบรรทัดใหม่) บันทึกไอดีละ 1 แถว */
function isMultiExeIdTarget_(book, sheet) {
  return (book || '').trim() === 'พิจารณาปลด 2026' && (sheet || '').trim() === 'ชีทพิจารณาปลด';
}

function isMergeDownHeader_(name) {
  return isTicketColumn(name) || /note\s*cs/i.test((name || '').toString());
}

function buildMultiExeIdInput_(header) {
  const ta = document.createElement('textarea');
  ta.rows = 1;
  ta.className = 'field-multiline';
  ta.id = 'field-' + header.name;
  ta.dataset.header = header.name;
  ta.dataset.multiExe = '1';
  ta.dataset.multiRow = '1';
  ta.placeholder = '';
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
  ta.addEventListener('input', grow);
  ta.addEventListener('focus', grow);
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) e.preventDefault();
  });
  restrictToEnglish_(ta);
  requestAnimationFrame(grow);
  return ta;
}

let addFormHeaders_ = [];
function renderAddFields(headers, book, sheet) {
  addFormHeaders_ = headers.filter(h => !isHiddenFormField_(h.name, book, sheet));
  addFields.innerHTML = '';
  headers.filter(h => !isHiddenFormField_(h.name, book, sheet)).forEach(header => {
    const wrap = document.createElement('div');
    wrap.className = 'add-field';
    const label = document.createElement('label');
    label.textContent = header.name;
    label.setAttribute('for', `field-${header.name}`);
    wrap.appendChild(label);
    const multiTarget = isMultiExeIdTarget_(book, sheet);
    const inputEl = isExeIdHeader_(header.name) && multiTarget ? buildMultiExeIdInput_(header) : buildFieldInput(header);
    // ชีทพิจารณาปลด: ทุกช่องข้อความ Shift+Enter ขึ้นบรรทัดใหม่ = ลงแถวถัดไปในชีท
    // Ticket และ ไอดีอื่นๆที่เกี่ยวข้อง / Note Cs: ใส่แถวแรกแถวเดียว แล้วผสานเซลล์ลงมาเท่าจำนวนแถว EXE ID
    if (multiTarget && isMergeDownHeader_(header.name)) inputEl.dataset.mergeDown = '1';
    else if (multiTarget && inputEl.tagName === 'TEXTAREA') inputEl.dataset.multiRow = '1';
    wrap.appendChild(inputEl);
    addFields.appendChild(wrap);
  });
}

function buildFieldInput(header, idPrefix) {
  const prefix = idPrefix || 'field-';
  const isDateColumn = /วันที่|date/i.test(header.name);
  const isTimeColumn = !isDateColumn && isTimeHeader_(header.name);
  const isDateTimeColumn = isDateColumn && isDateTimeHeader_(header.name);

  // คอลัมน์ Ticket เป็นช่องกรอกข้อความ/ลิงก์ปกติเสมอ (ในชีทบางแท็บตั้งเป็นรายการให้เลือก ซึ่งไม่เหมาะกับเลข/ลิงก์ Ticket)
  if (header.options && header.options.length > 0 && !isTicketColumn(header.name)) {
    const select = document.createElement('select');
    select.id = `${prefix}${header.name}`;
    select.dataset.header = header.name;
    const blank = document.createElement('option');
    blank.value = ''; blank.textContent = '-- เลือก --';
    select.appendChild(blank);
    header.options.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v; opt.textContent = v;
      select.appendChild(opt);
    });
    return select;
  }

  // ช่องข้อความทั่วไปเป็น textarea: กด Shift+Enter เพื่อขึ้นบรรทัดใหม่ (Enter เฉยๆ ไม่ขึ้นบรรทัด กันเผลอกด)
  // ยกเว้นช่องวันที่ และ EXE ID (รหัสบรรทัดเดียว)
  if (isDateTimeColumn) return buildDateTimeInput_(header, prefix);

  if (isTimeColumn) {
    const t = document.createElement('input');
    t.type = 'text';
    t.className = 'time-field';
    t.dataset.kind = 'time';
    t.placeholder = '--:--';
    t.autocomplete = 'off';
    t.inputMode = 'numeric';
    t.id = `${prefix}${header.name}`;
    t.dataset.header = header.name;
    attachTimePicker_(t);
    return t;
  }

  if (!isDateColumn && !isExeIdHeader_(header.name)) {
    const ta = document.createElement('textarea');
    ta.rows = 1;
    ta.className = 'field-multiline';
    ta.id = `${prefix}${header.name}`;
    ta.dataset.header = header.name;
    ta.placeholder = '';
    ta.title = 'กด Shift+Enter เพื่อขึ้นบรรทัดใหม่';
    const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    ta.addEventListener('input', grow);
    ta.addEventListener('focus', grow);
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) e.preventDefault();
    });
    // ค่าที่ใส่ด้วยโค้ด (ตอนเปิดแก้ไข) ไม่ยิง input — ขยายความสูงให้หลังวาดเสร็จ
    requestAnimationFrame(grow);
    return ta;
  }

  const inputEl = document.createElement('input');
  inputEl.type = isDateColumn ? 'date' : 'text';
  inputEl.id = `${prefix}${header.name}`;
  inputEl.dataset.header = header.name;
  if (isExeIdHeader_(header.name)) restrictToEnglish_(inputEl);
  return inputEl;
}

/**
 * ช่อง EXE ID พิมพ์ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข และสัญลักษณ์บนแป้นพิมพ์อังกฤษเท่านั้น
 *
 * EXE ID เป็นรหัสบัญชีในระบบเกม ถ้าเผลอพิมพ์ตอนแป้นยังเป็นภาษาไทย (เช่น "flukeksnc" กลายเป็น "ดสีา...")
 * จะได้ค่าที่ค้นหาในระบบเกมไม่เจอ และค้นในเว็บนี้ก็ไม่เจอด้วย
 *
 * ตัดทิ้งตอนพิมพ์และตอนวาง (ใช้เหตุการณ์ input ซึ่งครอบคลุมทั้งสองแบบ)
 * แล้วขึ้นข้อความเตือนสั้นๆ ใต้ช่อง ให้รู้ว่าแป้นพิมพ์ยังเป็นภาษาอื่นอยู่ ไม่ใช่ช่องเสีย
 */
function restrictToEnglish_(inputEl) {
  inputEl.setAttribute('lang', 'en');
  inputEl.setAttribute('autocomplete', 'off');
  inputEl.setAttribute('autocapitalize', 'off');
  inputEl.setAttribute('spellcheck', 'false');
  inputEl.setAttribute('inputmode', 'latin');

  let warn = null;
  let warnTimer = null;
  inputEl.addEventListener('input', () => {
    const before = inputEl.value;
    const after = before.replace(inputEl.tagName === 'TEXTAREA' ? /[^\x20-\x7E\n]/g : /[^\x20-\x7E]/g, ''); // อนุญาตเฉพาะตัวอักษรที่พิมพ์ได้บนแป้นภาษาอังกฤษ
    if (after === before) return;

    // ตัดออกแล้วให้เคอร์เซอร์อยู่ตำแหน่งเดิม ไม่เด้งไปท้ายข้อความ
    const caret = inputEl.selectionStart || after.length;
    const removedBeforeCaret = before.slice(0, caret).length - before.slice(0, caret).replace(inputEl.tagName === 'TEXTAREA' ? /[^\x20-\x7E\n]/g : /[^\x20-\x7E]/g, '').length;
    inputEl.value = after;
    const pos = Math.max(0, caret - removedBeforeCaret);
    try { inputEl.setSelectionRange(pos, pos); } catch (e) { /* บางชนิดช่องไม่รองรับ ไม่เป็นไร */ }

    if (!warn) {
      warn = document.createElement('p');
      warn.className = 'field-warn';
      inputEl.insertAdjacentElement('afterend', warn);
    }
    warn.textContent = 'EXE ID พิมพ์ได้เฉพาะภาษาอังกฤษ — กรุณาเปลี่ยนแป้นพิมพ์เป็นภาษาอังกฤษ';
    warn.hidden = false;
    clearTimeout(warnTimer);
    warnTimer = setTimeout(() => { if (warn) warn.hidden = true; }, 3000);
  });
}

/* ===== เปลี่ยนสีพื้นหลัง/ตัวอักษรของแถว (ใช้ทั้งตอนเพิ่มข้อมูลและแก้ไขข้อมูล) ===== */

const addColorToggle = document.getElementById('addColorToggle');
const addColorPickers = document.getElementById('addColorPickers');
const addColorBg = document.getElementById('addColorBg');
const addColorFont = document.getElementById('addColorFont');
const addColorReset = document.getElementById('addColorReset');

if (addColorToggle) {
  addColorToggle.addEventListener('change', () => {
    addColorPickers.hidden = !addColorToggle.checked;
  });
}
if (addColorReset) {
  addColorReset.addEventListener('click', () => {
    setSwatchColor_('addColorBg', '#ffffff', true);
    setSwatchColor_('addColorFont', '#000000', true);
    addColorToggle.checked = true;
    addColorPickers.hidden = false;
  });
}

const editColorToggle = document.getElementById('editColorToggle');
const editColorPickers = document.getElementById('editColorPickers');
const editColorBg = document.getElementById('editColorBg');
const editColorFont = document.getElementById('editColorFont');
const editColorReset = document.getElementById('editColorReset');

if (editColorToggle) {
  editColorToggle.addEventListener('change', () => {
    editColorPickers.hidden = !editColorToggle.checked;
  });
}
if (editColorReset) {
  editColorReset.addEventListener('click', () => {
    setSwatchColor_('editColorBg', '#ffffff', true);
    setSwatchColor_('editColorFont', '#000000', true);
    editColorToggle.checked = true;
    editColorPickers.hidden = false;
  });
}

/** ส่ง request เปลี่ยนสีพื้นหลัง/ตัวอักษรของแถวที่ระบุไปยังชีตจริง เป็น best-effort — ถ้าพลาดจะไม่ทำให้การบันทึกข้อมูลหลักถือว่าล้มเหลว */
async function applyRowColor_(sheetName, rowNum, bg, font, book) {
  try {
    const result = await jsonpRequest(apiUrl({ action: 'setRowColor', book: book || currentBook, sheet: sheetName, row: rowNum, bg: bg || '', font: font || '' }));
    return !!(result && result.ok);
  } catch (e) {
    return false;
  }
}

/** ตั้งค่าสีให้ทั้ง input ที่เก็บค่าจริง (hidden) และปุ่มสี่เหลี่ยมที่โชว์สีนั้นให้ตรงกันเสมอ */
function setSwatchColor_(hiddenInputId, hex, chosenByUser) {
  const hiddenInput = document.getElementById(hiddenInputId);
  if (hiddenInput) {
    hiddenInput.value = hex;
    // จำไว้ว่าผู้ใช้ "ตั้งใจเลือกสีนี้" หรือเป็นแค่ค่าเริ่มต้นที่ยังไม่ได้แตะ
    // ถ้าไม่แยกตรงนี้ คนที่เลือกแค่สีพื้นหลังจะโดนบังคับสีตัวอักษรเป็นดำไปด้วย
    // ซึ่งจะไปลบสีของลิงก์และรูปแบบเดิมที่ตั้งไว้ในชีททั้งแถว
    if (chosenByUser) hiddenInput.dataset.chosen = 'true';
  }
  const btn = document.querySelector(`.color-swatch-btn[data-target="${hiddenInputId}"]`);
  if (btn) btn.style.background = hex;
}

function resetColorPicker_(toggleEl, pickersEl, bgEl, fontEl) {
  toggleEl.checked = false;
  pickersEl.hidden = true;
  setSwatchColor_(bgEl.id, '#ffffff');
  setSwatchColor_(fontEl.id, '#000000');
  delete bgEl.dataset.chosen;
  delete fontEl.dataset.chosen;
}

/** คืนค่าสีเฉพาะที่ผู้ใช้เลือกจริง ถ้ายังไม่ได้แตะจะคืนค่าว่าง = ไม่ต้องไปเปลี่ยนสีนั้นในชีท */
function chosenColor_(inputEl) {
  return (inputEl && inputEl.dataset.chosen === 'true') ? inputEl.value : '';
}

/* ===== ตัวเลือกสีแบบกำหนดเอง (popover เดียวใช้ร่วมกันทุกปุ่มสี คล้ายตัวเลือกสีใน Excel) ===== */
(function initColorPickerPopover_() {
  const popover = document.getElementById('colorPickerPopover');
  if (!popover) return;
  const svBox = document.getElementById('colorPickerSV');
  const svCursor = document.getElementById('colorPickerSVCursor');
  const hueBox = document.getElementById('colorPickerHue');
  const hueCursor = document.getElementById('colorPickerHueCursor');
  const presetsBox = document.getElementById('colorPickerPresets');
  const preview = document.getElementById('colorPickerPreview');
  const hexInput = document.getElementById('colorPickerHex');
  const rInput = document.getElementById('colorPickerR');
  const gInput = document.getElementById('colorPickerG');
  const bInput = document.getElementById('colorPickerB');
  const okBtn = document.getElementById('colorPickerOk');
  const cancelBtn = document.getElementById('colorPickerCancel');

  const PRESETS = [
    '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef', '#f3f3f3', '#ffffff',
    '#f4c7c3', '#fce8b2', '#fff2cc', '#d9ead3', '#b7e1cd', '#d0e0e3', '#c9daf8', '#cfe2f3', '#d9c2e9', '#ead1dc',
    '#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#9fc5e8', '#b4a7d6', '#d5a6bd', '#e06666',
    '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#6d9eeb', '#6fa8dc', '#8e7cc3', '#c27ba0', '#cc0000', '#e69138',
    '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#3d85c6', '#674ea7', '#a64d79', '#990000', '#b45f06', '#bf9000'
  ];

  let hue = 0, sat = 0, val = 1;
  let targetInputId = null;
  let targetBtn = null;

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r, g, b;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = (((g - b) / d) % 6);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(n => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('');
  }

  function hexToRgb(hex) {
    const cleaned = (hex || '').trim().replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
    return { r: parseInt(cleaned.slice(0, 2), 16), g: parseInt(cleaned.slice(2, 4), 16), b: parseInt(cleaned.slice(4, 6), 16) };
  }

  function currentHex() {
    const { r, g, b } = hsvToRgb(hue, sat, val);
    return rgbToHex(r, g, b);
  }

  function renderFromHsv() {
    const { r, g, b } = hsvToRgb(hue, sat, val);
    const hex = rgbToHex(r, g, b);
    preview.style.background = hex;
    hexInput.value = hex;
    rInput.value = r;
    gInput.value = g;
    bInput.value = b;
    svBox.style.backgroundColor = `hsl(${hue}, 100%, 50%)`;
    svCursor.style.left = (sat * 100) + '%';
    svCursor.style.top = ((1 - val) * 100) + '%';
    hueCursor.style.left = (hue / 360 * 100) + '%';
  }

  function setFromHex(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    hue = hsv.s === 0 ? hue : hsv.h;
    sat = hsv.s;
    val = hsv.v;
    renderFromHsv();
  }

  function setFromRgbInputs() {
    const r = clamp(parseInt(rInput.value, 10) || 0, 0, 255);
    const g = clamp(parseInt(gInput.value, 10) || 0, 0, 255);
    const b = clamp(parseInt(bInput.value, 10) || 0, 0, 255);
    const hsv = rgbToHsv(r, g, b);
    hue = hsv.h; sat = hsv.s; val = hsv.v;
    renderFromHsv();
  }

  PRESETS.forEach(hex => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-picker__preset';
    btn.style.background = hex;
    btn.title = hex;
    btn.addEventListener('click', () => setFromHex(hex));
    presetsBox.appendChild(btn);
  });

  function svPointerToValue(evt) {
    const rect = svBox.getBoundingClientRect();
    sat = clamp((evt.clientX - rect.left) / rect.width, 0, 1);
    val = 1 - clamp((evt.clientY - rect.top) / rect.height, 0, 1);
    renderFromHsv();
  }

  function huePointerToValue(evt) {
    const rect = hueBox.getBoundingClientRect();
    hue = clamp((evt.clientX - rect.left) / rect.width, 0, 1) * 360;
    renderFromHsv();
  }

  function bindDrag(el, onMove) {
    el.addEventListener('pointerdown', (evt) => {
      evt.preventDefault();
      onMove(evt);
      const move = (e) => onMove(e);
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
  }
  bindDrag(svBox, svPointerToValue);
  bindDrag(hueBox, huePointerToValue);

  hexInput.addEventListener('change', () => {
    let hex = hexInput.value.trim();
    if (hex && hex[0] !== '#') hex = '#' + hex;
    if (hexToRgb(hex)) setFromHex(hex);
    else hexInput.value = currentHex();
  });
  [rInput, gInput, bInput].forEach(inp => inp.addEventListener('change', setFromRgbInputs));

  function openPicker(triggerBtn, hiddenInputId) {
    targetInputId = hiddenInputId;
    targetBtn = triggerBtn;
    const hiddenInput = document.getElementById(hiddenInputId);
    setFromHex((hiddenInput && hiddenInput.value) || '#ffffff');

    popover.hidden = false;
    const rect = triggerBtn.getBoundingClientRect();
    const popW = popover.offsetWidth || 220;
    const popH = popover.offsetHeight || 340;
    let left = rect.left;
    let top = rect.bottom + 6;
    if (left + popW > window.innerWidth - 8) left = window.innerWidth - popW - 8;
    if (top + popH > window.innerHeight - 8) top = rect.top - popH - 6;
    popover.style.left = Math.max(8, left) + 'px';
    popover.style.top = Math.max(8, top) + 'px';
  }

  function closePicker() {
    popover.hidden = true;
    targetInputId = null;
    targetBtn = null;
  }

  okBtn.addEventListener('click', () => {
    if (targetInputId) setSwatchColor_(targetInputId, currentHex(), true);
    closePicker();
  });
  cancelBtn.addEventListener('click', closePicker);

  document.addEventListener('mousedown', (evt) => {
    if (popover.hidden) return;
    if (popover.contains(evt.target) || (targetBtn && targetBtn.contains(evt.target))) return;
    closePicker();
  });

  document.querySelectorAll('.color-swatch-btn').forEach(btn => {
    btn.addEventListener('click', (evt) => {
      evt.stopPropagation();
      openPicker(btn, btn.dataset.target);
    });
  });
})();

addSubmitButton.addEventListener('click', async () => {
  if (!addTarget.book || !addTarget.sheet) return;
  const sheetName = addTarget.sheet;
  const book = addTarget.book;
  const data = {};
  addFields.querySelectorAll('input, select, textarea').forEach(el => {
    data[el.dataset.header] = el.type === 'date' ? fromDateInputValue_(el.value) : el.value;
  });
  const wantColor = !!(addColorToggle && addColorToggle.checked);
  const bg = wantColor ? chosenColor_(addColorBg) : '';
  const font = wantColor ? chosenColor_(addColorFont) : '';

  // ฟอร์มยังเปิดอยู่ระหว่างบันทึก แล้วค่อยปิดเมื่อบันทึกเสร็จจริง ผู้ใช้จะรู้ชัดว่าเสร็จแล้ว
  // (ปิดทันทีตั้งแต่กดทำให้ไม่แน่ใจว่าบันทึกไปหรือยัง)
  addSubmitButton.disabled = true;
  setAddStatus('กำลังบันทึก...', null);

  // ช่อง EXE ID แบบหลายบรรทัด (เฉพาะชีทพิจารณาปลด): แต่ละไอดี = 1 แถว ข้อมูลช่องอื่นใช้ค่าเดียวกัน
  const multiEls = Array.from(addFields.querySelectorAll('textarea[data-multi-row="1"]'));
  const mergeDownHeaders = Array.from(addFields.querySelectorAll('[data-merge-down="1"]')).map(el => el.dataset.header);
  let multiCols = null;
  let dataList = [data];
  if (multiEls.length) {
    multiCols = multiEls.map(el => {
      const lines = (el.value || '').split(/\r?\n/).map(x => x.trim());
      while (lines.length && !lines[lines.length - 1]) lines.pop();
      return { el: el, header: el.dataset.header, lines: lines };
    });
    const n = Math.max(1, ...multiCols.map(c => c.lines.length));
    if (n > 50) {
      setAddStatus('เพิ่มได้ครั้งละไม่เกิน 50 แถว (ตอนนี้มี ' + n + ' แถว)', 'error');
      addSubmitButton.disabled = false;
      return;
    }
    // บรรทัดที่ i ของทุกช่อง = แถวที่ i / ช่องที่มีบรรทัดเดียวใช้ค่าเดียวกันทุกแถว
    dataList = [];
    for (let r = 0; r < n; r++) {
      const row = Object.assign({}, data);
      multiCols.forEach(c => { row[c.header] = c.lines.length === 1 ? c.lines[0] : (c.lines[r] || ''); });
      // ช่องที่ผสานลงมา: มีค่าเฉพาะแถวแรก แถวอื่นว่าง (ผสานเซลล์หลังบันทึกเสร็จ)
      if (r > 0) mergeDownHeaders.forEach(h => { row[h] = ''; });
      dataList.push(row);
    }
  }
  const exeCol = multiCols ? multiCols.find(c => isExeIdHeader_(c.header)) : null;

  const savedRows = [];
  let colorFailed = false;
  try {
    for (let i = 0; i < dataList.length; i++) {
      if (dataList.length > 1) setAddStatus('กำลังบันทึก ' + (i + 1) + '/' + dataList.length + '...', null);
      let result;
      try {
        result = await jsonpRequest(apiUrl({
          action: 'add', book: book, sheet: sheetName, data: JSON.stringify(dataList[i]),
          bg: bg || '', font: font || ''   // ปรับสีในคำขอเดียวกัน
        }));
        if (!result.ok) throw new Error(result.error || 'บันทึกไม่สำเร็จ');
      } catch (err) {
        if (savedRows.length) {
          // บันทึกไปแล้วบางส่วน: เหลือเฉพาะไอดีที่ยังไม่ได้บันทึกในช่อง กันกดบันทึกซ้ำแล้วซ้ำแถว
          if (multiCols) multiCols.forEach(c => { if (c.lines.length > 1) c.el.value = c.lines.slice(i).join('\n'); });
          err.message = 'บันทึกสำเร็จแล้ว ' + savedRows.length + ' แถว (แถวที่ ' + savedRows.join(', ') + ') แต่หยุดที่แถวลำดับที่ ' + (i + 1) + (exeCol && exeCol.lines[i] ? ' (EXE ID "' + exeCol.lines[i] + '")' : '') + ': ' + err.message;
        }
        throw err;
      }
      if (result.row) {
        savedRows.push(result.row);
        addedRows_[book + '|' + sheetName] = parseInt(result.row, 10) || 0;
      }
      if (wantColor && result.row) {
        let colored = result.colored;
        if (typeof colored !== 'boolean') {
          setAddStatus('กำลังปรับสีแถว...', null);
          colored = await applyRowColor_(sheetName, result.row, bg, font, book);
        }
        if (!colored) colorFailed = true;
      }
    }

    // ผสานเซลล์ Ticket / Note Cs ลงมาเท่าจำนวนแถวที่เพิ่ม (เฉพาะแถวที่เรียงต่อกันจริง)
    let mergeNote = '';
    if (savedRows.length > 1 && mergeDownHeaders.length) {
      const nums = savedRows.map(x => parseInt(x, 10));
      const consecutive = nums.every((x, k) => k === 0 || x === nums[k - 1] + 1);
      if (!consecutive) {
        mergeNote = ' แต่ไม่ได้ผสานเซลล์ เพราะแถวที่บันทึกไม่เรียงต่อกัน';
      } else {
        try {
          setAddStatus('กำลังผสานเซลล์...', null);
          const mr = await jsonpRequest(apiUrl({
            action: 'mergeRows', book: book, sheet: sheetName, from: nums[0], to: nums[nums.length - 1],
            cols: JSON.stringify(mergeDownHeaders), confirm: ''
          }));
          if (!mr || !mr.ok) mergeNote = ' แต่ผสานเซลล์ไม่สำเร็จ' + (mr && mr.needConfirm ? ' (พบข้อมูลในเซลล์ที่จะผสาน)' : '');
          else mergeNote = ' และผสานเซลล์ ' + mergeDownHeaders.join(', ') + ' แล้ว';
        } catch (e) {
          mergeNote = ' แต่ผสานเซลล์ไม่สำเร็จ: ' + e.message;
        }
      }
    }

    let statusMessage = savedRows.length > 1
      ? `✓ บันทึกข้อมูลสำเร็จ ${savedRows.length} แถว (แถวที่ ${savedRows[0]}–${savedRows[savedRows.length - 1]})`
      : `✓ บันทึกข้อมูลสำเร็จเรียบร้อยแล้ว (แถวที่ ${savedRows[0]})`;
    if (wantColor) statusMessage += colorFailed ? ' แต่ปรับสีแถวไม่สำเร็จบางแถว' : ' ปรับสีแถวแล้ว';
    statusMessage += mergeNote;

    // บันทึกเสร็จแล้ว: ล้างฟอร์ม ปิดหน้าต่าง แล้วแจ้งผล
    addFields.querySelectorAll('input, select, textarea').forEach(el => { el.value = ''; });
    if (wantColor) resetColorPicker_(addColorToggle, addColorPickers, addColorBg, addColorFont);
    setAddStatus('', null);
    addPanel.hidden = true;
    addToggle.setAttribute('aria-pressed', 'false');
    showToast_(statusMessage + (book !== currentBook || sheetName !== selectedSheet ? ` (ไฟล์ ${book} › ${sheetName})` : ''), (colorFailed || /ไม่สำเร็จ|ไม่ได้ผสาน/.test(mergeNote)) ? 'error' : 'success');
    if (!currentBook) { workspace.hidden = true; mainEmpty.hidden = false; }

    if (book === currentBook && sheetName === selectedSheet) {
      await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
    }
  } catch (err) {
    // ไม่สำเร็จ: ฟอร์มยังเปิดอยู่พร้อมค่าที่กรอกไว้ กดบันทึกซ้ำได้เลย
    setAddStatus('บันทึกไม่สำเร็จ: ' + err.message + ' — ค่าที่กรอกไว้ยังอยู่ กดบันทึกเพื่อลองใหม่', 'error');
  } finally {
    addSubmitButton.disabled = false;
  }
});

function setAddStatus(message, type) {
  addStatus.textContent = message;
  addStatus.className = 'add-panel__status' + (type ? ` add-panel__status--${type}` : '');
}


/* ===== ผสานเซลล์แถวต่อเนื่อง (ปุ่มที่หน้าเพิ่มข้อมูล) ===== */
const addedRows_ = {}; // แถวล่าสุดที่เพิ่มผ่านหน้านี้ในรอบการใช้งาน (ใช้เติมช่อง "แถวเริ่มต้น" ของผสานเซลล์)

/** แถวล่าสุดของแท็บ: เอาค่ามากสุดระหว่างแถวสุดท้ายในฐานข้อมูล กับแถวที่เพิ่งเพิ่มผ่านหน้านี้ */
async function latestRowOfSheet_(book, sheet) {
  let last = addedRows_[book + '|' + sheet] || 0;
  try {
    if (typeof supaSelect_ === 'function') {
      const res = await supaSelect_('/sheet_rows?select=row_index&book=eq.' + encodeURIComponent(book) +
        '&sheet=eq.' + encodeURIComponent(sheet) + '&order=row_index.desc&limit=1');
      const rows = await res.json();
      if (rows && rows[0] && rows[0].row_index > last) last = rows[0].row_index;
    }
  } catch (e) { /* ใช้ค่าที่รู้อยู่ */ }
  return last;
}

(function setupMergeCells_() {
  const btn = document.getElementById('addMergeButton');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (!addTarget.book || !addTarget.sheet || !addFormHeaders_.length) {
      showInfoToast_('เลือกไฟล์และแท็บก่อน แล้วจึงผสานเซลล์ได้');
      return;
    }
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal-box merge-box" role="dialog" aria-modal="true">
      <h2 class="modal-box__title">ผสานเซลล์</h2>
      <p class="merge-box__sub"></p>
      <div class="merge-box__rows">
        <label>แถวเริ่มต้น<input type="number" min="2" id="mergeFrom" inputmode="numeric"></label>
        <label>ถึงแถว<input type="number" min="2" id="mergeTo" inputmode="numeric"></label>
      </div>
      <p class="merge-box__label">คอลัมน์ที่ต้องการผสาน <button type="button" class="merge-box__all" id="mergeAll">เลือกทั้งหมด</button></p>
      <div class="merge-box__cols" id="mergeCols"></div>
      <p class="merge-box__hint">ผสานแนวตั้งของแต่ละคอลัมน์แยกกัน เก็บเฉพาะค่าของแถวแรกไว้ ผสานแล้วยกเลิกได้เองในชีทเท่านั้น</p>
      <p class="merge-box__status" id="mergeStatus"></p>
      <div class="confirm-box__actions">
        <button type="button" class="toolbar__btn toolbar__btn--muted" id="mergeCancel">ยกเลิก</button>
        <button type="button" class="toolbar__btn toolbar__btn--accent" id="mergeGo">ผสานเซลล์</button>
      </div></div>`;
    overlay.querySelector('.merge-box__sub').textContent = addTarget.book + ' › ' + addTarget.sheet;
    const colsBox = overlay.querySelector('#mergeCols');
    addFormHeaders_.forEach((h, i) => {
      const l = document.createElement('label');
      l.className = 'merge-box__col';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.value = h.name;
      l.appendChild(cb);
      l.appendChild(document.createTextNode(' ' + h.name));
      colsBox.appendChild(l);
    });
    const close = () => overlay.remove();
    const status = overlay.querySelector('#mergeStatus');
    overlay.querySelector('#mergeCancel').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.querySelector('#mergeAll').addEventListener('click', () => {
      const boxes = colsBox.querySelectorAll('input[type=checkbox]');
      const all = Array.from(boxes).every(b => b.checked);
      boxes.forEach(b => { b.checked = !all; });
    });
    const go = overlay.querySelector('#mergeGo');
    go.addEventListener('click', async () => {
      const from = parseInt(overlay.querySelector('#mergeFrom').value, 10);
      const to = parseInt(overlay.querySelector('#mergeTo').value, 10);
      const cols = Array.from(colsBox.querySelectorAll('input:checked')).map(b => b.value);
      status.className = 'merge-box__status';
      if (!from || !to || to <= from) { status.textContent = 'กรอกแถวเริ่มต้นและแถวสิ้นสุดให้ถูกต้อง (แถวสิ้นสุดต้องมากกว่าแถวเริ่มต้น)'; status.classList.add('merge-box__status--error'); return; }
      if (!cols.length) { status.textContent = 'เลือกคอลัมน์ที่ต้องการผสานอย่างน้อย 1 คอลัมน์'; status.classList.add('merge-box__status--error'); return; }
      go.disabled = true;
      status.textContent = 'กำลังผสานเซลล์...';
      const call = (confirm) => jsonpRequest(apiUrl({ action: 'mergeRows', book: addTarget.book, sheet: addTarget.sheet, from: from, to: to, cols: JSON.stringify(cols), confirm: confirm ? '1' : '' }));
      try {
        let r = await call(false);
        if (r && r.needConfirm) {
          const ok = await showConfirm_(r.message + '\n\nต้องการผสานต่อหรือไม่?', 'ผสานต่อ', 'ยกเลิก');
          if (!ok) { status.textContent = ''; go.disabled = false; return; }
          r = await call(true);
        }
        if (!r || !r.ok) throw new Error((r && (r.error || r.message)) || 'ผสานเซลล์ไม่สำเร็จ');
        close();
        showInfoToast_(r.message);
      } catch (err) {
        status.textContent = 'ผสานเซลล์ไม่สำเร็จ: ' + err.message;
        status.classList.add('merge-box__status--error');
        go.disabled = false;
      }
    });
    document.body.appendChild(overlay);
    const fromInput = overlay.querySelector('#mergeFrom');
    fromInput.focus();
    // เติม "แถวเริ่มต้น" เป็นแถวล่าสุดที่เพิ่มข้อมูลไว้ในแท็บนี้ (แก้ได้)
    latestRowOfSheet_(addTarget.book, addTarget.sheet).then(n => {
      if (n && !fromInput.value) { fromInput.value = n; overlay.querySelector('#mergeTo').focus(); }
    });
  });
})();

/* ===== จัดการคอลัมน์ ===== */

manageToggle.addEventListener('click', () => {
  if (!selectedSheet) return;
  const isOpen = !managePanel.hidden;
  managePanel.hidden = isOpen;
  addPanel.hidden = true;
  trashPanel.hidden = true;
  addToggle.setAttribute('aria-pressed', 'false');
  addToggle.textContent = '+ เพิ่มข้อมูล';
  trashToggle.setAttribute('aria-pressed', 'false');
  trashToggle.textContent = '🗑 ถังขยะ';
  manageToggle.setAttribute('aria-pressed', String(!isOpen));
  manageToggle.textContent = 'จัดการข้อมูลชีทนี้';
  if (!isOpen) loadManageColumns();
});

async function loadManageColumns() {
  manageChips.innerHTML = '';
  setManageStatus('กำลังโหลด...', null);
  try {
    const result = await loadHeadersWithStatusOptions_(currentBook, selectedSheet);
    if (!result.ok) throw new Error(result.error || 'โหลดคอลัมน์ไม่สำเร็จ');
    renderManageChips(result.headers);
    setManageStatus('', null);
  } catch (err) {
    setManageStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

function renderManageChips(headers) {
  manageChips.innerHTML = '';
  if (headers.length === 0) { manageChips.innerHTML = '<p class="manage-panel__status">ไม่มีคอลัมน์ในแท็บนี้</p>'; return; }
  headers.forEach(header => {
    const name = header.name;
    const chip = document.createElement('span');
    chip.className = 'manage-chip';
    const label = document.createElement('span');
    label.textContent = name;
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'manage-chip__delete';
    delBtn.textContent = '×';
    delBtn.title = `ลบคอลัมน์ "${name}"`;
    delBtn.addEventListener('click', () => deleteColumn(name, chip, delBtn));
    chip.append(label, delBtn);
    manageChips.appendChild(chip);
  });
}

async function deleteColumn(header, chipEl, buttonEl) {
  const confirmed = confirm(`ยืนยันลบคอลัมน์ "${header}" ออกจากแท็บ "${selectedSheet}" ทั้งคอลัมน์?\n\nข้อมูลทุกแถวในคอลัมน์นี้จะหายไปด้วย (กู้คืนได้ที่ปุ่มถังขยะ)`);
  if (!confirmed) return;

  buttonEl.disabled = true;
  try {
    const result = await jsonpRequest(apiUrl({ action: 'deleteColumn', book: currentBook, sheet: selectedSheet, column: header }));
    if (!result.ok) throw new Error(result.error || 'ลบคอลัมน์ไม่สำเร็จ');

    chipEl.remove();
    setManageStatus(`ลบคอลัมน์ "${header}" สำเร็จ`, 'success');
    await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
  } catch (err) {
    setManageStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    buttonEl.disabled = false;
  }
}

function setManageStatus(message, type) {
  manageStatus.textContent = message;
  manageStatus.className = 'manage-panel__status' + (type ? ` manage-panel__status--${type}` : '');
}

/* ===== ถังขยะ (แถว/คอลัมน์ในแท็บ) ===== */

trashToggle.addEventListener('click', () => {
  const isOpen = !trashPanel.hidden;
  trashPanel.hidden = isOpen;
  addPanel.hidden = true;
  managePanel.hidden = true;
  addToggle.setAttribute('aria-pressed', 'false');
  addToggle.textContent = '+ เพิ่มข้อมูล';
  manageToggle.setAttribute('aria-pressed', 'false');
  manageToggle.textContent = 'จัดการข้อมูลชีทนี้';
  trashToggle.setAttribute('aria-pressed', String(!isOpen));
  trashToggle.textContent = '🗑 ถังขยะ';
  if (!isOpen) loadTrash();
});

/* ===== ประวัติการแก้ไข (แสดงถาวรบนสุดของแถบด้านข้าง ไม่มีปุ่มเปิด/ปิดแล้ว) ===== */

/**
 * ประวัติการแก้ไขวันนี้ของ "ทุกไฟล์ทุกแท็บ"
 *
 * อ่านจาก Log กลางอย่างเดียว ไม่ผูกกับแท็บที่เปิดอยู่ จึงโหลดได้ตั้งแต่เปิดหน้าเว็บ
 * ก่อนหน้านี้ต้องเลือกแท็บก่อนถึงจะเห็น และถ้าวันนั้นไปแก้งานอยู่แท็บอื่น ช่องนี้จะว่างเปล่า
 */
let historyReq_ = 0;
let historyEvents_ = [];

async function loadDailyReport(append) {
  const sel = document.getElementById('historyRange');
  const more = document.getElementById('historyMore');
  const range = sel ? sel.value : 'today';
  const offset = append ? historyEvents_.length : 0;
  const myReq = ++historyReq_;
  if (!append) {
    historyEvents_ = [];
    reportLogList.innerHTML = '';
    if (more) more.hidden = true;
  }
  setReportStatus('กำลังโหลด...', null);
  if (sel) sel.disabled = true;
  try {
    const result = await jsonpRequest(apiUrl({ action: 'historyRange', range, offset: String(offset) }), 60000);
    if (myReq !== historyReq_) return; // มีการเลือกช่วงใหม่แล้ว ทิ้งผลเก่า
    if (!result.ok) throw new Error(result.error || 'โหลดประวัติการแก้ไขไม่สำเร็จ');
    historyEvents_ = historyEvents_.concat(result.events || []);
    reportPanelDate.textContent = result.from === result.to
      ? formatDateDisplay(result.to)
      : formatDateDisplay(result.from) + ' – ' + formatDateDisplay(result.to);
    renderReportStats({
      addedToday: result.added, editedToday: result.edited, deletedToday: result.deleted,
      restoredToday: result.restored, booksTouched: result.booksTouched
    }, result.range);
    const title = document.getElementById('reportListTitle');
    if (title) title.textContent = `${result.label} · ${result.total.toLocaleString('th-TH')} เหตุการณ์` +
      (result.total > historyEvents_.length ? ` (แสดง ${historyEvents_.length.toLocaleString('th-TH')})` : '');
    renderReportLogList({ recentAll: historyEvents_ }, result.label);
    if (more) more.hidden = !result.hasMore;
    setReportStatus('', null);
  } catch (err) {
    if (myReq === historyReq_) setReportStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  } finally {
    if (myReq === historyReq_ && sel) sel.disabled = false;
  }
}

(function setupHistoryRange_() {
  const sel = document.getElementById('historyRange');
  const more = document.getElementById('historyMore');
  if (sel) sel.addEventListener('change', () => loadDailyReport(false));
  if (more) more.addEventListener('click', () => loadDailyReport(true));
})();

function renderReportStats(result, rangeKey) {
  const suffix = (!rangeKey || rangeKey === 'today') ? 'วันนี้' : 'ในช่วงนี้';
  const stats = [
    { label: 'เพิ่ม' + suffix, value: result.addedToday },
    { label: 'แก้ไข' + suffix, value: result.editedToday },
    { label: 'ลบ' + suffix, value: result.deletedToday },
    { label: 'กู้คืน' + suffix, value: result.restoredToday },
    { label: 'ไฟล์ที่มีการแก้ไข', value: result.booksTouched },
  ];
  reportStats.innerHTML = stats.map(s => `
    <div class="report-stat">
      <div class="report-stat__value">${s.value}</div>
      <div class="report-stat__label">${escapeHtml(s.label)}</div>
    </div>`).join('');
}

function renderReportStatusList(result) {
  if (!reportStatusList) return; // ย้ายไปแสดงในรายการ "ตรวจสอบสถานะ" ของแถบด้านข้างแทนแล้ว
  if (!result.hasStatusColumn) {
    reportStatusList.innerHTML = '<p class="report-panel__status">แท็บนี้ไม่มีคอลัมน์ "สถานะ"</p>';
    return;
  }
  if (result.statusBreakdown.length === 0) {
    reportStatusList.innerHTML = '<p class="report-panel__status">ยังไม่มีข้อมูลในแท็บนี้</p>';
    return;
  }
  reportStatusList.innerHTML = result.statusBreakdown.map(s => `
    <div class="report-status-row">
      <span class="report-status-row__name">${escapeHtml(s.status)}</span>
      <span class="report-status-row__count">${s.count}</span>
    </div>`).join('');
}

/**
 * เหตุการณ์วันนี้แสดง "ทุกไฟล์ทุกแท็บ" ไม่ใช่เฉพาะแท็บที่เปิดอยู่
 * เพราะถ้ากรองแค่แท็บเดียว วันที่ไปแก้งานอยู่แท็บอื่น ช่องนี้จะว่างเหมือนไม่มีใครทำอะไรเลย
 * (ตัวเลขสรุปด้านบนยังเป็นของแท็บที่เปิดอยู่เหมือนเดิม)
 */
// การเข้า/ออกจากระบบไม่ใช่การแก้ไขข้อมูล ไม่ต้องแสดงในประวัติการแก้ไข
// (ยังดูได้ครบในหน้าตรวจสอบการใช้งาน และตาราง login_history ใน Supabase)
const NON_EDIT_ACTIONS = ['เข้าสู่ระบบ', 'ออกจากระบบ'];

function renderReportLogList(result, label) {
  const events = (result.recentAll || result.recentToday || [])
    .filter(item => NON_EDIT_ACTIONS.indexOf((item.action || '').trim()) === -1);
  if (events.length === 0) {
    reportLogList.innerHTML = '<p class="report-panel__status">' + escapeHtml((label || 'วันนี้') + ' ยังไม่มีการเพิ่ม/แก้ไข/ลบข้อมูลในไฟล์ใดเลย') + '</p>';
    return;
  }
  reportLogList.innerHTML = events.map(item => {
    const where = [item.book, item.sheet].filter(Boolean).join(' › ');
    const rowMatch = (item.detail || '').match(/แถวที่\s*(\d+)/);
    const rowNo = rowMatch ? parseInt(rowMatch[1], 10) : 0;
    const clickable = !!(item.book && item.sheet && rowNo);
    return `
    <div class="report-log-row${clickable ? ' report-log-row--clickable' : ''}"${clickable ? ` data-case-book="${escapeHtml(item.book)}" data-case-sheet="${escapeHtml(item.sheet)}" data-case-row="${rowNo}" title="คลิกเพื่อดูรายละเอียดเคสนี้ (ไฟล์ ${escapeHtml(item.book)} › แท็บ ${escapeHtml(item.sheet)} › แถวที่ ${rowNo})"` : ''}>
      <b>${escapeHtml(item.time)}</b> · <span class="report-log-row__action${item.action === 'ออกจากระบบ' ? ' report-log-row__action--logout' : ''}">${escapeHtml(item.action)}</span> · ${escapeHtml(item.editor)}
      ${where ? `<div class="report-log-row__where">📄 ${escapeHtml(where)}${rowNo ? ` › แถวที่ ${rowNo}` : ''}</div>` : ''}
      ${item.detail ? `<div class="report-log-row__detail">${formatEventDetail_(item.detail)}</div>` : ''}
    </div>`;
  }).join('');
}

// คลิกรายการในประวัติ → เปิดรายละเอียดเคสของแถวนั้น (แบบเดียวกับคลิกแถวในตาราง) พร้อมเอฟเฟกต์คลื่น
if (reportLogList) {
  reportLogList.addEventListener('click', (evt) => {
    if (evt.target.closest('a')) return;
    const el = evt.target.closest('.report-log-row--clickable');
    if (!el) return;
    el.classList.remove('report-log-row--wave');
    void el.offsetWidth;
    el.classList.add('report-log-row--wave');
    openCaseModal({ book: el.dataset.caseBook, sheet: el.dataset.caseSheet, row: parseInt(el.dataset.caseRow, 10) });
  });
}

function setReportStatus(message, type) {
  reportStatus.textContent = message;
  reportStatus.className = 'report-panel__status' + (type ? ` report-panel__status--${type}` : '');
}

/* ===== Dashboard ภาพรวมทั้งระบบ (มุมล่างซ้าย ใต้รายชื่อไฟล์ทั้งหมด) ===== */

const GLOBAL_DASHBOARD_REFRESH_MS = 90 * 1000; // รีเฟรชทุก 90 วิ ให้พอดีกับ cache ฝั่งเซิร์ฟเวอร์
let globalDashboardTimer = null;
let globalDashboardLoading = false; // กันการยิงซ้อนกัน ถ้ารอบก่อนยังไม่เสร็จแล้วตัวตั้งเวลาทำงานอีก
let globalDashboardLoadedOnce = false;
let pendingFailed_ = false; // เคสรอตรวจสอบโหลดไม่ผ่านรอบล่าสุด (ลองใหม่เองเมื่อ Supabase พร้อม)

/**
 * Dashboard ภาพรวมต้องไล่นับทุกไฟล์ทุกแท็บ รอบแรกของวัน (ตอนแคชฝั่งเซิร์ฟเวอร์ยังว่าง) อาจใช้เวลา
 * เกิน 30 วินาทีได้ จึงให้เวลามากกว่าคำสั่งอื่น — ส่วนนี้โหลดอยู่เบื้องหลัง ไม่ได้ขัดขวางการใช้งานหน้าเว็บ
 * รอบต่อๆ ไปจะได้ค่าจากแคชรายแท็บ จึงเร็วมาก
 */
const GLOBAL_DASHBOARD_TIMEOUT_MS = 150000;

/** เรียกครั้งเดียวตอนล็อกอินสำเร็จ: โหลดข้อมูลทันที แล้วตั้งเวลารีเฟรชอัตโนมัติต่อเนื่อง */
function initGlobalDashboard() {
  loadGlobalDashboard();
  // โหลดถังขยะรอไว้เงียบๆ หลังหน้าเว็บพร้อมแล้ว กดเปิดเมื่อไหร่ก็เห็นรายการทันที
  setTimeout(() => {
    if (!currentSessionToken || Date.now() - trashPrefetchedAt_ < 30000) return;
    trashPrefetchedAt_ = Date.now();
    loadBookTrash();
  }, 6000);
  if (globalDashboardTimer) clearInterval(globalDashboardTimer);
  globalDashboardTimer = setInterval(loadGlobalDashboard, GLOBAL_DASHBOARD_REFRESH_MS);
}

async function loadGlobalDashboard() {
  if (globalDashboardLoading) return; // รอบก่อนยังโหลดไม่เสร็จ ข้ามรอบนี้ไป ไม่ยิงซ้อน
  globalDashboardLoading = true;
  setDashboardStatus(globalDashboardLoadedOnce ? 'กำลังอัปเดต...' : 'กำลังโหลด...', null);

  // ยอดสถานะทั้งระบบ (การ์ดตรวจสอบสถานะ) อ่านจาก Supabase ได้ทันที ไม่ต้องรอ Apps Script ไล่นับทุกชีท
  let statusFromSupabase = false;
  let pendingErr_ = '';
  const supaPart = (typeof supaReady === 'function' && supaReady() && typeof supaPendingCases === 'function')
    ? supaPendingCases().then(r => { renderPendingCases_(r); statusFromSupabase = true; })
        .catch(err => { pendingErr_ = err.message; console.warn('[Supabase] นับสถานะไม่สำเร็จ ใช้ Apps Script แทน:', err.message); })
    : Promise.resolve();

  try {
    // ยิงคู่ขนานกับ Supabase — ถ้า Supabase พร้อม ขอ Apps Script แค่ "เคสวันนี้" (lite) ไม่ต้องไล่นับทุกชีทซ้ำ
    const useLite = typeof supaReady === 'function' && supaReady();
    const params = { action: 'globalDashboard' };
    if (useLite) params.lite = '1';
    let result = await jsonpRequest(apiUrl(params), GLOBAL_DASHBOARD_TIMEOUT_MS);
    if (!result.ok) throw new Error(result.error || 'โหลดจำนวนเคสเข้าใหม่วันนี้ไม่สำเร็จ');
    dashboardDate.textContent = formatDateDisplay(result.date);
    dashboardCasesToday.textContent = result.casesToday;
    renderDashboardTodayStatus_(result);
    await supaPart;
    if (!statusFromSupabase) {
      // Supabase ใช้ไม่ได้ และรอบนี้ขอแบบ lite ไป ต้องขอยอดเต็มจาก Apps Script อีกรอบ
      const why = (typeof supaReady === 'function' && supaReady())
        ? 'อ่านจากฐานข้อมูลไม่สำเร็จ' + (pendingErr_ ? ': ' + escapeHtml(pendingErr_) : '')
        : 'ยังไม่ได้เชื่อมต่อฐานข้อมูล Supabase — ลองออกจากระบบแล้วเข้าสู่ระบบใหม่';
      dashboardStatusList.innerHTML = '<p class="sidebar-dashboard__empty">ยังโหลดเคสรอตรวจสอบไม่ได้ (' + why + ') <button type="button" class="toolbar__btn" id="pendingRetryBtn">ลองใหม่</button></p>';
      pendingFailed_ = true;
      const rb = document.getElementById('pendingRetryBtn');
      if (rb) rb.addEventListener('click', () => loadGlobalDashboard());
    }
    globalDashboardLoadedOnce = true;
    setDashboardStatus('', null);
  } catch (err) {
    // ตัวเลขรอบก่อนยังคาหน้าจออยู่ ไม่ล้างทิ้ง เพราะดีกว่าเห็นว่างเปล่า
    setDashboardStatus('อัปเดตไม่สำเร็จ: ' + err.message, 'error');
  } finally {
    globalDashboardLoading = false;
    startSyncBadge_();
  }
}

/**
 * จำนวนงานวันนี้ — เคสเข้ากี่เคส แยกตามสถานะ (แสดงทุกสถานะที่มีในระบบ รวมสถานะที่เป็น 0)
 * รอตรวจสอบ / แก้ไขแล้ว ขึ้นก่อนเสมอ คลิกสถานะ = กรองรายการเคสด้านล่าง คลิกซ้ำ = แสดงทั้งหมด
 */
const NO_STATUS_LABEL_TODAY = 'ตรวจสอบสถานะ';

function todayStatusRank_(name) {
  if (/รอตรวจสอบ/.test(name)) return 0;
  if (/แก้ไขแล้ว/.test(name)) return 1;
  if (name === NO_STATUS_LABEL_TODAY) return 3;
  return 2;
}

function renderDashboardTodayStatus_(result) {
  const box = document.getElementById('dashboardTodayStatus');
  if (!box) return;
  const cases = result.newCasesToday || [];
  if (!cases.length) {
    box.innerHTML = '<p class="sidebar-dashboard__empty">วันนี้ยังไม่มีเคสเข้า</p>';
    return;
  }
  const dateText = formatDateDisplay(result.date);
  // รายการเคสวันนี้ (ใหม่สุดก่อน) แต่ละเคสแสดงสถานะปัจจุบันของเคสนั้นไว้ด้านขวา
  box.innerHTML = `<div class="table-wrap case-table-wrap"><table class="data-table case-table">
    <thead><tr><th>วันที่ · เวลา</th><th>ไฟล์</th><th>แท็บ</th><th>แถวที่</th><th>สถานะ</th></tr></thead>
    <tbody>` + cases.map(c => {
    const st = (c.status || '').trim();
    const noStatus = !st || st === NO_STATUS_LABEL_TODAY;
    return `
    <tr class="case-row${c.row ? ' sidebar-dashboard__case--clickable' : ''}"
        ${c.row ? `data-case-book="${escapeHtml(c.book)}" data-case-sheet="${escapeHtml(c.sheet)}" data-case-row="${c.row}" title="คลิกเพื่อดูรายละเอียดเคสนี้"` : ''}>
      <td class="case-row__when">${escapeHtml(dateText)} · ${escapeHtml(c.time)} น.</td>
      <td>${escapeHtml(c.book)}</td>
      <td>${escapeHtml(c.sheet)}</td>
      <td class="case-row__num">${c.row || ''}</td>
      <td class="case-row__status-cell"><span class="today-work__status${noStatus ? ' today-work__status--none' : ''}">${noStatus ? 'ยังไม่ใส่สถานะ' : escapeHtml(st)}</span></td>
    </tr>`;
  }).join('') + `</tbody></table></div>` + (result.newCasesTruncated ? `<p class="sidebar-dashboard__empty">แสดงล่าสุด ${cases.length} เคส</p>` : '');
  bindCaseDetailClicks_(box);
  refineTodayStatuses_(box);
}

/**
 * อัปเดตป้ายสถานะของเคสวันนี้จาก Supabase (ข้อมูลล่าสุด รวมการแก้ในชีทตรงๆ)
 * Apps Script ตอบสถานะจากแคช 90 วินาที และแถวที่ถูกลบไปแล้วจะขึ้นเป็น "ยังไม่ใส่สถานะ" ซึ่งชวนเข้าใจผิด
 * แถวที่ไม่พบแล้ว = แสดง "ไม่พบแถว" แทน
 */
async function refineTodayStatuses_(box) {
  if (typeof supaReady !== 'function' || !supaReady() || typeof supaRowFull !== 'function') return;
  const items = Array.from(box.querySelectorAll('.case-row[data-case-row]')).slice(0, 60);
  await Promise.all(items.map(async el => {
    const badge = el.querySelector('.today-work__status');
    if (!badge) return;
    try {
      const full = await supaRowFull(el.dataset.caseBook, el.dataset.caseSheet, el.dataset.caseRow);
      const idx = full.headers.findIndex(h => /^(สถานะ|status)$/i.test((h || '').toString().trim()));
      if (idx === -1) return;
      const st = (full.cells[idx] || '').toString().trim();
      badge.textContent = st || 'ยังไม่ใส่สถานะ';
      badge.classList.toggle('today-work__status--none', !st);
    } catch (e) {
      if (/ไม่พบแถว/.test(e.message || '')) {
        badge.textContent = 'ไม่พบแถว (อาจถูกลบ)';
        badge.classList.add('today-work__status--none');
      }
    }
  }));
}

// รายการเคสแยกถูกรวมเข้าไปในการ์ดจำนวนงานวันนี้แล้ว
function renderDashboardNewCasesList() {}

function renderDashboardStatusList(result) {
  if (!result.statusBreakdown || result.statusBreakdown.length === 0) {
    dashboardStatusList.innerHTML = '<p class="sidebar-dashboard__empty">ยังไม่พบคอลัมน์ "สถานะ" ในไฟล์ใดเลย</p>';
    return;
  }
  dashboardStatusList.innerHTML = result.statusBreakdown.map(s => `
    <div class="sidebar-dashboard__row sidebar-dashboard__row--clickable"
         data-status="${escapeHtml(s.status)}"
         title="คลิกเพื่อดูว่าสถานะนี้อยู่ไฟล์ไหน แท็บไหนบ้าง (เปิดแท็บใหม่)">
      <span class="sidebar-dashboard__row-name">${escapeHtml(s.status)}</span>
      <span class="sidebar-dashboard__row-count">${s.count}</span>
    </div>`).join('') + `<p class="sidebar-dashboard__total">รวมทั้งหมด ${result.totalRows} เคส (${result.sheetsScanned} แท็บ)</p>`;

  // คลิกสถานะ = เปิดหน้ารายละเอียดในแท็บใหม่ของเบราว์เซอร์
  // (แท็บใหม่ใช้ตั๋วเข้าใช้งานตัวเดียวกัน เพราะ localStorage ใช้ร่วมกันทุกแท็บของเว็บเดียวกัน)
  dashboardStatusList.querySelectorAll('.sidebar-dashboard__row--clickable').forEach(el => {
    el.addEventListener('click', () => {
      window.open(`status.html?status=${encodeURIComponent(el.dataset.status)}`, '_blank');
    });
  });
}

/** การ์ด "เคสรอตรวจสอบ" — แยกตามไฟล์/แท็บ คลิกหัวข้อเพื่อกาง/หุบ คลิกเคสเพื่อดูรายละเอียด */
const pendingOpenGroups_ = new Set();
const PENDING_PAGE_SIZE_ = 20;   // แถวที่ 21 เป็นต้นไปขึ้นหน้า 2
let pendingPage_ = 1;
let pendingLast_ = null;
function pendingPagerHtml_(pages) {
  if (pages <= 1) return '';
  let h = '<div class="pagination pending-pager">';
  h += `<button type="button" data-pp="${pendingPage_ - 1}" ${pendingPage_ <= 1 ? 'disabled' : ''}>‹</button>`;
  for (let i = 1; i <= pages; i++) h += `<button type="button" data-pp="${i}"${i === pendingPage_ ? ' aria-current="true"' : ''}>${i}</button>`;
  h += `<button type="button" data-pp="${pendingPage_ + 1}" ${pendingPage_ >= pages ? 'disabled' : ''}>›</button></div>`;
  return h;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.pending-pager button[data-pp]');
  if (!b || b.disabled || !pendingLast_) return;
  pendingPage_ = parseInt(b.dataset.pp, 10) || 1;
  renderPendingCases_(pendingLast_);
});
function renderPendingCases_(result) {
  pendingLast_ = result;
  pendingFailed_ = false;
  const groups = (result && result.groups) || [];
  if (!groups.length) {
    dashboardStatusList.innerHTML = '<p class="sidebar-dashboard__empty">ไม่มีเคสรอตรวจสอบ 🎉</p>';
    updatePendingBadge_(0);
    return;
  }
  const total = groups.reduce((n, g) => n + g.count, 0);
  updatePendingBadge_(total);
  const allCases = [];
  groups.forEach(g => g.cases.forEach(c => allCases.push({ g, c })));
  const pages = Math.max(1, Math.ceil(allCases.length / PENDING_PAGE_SIZE_));
  if (pendingPage_ > pages) pendingPage_ = pages;
  if (pendingPage_ < 1) pendingPage_ = 1;
  const slice = allCases.slice((pendingPage_ - 1) * PENDING_PAGE_SIZE_, pendingPage_ * PENDING_PAGE_SIZE_);
  const rowsHtml = slice.map(({ g, c }) => `
    <tr class="case-row sidebar-dashboard__case--clickable"
        data-case-book="${escapeHtml(g.book)}" data-case-sheet="${escapeHtml(g.sheet)}" data-case-row="${c.row}" title="คลิกเพื่อดูรายละเอียดเคสนี้">
      <td>${escapeHtml(g.book)}</td>
      <td>${escapeHtml(g.sheet)}</td>
      <td class="case-row__num">${c.row}</td>
      <td>${escapeHtml(c.exeId || '(ไม่มี EXE ID)')}</td>
      <td>${c.date ? escapeHtml(c.date) : ''}</td>
      <td class="case-row__status-cell"><span class="today-work__status">รอตรวจสอบ</span></td>
      <td class="case-row__status-cell"><span class="pending-age${c.ageDays >= 7 ? ' pending-age--red' : c.ageDays >= 3 ? ' pending-age--orange' : ''}"
            title="${c.ageDays == null ? 'อ่านวันที่ไม่ได้' : 'ค้างมา ' + c.ageDays + ' วัน'}">${c.ageDays == null ? '-' : c.ageDays + ' วัน'}</span></td>
    </tr>`).join('');
  dashboardStatusList.innerHTML = `<div class="table-wrap case-table-wrap"><table class="data-table case-table">
    <thead><tr><th>ไฟล์</th><th>แท็บ</th><th>แถวที่</th><th>EXE ID</th><th>วันที่</th><th>สถานะ</th><th>ค้างมา</th></tr></thead>
    <tbody>${rowsHtml}</tbody></table></div>` + pendingPagerHtml_(pages)
    + `<p class="sidebar-dashboard__total">รวม ${total} เคส ใน ${groups.length} แท็บ${result.truncated ? ' (แสดงล่าสุด ' + total + ' เคส)' : ''}</p>`;

  bindCaseDetailClicks_(dashboardStatusList);
}

/* ===== ป้ายสถานะการซิงก์ (มุมขวาบน) ===== */
const SYNC_WARN_MS = 2 * 60 * 60 * 1000; // เกิน 2 ชั่วโมงไม่มีการซิงก์ = แดง
let syncBadgeTimer = null;
async function refreshSyncBadge_() {
  const el = document.getElementById('syncBadge');
  if (!el || typeof supaLastSyncAt !== 'function' || !currentSessionToken) return;
  if (typeof supaReady !== 'function' || !supaReady()) {
    el.textContent = '⚠️ ยังไม่เชื่อมต่อ Supabase · คลิกเพื่อเข้าสู่ระบบใหม่';
    el.style.cursor = 'pointer';
    el.onclick = () => logoutButton.click();
    el.classList.add('sync-badge--late');
    el.title = 'ยังอ่านเวลาซิงก์ไม่ได้ เพราะยังไม่ได้เชื่อมต่อฐานข้อมูล Supabase — ลองออกจากระบบแล้วเข้าสู่ระบบใหม่';
    el.hidden = false;
    return;
  }
  try {
    el.onclick = null; el.style.cursor = '';
    const at = await supaLastSyncAt();
    if (!at) { el.hidden = true; return; }
    const age = Date.now() - at.getTime();
    const hhmm = at.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    const sameDay = at.toDateString() === new Date().toDateString();
    const when = sameDay ? hhmm + ' น.' : at.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) + ' ' + hhmm + ' น.';
    const late = age > SYNC_WARN_MS;
    el.textContent = (late ? '⚠️ ' : '🔄 ') + 'ซิงก์ล่าสุด ' + when;
    el.classList.toggle('sync-badge--late', late);
    el.title = late
      ? 'ไม่มีการซิงก์มาเกิน 2 ชั่วโมง ข้อมูลบนเว็บอาจไม่ตรงกับชีท — ตรวจเมนู Executions ใน Apps Script'
      : 'เวลาที่ข้อมูลจากชีทถูกซิงก์เข้าระบบค้นหาครั้งล่าสุด';
    el.hidden = false;
  } catch (e) {
    el.textContent = '⚠️ อ่านเวลาซิงก์ไม่ได้';
    el.classList.add('sync-badge--late');
    el.title = 'อ่านเวลาซิงก์จากฐานข้อมูลไม่สำเร็จ: ' + (e && e.message ? e.message : e);
    el.hidden = false;
  }
}
function startSyncBadge_() {
  refreshSyncBadge_();
  if (!syncBadgeTimer) syncBadgeTimer = setInterval(refreshSyncBadge_, 60 * 1000);
}

function setDashboardStatus(message, type) {
  dashboardStatus.textContent = message;
  dashboardStatus.className = 'sidebar-dashboard__status' + (type ? ` sidebar-dashboard__status--${type}` : '');
}

/* ===== รายงานย้อนหลัง (เลือกช่วงวันที่เอง + ดาวน์โหลด Excel) ===== */

let lastDashboardReport = null; // เก็บผลลัพธ์ล่าสุดไว้ใช้ตอนกดดาวน์โหลด Excel (ไม่ต้องยิง API ซ้ำ)

function todayDateInputValue_() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

if (dashReportPresetToday) {
  dashReportPresetToday.addEventListener('click', () => {
    const t = todayDateInputValue_();
    dashReportFromDate.value = t;
    dashReportToDate.value = t;
    loadDashboardReport(t, t);
  });
}

if (dashReportPresetMonth) {
  dashReportPresetMonth.addEventListener('click', () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = d.getMonth();
    const first = `${y}-${String(m + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(y, m + 1, 0).getDate();
    const last = `${y}-${String(m + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    dashReportFromDate.value = first;
    dashReportToDate.value = last;
    loadDashboardReport(first, last);
  });
}

if (dashReportPresetYear) {
  dashReportPresetYear.addEventListener('click', () => {
    const d = new Date();
    const y = d.getFullYear();
    const first = `${y}-01-01`;
    const last = `${y}-12-31`;
    dashReportFromDate.value = first;
    dashReportToDate.value = last;
    loadDashboardReport(first, last);
  });
}

if (dashReportViewBtn) {
  dashReportViewBtn.addEventListener('click', () => {
    if (!dashReportFromDate.value || !dashReportToDate.value) {
      setDashReportStatus('กรุณาเลือกวันที่ให้ครบทั้งจากและถึง', 'error');
      return;
    }
    if (dashReportFromDate.value > dashReportToDate.value) {
      setDashReportStatus('วันที่เริ่มต้นต้องไม่มากกว่าวันที่สิ้นสุด', 'error');
      return;
    }
    loadDashboardReport(dashReportFromDate.value, dashReportToDate.value);
  });
}

async function loadDashboardReport(from, to) {
  setDashReportStatus('กำลังโหลด...', null);
  dashReportResult.hidden = true;
  try {
    const result = await jsonpRequest(apiUrl({ action: 'dashboardReport', from, to }));
    if (!result.ok) throw new Error(result.error || 'โหลดรายงานไม่สำเร็จ');
    lastDashboardReport = result;
    renderDashboardReport(result);
    setDashReportStatus('', null);
  } catch (err) {
    setDashReportStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

function renderDashboardReport(result) {
  dashReportSummary.textContent = `ช่วงวันที่ ${formatDateDisplay(result.from)} ถึง ${formatDateDisplay(result.to)} — พบทั้งหมด ${result.totalCases} เคส` +
    (result.truncated ? ' (ข้อมูลเยอะเกินขีดจำกัด แสดงไม่ครบทุกรายการ)' : '');

  if (!result.statusBreakdown || result.statusBreakdown.length === 0) {
    dashReportStatusList.innerHTML = '<p class="sidebar-dashboard__empty">ไม่พบเคสที่เพิ่มในช่วงวันที่นี้</p>';
  } else {
    dashReportStatusList.innerHTML = result.statusBreakdown.map(s => `
      <div class="sidebar-dashboard__row">
        <span class="sidebar-dashboard__row-name">${escapeHtml(s.status)}</span>
        <span class="sidebar-dashboard__row-count">${s.count}</span>
      </div>`).join('');
  }

  if (!result.cases || result.cases.length === 0) {
    dashReportCasesList.innerHTML = '';
  } else {
    dashReportCasesList.innerHTML = result.cases.map(c => `
      <div class="sidebar-dashboard__case${c.row ? ' sidebar-dashboard__case--clickable' : ''}"
           ${c.row ? `data-case-book="${escapeHtml(c.book)}" data-case-sheet="${escapeHtml(c.sheet)}" data-case-row="${c.row}" title="คลิกเพื่อดูรายละเอียดเคสนี้"` : ''}>
        <div class="sidebar-dashboard__case-top">
          <b>${escapeHtml(c.date)} ${escapeHtml(c.time)}</b>
          <span class="sidebar-dashboard__case-status">${escapeHtml(c.status)}</span>
        </div>
        <div class="sidebar-dashboard__case-meta">${escapeHtml(c.book)} · ${escapeHtml(c.sheet)}${c.row ? ` · แถวที่ ${c.row}` : ''}</div>
      </div>`).join('');
    bindCaseDetailClicks_(dashReportCasesList);
  }

  dashReportResult.hidden = false;
}

function setDashReportStatus(message, type) {
  dashReportStatus.textContent = message;
  dashReportStatus.className = 'sidebar-dashboard__status' + (type ? ` sidebar-dashboard__status--${type}` : '');
}

if (dashReportDownloadBtn) {
  dashReportDownloadBtn.addEventListener('click', () => {
    if (!lastDashboardReport) return;
    downloadDashboardReportAsExcel_(lastDashboardReport);
  });
}

/** สร้างไฟล์ .xlsx จากข้อมูลรายงานล่าสุด แล้วสั่งดาวน์โหลดทันที (ทำฝั่ง browser ด้วย SheetJS ไม่ต้องผ่าน backend) */
function downloadDashboardReportAsExcel_(result) {
  if (typeof XLSX === 'undefined') {
    setDashReportStatus('ไม่พบไลบรารีสร้างไฟล์ Excel (โหลดหน้าเว็บใหม่แล้วลองอีกครั้ง)', 'error');
    return;
  }

  const caseRows = (result.cases || []).map(c => ({
    'วันที่': c.date,
    'เวลา': c.time,
    'ไฟล์': c.book,
    'แท็บ': c.sheet,
    'แถวที่': c.row || '',
    'สถานะ': c.status,
  }));
  const summaryRows = (result.statusBreakdown || []).map(s => ({
    'สถานะ': s.status,
    'จำนวน': s.count,
  }));

  const wb = XLSX.utils.book_new();
  const wsCases = XLSX.utils.json_to_sheet(caseRows.length ? caseRows : [{ 'หมายเหตุ': 'ไม่พบเคสในช่วงวันที่นี้' }]);
  XLSX.utils.book_append_sheet(wb, wsCases, 'รายการเคส');
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows.length ? summaryRows : [{ 'หมายเหตุ': 'ไม่มีข้อมูล' }]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'สรุปตามสถานะ');

  const filename = `รายงาน_${formatDateDisplay(result.from).replace(/\//g, '-')}_ถึง_${formatDateDisplay(result.to).replace(/\//g, '-')}.xlsx`;
  XLSX.writeFile(wb, filename);
}

async function loadTrash() {
  trashList.innerHTML = '';
  setTrashStatus('กำลังโหลด...', null);
  try {
    const result = await jsonpRequest(apiUrl({ action: 'trash', book: currentBook }));
    if (!result.ok) throw new Error(result.error || 'โหลดถังขยะไม่สำเร็จ');
    renderTrashItems(result.items);
    setTrashStatus(result.items.length === 0 ? 'ยังไม่มีรายการที่ถูกลบในไฟล์นี้' : '', null);
  } catch (err) {
    setTrashStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  }
}

function renderTrashItems(items) {
  trashList.innerHTML = '';
  items.forEach(item => {
    const row = document.createElement('div');
    row.className = 'trash-item';
    const typeLabel = item.type === 'row' ? 'ลบแถว' : 'ลบคอลัมน์';
    row.innerHTML = `
      <div class="trash-item__info">
        <div class="trash-item__meta">${escapeHtml(typeLabel)} · ${escapeHtml(item.sheetName)} · ${escapeHtml(formatDateTime(item.deletedAt))}</div>
        <div class="trash-item__preview">${escapeHtml(item.preview)}</div>
      </div>`;
    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'trash-item__restore';
    restoreBtn.textContent = 'กู้คืน';
    restoreBtn.addEventListener('click', () => restoreTrashItem(item, row, restoreBtn));
    row.appendChild(restoreBtn);
    trashList.appendChild(row);
  });
}

async function restoreTrashItem(item, rowEl, buttonEl) {
  buttonEl.disabled = true;
  buttonEl.textContent = 'กำลังกู้คืน...';
  try {
    const result = await jsonpRequest(apiUrl({ action: 'restore', book: currentBook, id: item.id }));
    if (!result.ok) throw new Error(result.error || 'กู้คืนไม่สำเร็จ');

    rowEl.remove();
    setTrashStatus(result.message, 'success');
    if (selectedSheet === item.sheetName) await loadSingleTabView(selectedSheet, lastKeyword, currentPage);
  } catch (err) {
    setTrashStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    buttonEl.disabled = false;
    buttonEl.textContent = 'กู้คืน';
  }
}

function setTrashStatus(message, type) {
  trashStatus.textContent = message;
  trashStatus.className = 'trash-panel__status' + (type ? ` trash-panel__status--${type}` : '');
}

/* ===== สร้างแท็บใหม่แบบตาราง Excel ===== */

let gridRows = 4;
let gridCols = 4;

createSheetOpen.addEventListener('click', () => {
  if (!currentBook) return;
  newSheetName.value = '';
  createSheetStatus.textContent = '';
  gridRows = 4;
  gridCols = 4;
  buildGridEditor();
  createSheetModal.hidden = false;
});

gridCancel.addEventListener('click', () => { createSheetModal.hidden = true; });

gridAddRow.addEventListener('click', () => { gridRows++; buildGridEditor(preserveGridValues()); });
gridAddCol.addEventListener('click', () => { gridCols++; buildGridEditor(preserveGridValues()); });

function preserveGridValues() {
  const values = [];
  gridEditor.querySelectorAll('tr').forEach(tr => {
    const row = [];
    tr.querySelectorAll('input').forEach(inp => row.push(inp.value));
    values.push(row);
  });
  return values;
}

function buildGridEditor(existingValues) {
  gridEditor.innerHTML = '';
  for (let r = 0; r < gridRows; r++) {
    const tr = document.createElement('tr');
    for (let c = 0; c < gridCols; c++) {
      const td = document.createElement('td');
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.placeholder = r === 0 ? `หัวคอลัมน์ ${c + 1}` : '';
      if (existingValues && existingValues[r] && existingValues[r][c] !== undefined) {
        inp.value = existingValues[r][c];
      }
      td.appendChild(inp);
      tr.appendChild(td);
    }
    gridEditor.appendChild(tr);
  }
}

gridSave.addEventListener('click', async () => {
  const sheetName = newSheetName.value.trim();
  if (!sheetName) { setCreateSheetStatus('กรุณาระบุชื่อแท็บใหม่', 'error'); return; }

  const grid = [];
  gridEditor.querySelectorAll('tr').forEach(tr => {
    const row = [];
    tr.querySelectorAll('input').forEach(inp => row.push(inp.value));
    grid.push(row);
  });

  gridSave.disabled = true;
  setCreateSheetStatus('กำลังสร้างแท็บ...', null);
  try {
    const result = await jsonpRequest(apiUrl({ action: 'createSheet', book: currentBook, sheetName, grid: JSON.stringify(grid) }));
    if (!result.ok) throw new Error(result.error || 'สร้างแท็บไม่สำเร็จ');

    setCreateSheetStatus(result.message, 'success');
    createSheetModal.hidden = true;

    const sheetsResult = await jsonpRequest(apiUrl({ action: 'sheets', book: currentBook }));
    if (sheetsResult.ok) {
      renderTabs(sheetsResult.sheets);
      selectTab(sheetName);
    }
  } catch (err) {
    setCreateSheetStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
  } finally {
    gridSave.disabled = false;
  }
});

function setCreateSheetStatus(message, type) {
  createSheetStatus.textContent = message;
  createSheetStatus.className = 'modal-box__status' + (type ? ` modal-box__status--${type}` : '');
}

/* ===== รายละเอียดเคส (คลิกจาก Dashboard หรือรายงานย้อนหลัง) ===== */

const caseModal = document.getElementById('caseModal');
const caseModalMeta = document.getElementById('caseModalMeta');
const caseModalStatus = document.getElementById('caseModalStatus');
const caseModalBody = document.getElementById('caseModalBody');
const caseModalWarn = document.getElementById('caseModalWarn');
const caseModalFields = document.getElementById('caseModalFields');
const caseModalTimeline = document.getElementById('caseModalTimeline');
const caseModalClose = document.getElementById('caseModalClose');

let caseModalTarget = null; // เคสที่กำลังเปิดดูอยู่ ใช้ตอนกดปุ่ม "เปิดแท็บนี้"

/** ผูกการคลิกให้รายการเคสในกล่องที่ระบุ (เรียกใหม่ทุกครั้งที่ render รายการใหม่) */
function bindCaseDetailClicks_(container) {
  if (!container) return;
  container.querySelectorAll('.sidebar-dashboard__case--clickable').forEach(el => {
    el.addEventListener('click', () => {
      openCaseModal({
        book: el.dataset.caseBook,
        sheet: el.dataset.caseSheet,
        row: parseInt(el.dataset.caseRow, 10)
      });
    });
  });
}

/**
 * สร้างตารางแสดงข้อมูลทุกคอลัมน์ของเคส แบบ 2 คอลัมน์ (ชื่อคอลัมน์ / ค่า)
 *
 * ต้องเป็น <table> จริง ไม่ใช่ grid เพราะค่าบางช่องยาวมาก (เช่น ข้อหาแบน)
 * ถ้าใช้ grid แล้วห่อแต่ละคู่ด้วย div ซ้อนอีกชั้น คู่ชื่อ-ค่าจะหลุดออกจากคอลัมน์
 * กลายเป็นข้อความไหลปนกันจนอ่านไม่ออก (เป็นอาการที่เกิดขึ้นในหน้าติดตามสถานะ)
 */
/** ทำให้ลิงก์ที่แทรกอยู่ในข้อความยาว (เช่น ลิงก์ YouTube ในช่องรายละเอียด) กดเปิดได้ */
function linkifyText_(text) {
  const out = [];
  let last = 0;
  const re = /https?:\/\/[^\s<>"']+/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    let url = m[0];
    const trail = (url.match(/[.,;:!?)\]]+$/) || [''])[0]; // ไม่เอาเครื่องหมายท้ายประโยคเข้าไปในลิงก์
    if (trail) url = url.slice(0, -trail.length);
    out.push(escapeHtml(text.slice(last, m.index)));
    out.push(`<a class="inline-link" href="${escapeAttr_(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`);
    last = m.index + url.length;
    re.lastIndex = last;
  }
  out.push(escapeHtml(text.slice(last)));
  return out.join('');
}

function buildCaseFieldsTable_(fields) {
  return '<table class="case-fields"><tbody>' + (fields || []).map(f => {
    const value = (f.value || '').toString().trim();
    const isUrlOnly = /^https?:\/\/\S+$/i.test(value);
    let cell;
    if (!value) cell = '<span class="case-fields__empty">(ว่าง)</span>';
    else if (isUrlOnly) cell = `<a class="ticket-link" href="${escapeAttr_(value)}" target="_blank" rel="noopener noreferrer">${isTicketColumn(f.name) ? 'เปิด Ticket ↗' : escapeHtml(value)}</a>`;
    else cell = linkifyText_(value);
    // ปุ่ม Copy: EXE ID/ตัวละคร/Family/UID/AID และช่อง Ticket (คัดลอกลิงก์) หรือช่องที่เป็นลิงก์ล้วน
    // ช่องข้อความยาวที่แค่มีลิงก์แทรกอยู่ (เช่น รายละเอียด) ไม่มีปุ่ม
    const wantCopy = value && (isCopyableHeader_(f.name) || isUrlOnly);
    const copy = wantCopy
      ? ` <button type="button" class="copy-btn" data-copy="${escapeAttr_(value)}" title="${isUrlOnly ? 'คัดลอกลิงก์' : 'คัดลอก'}" aria-label="${isUrlOnly ? 'คัดลอกลิงก์' : 'คัดลอก'}">⧉</button>`
      : '';
    return `<tr><th scope="row">${escapeHtml(f.name)}</th><td>${cell}${copy}</td></tr>`;
  }).join('') + '</tbody></table>';
}

async function openCaseModal(target) {
  caseModalTarget = target;
  caseModalMeta.textContent = `${target.book} · ${target.sheet} · แถวที่ ${target.row}`;
  caseModalBody.hidden = true;
  caseModalWarn.hidden = true;
  caseModalFields.innerHTML = '';
  caseModalTimeline.innerHTML = '';
  setCaseModalStatus('กำลังโหลดรายละเอียด...', null);
  caseModal.hidden = false;

  // 1) ข้อมูลเคสจาก Supabase แสดงทันที (เสี้ยววินาที) — ทุกกรณี รวมถึงไฟล์ที่เพิ่งแก้
  // ข้อมูลจากชีท (ของจริงล่าสุด) จะมาวาดทับในขั้นที่ 2 อยู่แล้ว ถ้าค่าเพิ่งเปลี่ยนก็เห็นค่าใหม่ในไม่กี่วินาที
  // (เดิมข้ามขั้นนี้ถ้าไฟล์เพิ่งถูกแก้ ทำให้ต้องรอ Apps Script อ่านทั้ง Log ก่อนเห็นอะไรเลย)
  let shownFast = false;
  // ตั๋ว Supabase ยังไม่พร้อม (เช่นเพิ่งเปิดหน้า / ตั๋วกำลังต่ออายุ) รอได้ไม่เกิน 1.5 วินาที ไม่ถอยไปรอ Apps Script ทันที
  if (typeof supaReady === 'function' && !supaReady() && typeof supaRestoreSession === 'function') {
    await Promise.race([supaRestoreSession().catch(() => null), new Promise(r => setTimeout(r, 1500))]);
    if (caseModalTarget !== target) return;
  }
  if (typeof supaCaseFields === 'function' && typeof supaReady === 'function' && supaReady()) {
    try {
      const fields = await supaCaseFields(target.book, target.sheet, target.row);
      if (caseModalTarget !== target) return; // ผู้ใช้ปิดหรือเปิดเคสอื่นไปแล้ว
      renderCaseModal({ rowExists: true, fields, timeline: null });
      setCaseModalStatus('', null);
      shownFast = true;
    } catch (e) {
      if (caseModalTarget !== target) return;
      console.warn('[รายละเอียดเคส] อ่านจาก Supabase ไม่ได้:', e.message);
      // ไม่พบแถวนี้ (ถูกลบ/เลขแถวเลื่อนไปแล้ว) — บอกทันที ไม่ปล่อยค้าง "กำลังโหลด" ระหว่างรอชีทยืนยัน
      if (/ไม่พบแถว/.test(e.message || '')) {
        renderCaseModal({ rowExists: false, fields: [], timeline: null });
        setCaseModalStatus('', null);
        shownFast = true;
      }
    }
  }

  // 2) ประวัติการทำงานอยู่ใน Log จึงยังต้องถาม Apps Script — โหลดตามหลังโดยไม่บังข้อมูลที่เห็นอยู่
  //    ข้อมูลเคสจากชีทเป็นของจริงล่าสุดเสมอ ได้มาแล้วจึงวาดทับอีกรอบ
  try {
    const result = await jsonpRequest(apiUrl({
      action: 'caseDetail', book: target.book, sheet: target.sheet, row: target.row
    }));
    if (caseModalTarget !== target) return;
    if (!result.ok) throw new Error(result.error || 'โหลดรายละเอียดไม่สำเร็จ');
    renderCaseModal(result);
    setCaseModalStatus('', null);
  } catch (err) {
    if (caseModalTarget !== target) return;
    if (shownFast) {
      caseModalTimeline.innerHTML = '<p class="case-modal__empty">โหลดประวัติไม่สำเร็จ: ' + escapeHtml(err.message) + '</p>';
    } else {
      setCaseModalStatus('เกิดข้อผิดพลาด: ' + err.message, 'error');
    }
  }
}

function renderCaseModal(result) {
  // ข้อมูลปัจจุบันของเคส
  if (!result.rowExists) {
    caseModalFields.innerHTML = '<p class="case-modal__empty">แถวนี้ไม่มีอยู่ในชีทแล้ว (อาจถูกลบไปแล้ว) แต่ยังดูประวัติย้อนหลังได้ด้านล่าง</p>';
  } else if (result.fields.length === 0) {
    caseModalFields.innerHTML = '<p class="case-modal__empty">แท็บนี้ไม่มีคอลัมน์ที่ตั้งชื่อไว้</p>';
  } else {
    caseModalFields.innerHTML = buildCaseFieldsTable_(result.fields);
    wireCopyButtons_(caseModalFields);
  }

  // ประวัติการทำงาน (ใหม่สุดขึ้นก่อน) — null = ยังโหลดไม่เสร็จ (ข้อมูลเคสขึ้นก่อนจาก Supabase)
  if (result.timeline === null) {
    caseModalTimeline.innerHTML = '<p class="case-modal__empty">กำลังโหลดประวัติ...</p>';
    caseModalBody.hidden = false;
    return;
  }
  const timeline = (result.timeline || []).slice().reverse();
  // (ฟังก์ชันแยกบรรทัดอยู่ที่ formatEventDetail_ ด้านล่าง)
  if (timeline.length === 0) {
    caseModalTimeline.innerHTML = '<p class="case-modal__empty">ยังไม่มีประวัติของเคสนี้ใน Log (อาจเป็นเคสที่กรอกในชีทโดยตรง ไม่ได้ผ่านหน้าเว็บ)</p>';
  } else {
    caseModalTimeline.innerHTML = timeline.map(ev => `
      <div class="case-modal__event">
        <div class="case-modal__event-top">
          <span class="case-modal__event-action">${escapeHtml(ev.action)}</span>
          <span class="case-modal__event-time">${escapeHtml(ev.time)}</span>
          <span class="case-modal__event-editor">โดย ${escapeHtml(ev.editor)}</span>
        </div>
        <div class="case-modal__event-detail">${formatEventDetail_(ev.detail)}</div>
      </div>`).join('');
  }

  // เตือนตามความเป็นจริง: ถ้าแท็บนี้เคยมีการลบแถว ประวัติที่จับคู่ด้วยเลขแถวอาจคลาดเคลื่อนได้
  if (result.hasDeletionInSheet && timeline.length > 0) {
    caseModalWarn.textContent = 'หมายเหตุ: แท็บนี้เคยมีการลบแถว ซึ่งทำให้เลขแถวของเคสที่อยู่ข้างล่างเลื่อนขึ้น ประวัติด้านล่างจับคู่จากเลขแถว จึงอาจมีรายการของเคสอื่นที่เคยอยู่เลขแถวเดียวกันปนมาได้';
    caseModalWarn.hidden = false;
  }

  caseModalBody.hidden = false;
}

/**
 * จัดรูปแบบข้อความรายละเอียดใน Log ให้อ่านง่าย
 * ฝั่งเซิร์ฟเวอร์เก็บการเปลี่ยนแปลงแต่ละคอลัมน์คั่นด้วย " | " เพราะในชีทเก็บได้แค่บรรทัดเดียวต่อ 1 เซลล์
 * พอมาแสดงบนหน้าเว็บจึงแยกกลับเป็นบรรทัดละคอลัมน์ ไม่ต้องอ่านยาวติดกันเป็นพืด
 */
function formatEventDetail_(detail) {
  const text = (detail || '').toString();
  const parts = text.split(' | ');
  if (parts.length <= 1) return escapeHtml(text);
  const head = parts.shift();
  return `<div>${escapeHtml(head)}</div>`
    + `<ul class="case-modal__changes">${parts.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`;
}

function setCaseModalStatus(message, type) {
  caseModalStatus.textContent = message;
  caseModalStatus.className = 'case-modal__status' + (type ? ` case-modal__status--${type}` : '');
}

function closeCaseModal() {
  caseModal.hidden = true;
  caseModalTarget = null;
}

caseModalClose.addEventListener('click', closeCaseModal);

// คลิกพื้นหลังนอกกล่องเพื่อปิด (คลิกในกล่องไม่ปิด)
caseModal.addEventListener('click', (evt) => {
  if (evt.target === caseModal) closeCaseModal();
});

// กด Escape ปิดหน้าต่างรายละเอียดเคส
document.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape' && !caseModal.hidden) closeCaseModal();
});

/* ===== ปุ่มปิดในแต่ละพาเนล =====
 * ปุ่มบนแถบด้านบนและแถบเครื่องมือจะคงข้อความเดิมเสมอ (ไม่สลับเป็น "× ปิด...")
 * การปิดทำผ่านปุ่มปิดที่อยู่ในพาเนลนั้นๆ แทน จะได้รู้ทันทีว่าปุ่มไหนทำอะไร
 */
[
  ['addPanelClose', addPanel],
  ['managePanelClose', managePanel],
  ['trashPanelClose', trashPanel],
  ['bookTrashClose', bookTrashPanel]
].forEach(([id, panel]) => {
  const btn = document.getElementById(id);
  if (!btn || !panel) return;
  btn.addEventListener('click', () => {
    // ฟอร์มเพิ่มข้อมูล: ถามก่อนถ้ากรอกค้างไว้ แล้วล้างฟอร์มเมื่อยืนยันยกเลิก
    if (panel === addPanel) {
      const closeAdd = () => {
        addFields.querySelectorAll('input, select, textarea').forEach(el => { el.value = ''; });
        addToggle.setAttribute('aria-pressed', 'false');
        panel.hidden = true;
        if (!currentBook) { workspace.hidden = true; mainEmpty.hidden = false; }
      };
      if (!addFormHasUnsavedInput_()) { closeAdd(); return; }
      showConfirm_('คุณกรอกข้อมูลค้างไว้แต่ยังไม่ได้บันทึก\n\nต้องการยกเลิกใช่หรือไม่? ข้อมูลที่กรอกไว้จะหายทั้งหมด')
        .then(ok => { if (ok) closeAdd(); });
      return;
    }
    panel.hidden = true;
  });
});

/**
 * กด F5 / ปิดแท็บ / ไปหน้าอื่น ขณะกรอกฟอร์มเพิ่มข้อมูลหรือแก้ไขข้อมูลค้างไว้ → ให้เบราว์เซอร์ถามก่อนออก
 * หมายเหตุ: เบราว์เซอร์ทุกตัวบังคับใช้ข้อความมาตรฐานของตัวเอง (เช่น "ออกจากเว็บไซต์ใช่ไหม") เว็บกำหนดข้อความเองไม่ได้
 */
function editFormHasUnsavedChange_() {
  if (!editModal || editModal.hidden) return false;
  return Array.from(editFields.querySelectorAll('input, select, textarea'))
    .some(el => el.value !== (el.dataset.originalValue || ''));
}
window.addEventListener('beforeunload', (e) => {
  if (addFormHasUnsavedInput_() || editFormHasUnsavedChange_()) {
    e.preventDefault();
    e.returnValue = 'คุณกำลังเพิ่มหรือแก้ไขข้อมูลอยู่ ต้องการออกจากหน้านี้หรือไม่?';
    return e.returnValue;
  }
});

/* ===== ตัวเลือกเวลา (ชั่วโมง/นาที + ปุ่ม ตกลง / ยกเลิก / ล้าง) ใช้แทนตัวเลือกของเบราว์เซอร์ที่เพิ่มปุ่มไม่ได้ ===== */
let openTimePicker_ = null;
function closeTimePicker_() {
  if (openTimePicker_) { openTimePicker_.remove(); openTimePicker_ = null; }
}
function attachTimePicker_(inputEl) {
  // พิมพ์เองได้ด้วย เช่น 930 / 9.30 / 09:30 → 09:30
  inputEl.addEventListener('blur', () => {
    if (inputEl.dataset.kind !== 'time') return;
    const v = inputEl.value.trim();
    if (!v) return;
    const digits = v.replace(/[^0-9]/g, '');
    let t = toTimeInputValue_(v.replace('.', ':'));
    if (!t && /^\d{3,4}$/.test(digits)) t = toTimeInputValue_(digits.slice(0, -2) + ':' + digits.slice(-2));
    if (t) inputEl.value = t;
  });
  inputEl.addEventListener('click', () => { if (inputEl.dataset.kind === 'time') showTimePicker_(inputEl); });
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && inputEl.dataset.kind === 'time') { e.preventDefault(); showTimePicker_(inputEl); }
    if (e.key === 'Escape' && openTimePicker_) { e.stopPropagation(); closeTimePicker_(); }
  });
}
function showTimePicker_(inputEl) {
  if (openTimePicker_ && openTimePicker_._input === inputEl) return;
  closeTimePicker_();
  const cur = toTimeInputValue_(inputEl.value) || (() => {
    const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  })();
  let [h, m] = cur.split(':');
  const box = document.createElement('div');
  box.className = 'time-picker';
  box._input = inputEl;
  const col = (n, sel, kind) => '<div class="time-picker__col" data-kind="' + kind + '">' +
    Array.from({ length: n }, (_, i) => {
      const v = String(i).padStart(2, '0');
      return '<button type="button" class="time-picker__opt' + (v === sel ? ' is-sel' : '') + '" data-v="' + v + '">' + v + '</button>';
    }).join('') + '</div>';
  box.innerHTML = '<div class="time-picker__head"><span>ชั่วโมง</span><span>นาที</span></div>' +
    '<div class="time-picker__cols">' + col(24, h, 'h') + col(60, m, 'm') + '</div>' +
    '<div class="time-picker__actions">' +
    '<button type="button" class="time-picker__btn time-picker__btn--clear" data-act="clear">ล้าง</button>' +
    '<button type="button" class="time-picker__btn" data-act="cancel">ยกเลิก</button>' +
    '<button type="button" class="time-picker__btn time-picker__btn--ok" data-act="ok">ตกลง</button></div>';
  box.addEventListener('mousedown', e => e.preventDefault()); // ไม่ให้ช่องพิมพ์เสียโฟกัส
  box.addEventListener('click', (e) => {
    e.stopPropagation();
    const opt = e.target.closest('.time-picker__opt');
    if (opt) {
      const kind = opt.parentElement.dataset.kind;
      opt.parentElement.querySelectorAll('.is-sel').forEach(x => x.classList.remove('is-sel'));
      opt.classList.add('is-sel');
      if (kind === 'h') h = opt.dataset.v; else m = opt.dataset.v;
      return;
    }
    const act = e.target.dataset.act;
    if (act === 'ok') { inputEl.value = h + ':' + m; inputEl.dispatchEvent(new Event('input', { bubbles: true })); closeTimePicker_(); }
    else if (act === 'cancel') closeTimePicker_();
    else if (act === 'clear') { inputEl.value = ''; inputEl.dispatchEvent(new Event('input', { bubbles: true })); closeTimePicker_(); }
  });
  document.body.appendChild(box);
  const r = inputEl.getBoundingClientRect();
  const below = window.innerHeight - r.bottom;
  box.style.left = Math.max(8, r.left + window.scrollX) + 'px';
  box.style.top = (below < box.offsetHeight + 12 && r.top > box.offsetHeight + 12
    ? r.top + window.scrollY - box.offsetHeight - 4
    : r.bottom + window.scrollY + 4) + 'px';
  box.querySelectorAll('.is-sel').forEach(x => { const c = x.parentElement; c.scrollTop = (x.offsetTop - c.offsetTop) - c.clientHeight / 2 + x.offsetHeight / 2; });
  openTimePicker_ = box;
}
document.addEventListener('click', (e) => {
  if (openTimePicker_ && e.target !== openTimePicker_._input && !openTimePicker_.contains(e.target)) closeTimePicker_();
});
window.addEventListener('resize', closeTimePicker_);
document.addEventListener('scroll', (e) => {
  if (openTimePicker_ && !openTimePicker_.contains(e.target)) closeTimePicker_();
}, true);

/* ===== ช่องวัน+เวลา (เช่น Purchase Date ที่เก็บ "11/03/2026 09.44 น.") ===== */
/** คอลัมน์วันที่ที่ต้องมีเวลาด้วย (ดูจากชื่อหัวคอลัมน์) — คอลัมน์ "วันที่" ธรรมดายังเลือกแค่วัน */
function isDateTimeHeader_(name) {
  return /purchase\s*date|date\s*[\/&-]?\s*time|datetime|วัน\s*เวลา|วันและเวลา|วันที่และเวลา/i.test((name || '').toString());
}
/** "11/03/2026 09.44 น." / "11/03/2026 9:44" / "2026-03-11 09:44" / "11/03/2026" → {y,m,d,h,mi} */
function parseDateTime_(raw) {
  const s = (raw || '').toString().trim();
  let y, mo, d, mt;
  if ((mt = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) { d = +mt[1]; mo = +mt[2]; y = +mt[3]; }
  else if ((mt = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = +mt[1]; mo = +mt[2]; d = +mt[3]; }
  else return null;
  if (y > 2400) y -= 543;
  const t = s.slice(mt[0].length).match(/(\d{1,2})[:.](\d{2})/);
  return { y, m: mo, d, h: t ? +t[1] : null, mi: t ? +t[2] : null };
}
/** รูปแบบเดียวกับที่ชีทใช้อยู่: 11/03/2026 09.44 น. (ไม่มีเวลา = 11/03/2026) */
function formatDateTime_(p) {
  const pad = n => String(n).padStart(2, '0');
  const date = pad(p.d) + '/' + pad(p.m) + '/' + p.y;
  return p.h == null ? date : date + ' ' + pad(p.h) + '.' + pad(p.mi) + ' น.';
}
function buildDateTimeInput_(header, prefix) {
  const el = document.createElement('input');
  el.type = 'text';
  el.className = 'datetime-field';
  el.dataset.kind = 'datetime';
  el.placeholder = 'วว/ดด/ปปปป ชช.นน น.';
  el.autocomplete = 'off';
  el.id = `${prefix}${header.name}`;
  el.dataset.header = header.name;
  el.addEventListener('click', () => showDateTimePicker_(el));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); showDateTimePicker_(el); }
    if (e.key === 'Escape' && openTimePicker_) { e.stopPropagation(); closeTimePicker_(); }
  });
  el.addEventListener('blur', () => { const p = parseDateTime_(el.value); if (p) el.value = formatDateTime_(p); });
  return el;
}
function showDateTimePicker_(inputEl) {
  if (openTimePicker_ && openTimePicker_._input === inputEl) return;
  closeTimePicker_();
  const now = new Date();
  const p = parseDateTime_(inputEl.value) || { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate(), h: null, mi: null };
  const pad = n => String(n).padStart(2, '0');
  let h = pad(p.h == null ? now.getHours() : p.h), m = pad(p.mi == null ? now.getMinutes() : p.mi);
  const box = document.createElement('div');
  box.className = 'time-picker time-picker--dt';
  box._input = inputEl;
  const col = (n, sel, kind) => '<div class="time-picker__col" data-kind="' + kind + '">' +
    Array.from({ length: n }, (_, i) => { const v = pad(i);
      return '<button type="button" class="time-picker__opt' + (v === sel ? ' is-sel' : '') + '" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div>';
  box.innerHTML = '<label class="time-picker__label">วันที่<input type="date" class="time-picker__date" value="' + p.y + '-' + pad(p.m) + '-' + pad(p.d) + '"></label>' +
    '<div class="time-picker__head"><span>ชั่วโมง</span><span>นาที</span></div>' +
    '<div class="time-picker__cols">' + col(24, h, 'h') + col(60, m, 'm') + '</div>' +
    '<div class="time-picker__actions">' +
    '<button type="button" class="time-picker__btn time-picker__btn--clear" data-act="clear">ล้าง</button>' +
    '<button type="button" class="time-picker__btn" data-act="cancel">ยกเลิก</button>' +
    '<button type="button" class="time-picker__btn time-picker__btn--ok" data-act="ok">ตกลง</button></div>';
  box.addEventListener('mousedown', e => { if (!e.target.closest('.time-picker__date')) e.preventDefault(); });
  box.addEventListener('click', (e) => {
    e.stopPropagation();
    const opt = e.target.closest('.time-picker__opt');
    if (opt) {
      opt.parentElement.querySelectorAll('.is-sel').forEach(x => x.classList.remove('is-sel'));
      opt.classList.add('is-sel');
      if (opt.parentElement.dataset.kind === 'h') h = opt.dataset.v; else m = opt.dataset.v;
      return;
    }
    const act = e.target.dataset.act;
    const fire = () => inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    if (act === 'ok') {
      const dv = box.querySelector('.time-picker__date').value; // yyyy-mm-dd
      if (!dv) { box.querySelector('.time-picker__date').focus(); return; }
      const [yy, mm, dd] = dv.split('-').map(Number);
      inputEl.value = formatDateTime_({ y: yy, m: mm, d: dd, h: +h, mi: +m });
      fire(); closeTimePicker_();
    } else if (act === 'cancel') closeTimePicker_();
    else if (act === 'clear') { inputEl.value = ''; fire(); closeTimePicker_(); }
  });
  document.body.appendChild(box);
  const r = inputEl.getBoundingClientRect();
  const below = window.innerHeight - r.bottom;
  box.style.left = Math.max(8, r.left + window.scrollX) + 'px';
  box.style.top = (below < box.offsetHeight + 12 && r.top > box.offsetHeight + 12
    ? r.top + window.scrollY - box.offsetHeight - 4 : r.bottom + window.scrollY + 4) + 'px';
  box.querySelectorAll('.is-sel').forEach(x => { const c = x.parentElement; c.scrollTop = (x.offsetTop - c.offsetTop) - c.clientHeight / 2 + x.offsetHeight / 2; });
  openTimePicker_ = box;
}

/* ===== ตรึงหัวเว็บ + แถบโฟลเดอร์ + แท็บ/ช่องค้นหา ไว้ด้านบนตอนเลื่อนดูตาราง ===== */
(function setupStickyHeights_() {
  const root = document.documentElement;
  const topbar = document.querySelector('.topbar');
  const fbar = document.getElementById('folderBar');
  const ws = document.getElementById('workspaceSticky');
  const update = () => {
    root.style.setProperty('--topbar-h', (topbar ? topbar.offsetHeight : 0) + 'px');
    root.style.setProperty('--folderbar-h', '0px'); // โฟลเดอร์ย้ายไปแถบซ้ายแล้ว ไม่กินความสูงด้านบน
    root.style.setProperty('--wsticky-h', (ws ? ws.offsetHeight : 0) + 'px');
  };
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(update);
    [topbar, fbar, ws, document.querySelector('.main'), document.querySelector('.sidebar')].forEach(el => el && ro.observe(el));
  }
  window.addEventListener('resize', update);
  update();
})();

/* ===== ปุ่มแก้ไข / ลบ ในหน้ารายละเอียดเคส (เปิดจากการ์ดเคสเข้าใหม่วันนี้ / เคสรอตรวจสอบ / ตาราง) ===== */
(function setupCaseModalActions_() {
  const editBtn = document.getElementById('caseModalEdit');
  const delBtn = document.getElementById('caseModalDelete');
  if (!editBtn || !delBtn) return;
  const targetRow = () => caseModalTarget && caseModalTarget.row
    ? { book: caseModalTarget.book, sheet: caseModalTarget.sheet, row: caseModalTarget.row, cells: [], __fromModal: true }
    : null;
  const sheetBtn = document.getElementById('caseModalSheet');
  if (sheetBtn) sheetBtn.addEventListener('click', () => {
    if (caseModalTarget && caseModalTarget.row) openInSheet_(caseModalTarget.book, caseModalTarget.sheet, caseModalTarget.row, sheetBtn);
  });
  editBtn.addEventListener('click', () => {
    const row = targetRow();
    if (!row) return;
    closeCaseModal();
    openEditModal(row);
  });
  delBtn.addEventListener('click', () => {
    const row = targetRow();
    if (!row) return;
    deleteRow(row, null, delBtn);
  });
})();

/* ===== ถามก่อนออกจากระบบ (เฉพาะตอนผู้ใช้กดปุ่มเอง) =====
 * ดักไว้ก่อนตัวจัดการเดิม (capture) — ถ้ายืนยันแล้วค่อยกดปุ่มซ้ำให้ทำงานตามปกติ
 * การออกจากระบบอัตโนมัติ (ตั๋วหมดอายุ ระบบเรียก .click() เอง) ไม่ถาม เพราะ isTrusted = false */
logoutButton.addEventListener('click', (e) => {
  if (!e.isTrusted) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  const unsaved = addFormHasUnsavedInput_() || editFormHasUnsavedChange_();
  showConfirm_(
    unsaved
      ? 'คุณกรอกหรือแก้ไขข้อมูลค้างไว้แต่ยังไม่ได้บันทึก\n\nต้องการออกจากระบบใช่หรือไม่? ข้อมูลที่ยังไม่บันทึกจะหายไป'
      : 'ต้องการออกจากระบบใช่หรือไม่?',
    'ออกจากระบบ', 'ยกเลิก'
  ).then(ok => { if (ok) logoutButton.click(); });
}, true);


/* ปุ่ม "เพิ่มข้อมูลใหม่ลงชีท" หน้าแรก (ยังไม่ได้เปิดไฟล์) — เปิดฟอร์มให้เลือกไฟล์/แท็บเอง */
(function setupHomeAdd_() {
  const b = document.getElementById('homeAddButton');
  if (!b) return;
  b.addEventListener('click', () => {
    mainEmpty.hidden = true;
    workspace.hidden = false;
    hint.hidden = true;
    if (addPanel.hidden) addToggle.click();
    else if (!addFormHasUnsavedInput_()) openAddTargetPicker_(); // กดซ้ำ → กลับหน้าเปล่า (ถ้ายังไม่ได้กรอกอะไรค้างไว้)
  });
})();


/* ===== เมนูด้านซ้าย: สลับหน้า ค้นหา / เคสรอตรวจสอบ / รายงานย้อนหลัง ===== */
function updatePendingBadge_(n) {
  const el = document.getElementById('navPendingCount');
  if (!el) return;
  el.textContent = n > 999 ? n.toLocaleString('en-US') : String(n);
  el.hidden = !n;
}
(function setupSideNav_() {
  const layout = document.getElementById('appLayout');
  const sideNav = document.getElementById('sideNav');
  if (!layout || !sideNav) return;
  const viewBtns = Array.from(sideNav.querySelectorAll('.side-nav__item[data-view]'));
  // ไฮไลต์เขียวเฉพาะเมนูของหน้าที่กำลังแสดงเพียงอันเดียว
  function syncNavActive_() {
    const v = layout.dataset.view;
    sideNav.querySelectorAll('[data-nav-active], [aria-current]').forEach(e => {
      e.removeAttribute('data-nav-active'); e.removeAttribute('aria-current');
    });
    let target = null;
    if (v === 'create') target = createBookToggle;
    else if (v === 'trash') target = bookTrashToggle;
    else if (v === 'search') {
      // เปิดไฟล์อยู่ → โฟลเดอร์ของไฟล์นั้นเป็นตัวที่ใช้งาน ไม่งั้นเป็น "ค้นหาข้อมูล"
      target = (currentBook && sideNav.querySelector('.folder[data-active="true"] > .folder__btn'))
        || document.getElementById('navSearch');
    } else target = viewBtns.find(b => b.dataset.view === v);
    if (target) target.setAttribute('data-nav-active', 'true');
    // โลโก้เกมแสดงเฉพาะตอนเปิดไฟล์ของเกมนั้นอยู่ในหน้าค้นหา
    document.body.dataset.gameLogo = (v === 'search' && currentBook && !workspace.hidden) ? '1' : '';
  }
  window.syncNavActive_ = syncNavActive_;
  // เปิด/ปิดพื้นที่ทำงานของไฟล์ → อัปเดตโลโก้เกม
  new MutationObserver(syncNavActive_).observe(workspace, { attributes: true, attributeFilter: ['hidden'] });
  function setView(v) {
    layout.dataset.view = v;
    try { if (currentSessionToken) sessionStorage.setItem(VIEW_KEY_, v); } catch (e) { /* ignore */ }
    syncNavActive_();
    // ออกจากหน้าสร้างไฟล์/ถังขยะ → ปิดพาเนลเพื่อให้ปุ่มเปิดใหม่ได้ปกติ
    if (v !== 'create' && !addFilePanel.hidden) { closeAddFilePanel_(); }
    if (v !== 'trash' && !bookTrashPanel.hidden) { bookTrashPanel.hidden = true; }
    window.scrollTo({ top: 0 });
  }
  window.setAppView_ = setView;
  viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));

  // "เพิ่มข้อมูล" — เปิดหน้าเพิ่มข้อมูล (ใช้ปุ่มเปิดฟอร์มเดิม ไม่เปลี่ยนวิธีทำงาน)
  const navAdd = document.getElementById('navAdd');
  if (navAdd) navAdd.addEventListener('click', () => {
    if (addPanel.hidden) addToggle.click();
    else if (!addFormHasUnsavedInput_()) openAddTargetPicker_(); // กดซ้ำ → กลับหน้าเปล่า (ถ้ายังไม่ได้กรอกอะไรค้างไว้)
  });
  // "ค้นหาข้อมูล" — เหลือเฉพาะช่องค้นหา ยกเลิกไฟล์/โฟลเดอร์ที่เปิดดูอยู่ (ใช้ได้ทีละฟังก์ชัน)
  const navSearch = document.getElementById('navSearch');
  if (navSearch) navSearch.addEventListener('click', () => {
    if (currentBook && !confirmDiscardAddForm_()) return;
    try { sessionStorage.setItem(HOME_KEY_, '1'); sessionStorage.setItem(VIEW_KEY_, 'search'); } catch (e) { /* ignore */ }
    currentBook = '';
    selectedSheet = '';
    lastKeyword = '';
    input.value = '';
    resetPanels();
    clearCrossResults_();
    workspace.hidden = true;
    mainEmpty.hidden = false;
    hint.hidden = true;
    markActiveFolderItem();
    const gi = document.getElementById('globalSearchInput');
    if (gi) { gi.value = ''; gi.focus(); }
  });
  // สร้างไฟล์ Google Sheet / ถังขยะไฟล์ — แสดงเป็นหน้ากลางเหมือนฟังก์ชันอื่น (ใช้พาเนลเดิม ฟังก์ชันไม่เปลี่ยน)
  [[addFilePanel, 'create', 'navCreate'], [bookTrashPanel, 'trash', 'navTrash']].forEach(([panel, view]) => {
    new MutationObserver(() => {
      if (!panel.hidden) setView(view);
      else if (layout.dataset.view === view && addFilePanel.hidden && bookTrashPanel.hidden) setView('search');
    }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  });
  // ปิดฟอร์ม (บันทึกเสร็จ/ยกเลิก) ขณะอยู่หน้าเพิ่มข้อมูล → กลับหน้าค้นหา
  new MutationObserver(() => {
    if (addPanel.hidden && layout.dataset.view === 'add') setView('search');
  }).observe(addPanel, { attributes: true, attributeFilter: ['hidden'] });
  // ไปหน้าอื่นระหว่างที่ฟอร์มเปิดอยู่ แล้วกดเพิ่มข้อมูลอีกครั้ง → ฟอร์มยังอยู่ครบ
  // เปิดไฟล์/แท็บจากโฟลเดอร์ซ้าย ต้องพากลับไปหน้าค้นหาเสมอ
  sideNav.addEventListener('click', (e) => {
    if (e.target.closest('.folder__file, .folder__item, .folder__add')) setView('search');
  }, true);

  // ค้นหาแบบรวมจากหน้าแรก / ออกจากระบบ → กลับหน้าค้นหา
  const gForm = document.getElementById('globalSearchForm');
  if (gForm) gForm.addEventListener('submit', () => setView('search'));
  logoutButton.addEventListener('click', () => { setView('search'); updatePendingBadge_(0); const tb = document.getElementById('navTodayCount'); if (tb) tb.hidden = true; });
})();


/* จำนวนเคสเข้าใหม่วันนี้ → ป้ายบนเมนู */
(function setupTodayBadge_() {
  const src = document.getElementById('dashboardCasesToday');
  const badge = document.getElementById('navTodayCount');
  if (!src || !badge) return;
  const sync = () => {
    const t = (src.textContent || '').trim();
    const ok = t && t !== '-' && t !== '0';
    badge.textContent = t; badge.hidden = !ok;
  };
  new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
  sync();
})();

/* ป้ายเวลาซิงก์: เริ่มทันทีที่ Supabase พร้อม ไม่ต้องรอแดชบอร์ดโหลดจบ (กันป้ายหายตอนแดชบอร์ดช้า) */
(function earlySyncBadge_() {
  let n = 0;
  const t = setInterval(() => {
    n++;
    if (typeof supaReady === 'function' && supaReady()) {
      clearInterval(t); startSyncBadge_();
      if (pendingFailed_) loadGlobalDashboard();
    } else if (n > 90) { clearInterval(t); if (currentSessionToken) startSyncBadge_(); }
  }, 1000);
})();


/* ===== จำนวนคนออนไลน์ (มุมขวาล่าง) — ส่ง heartbeat ไป Apps Script ทุก 60 วินาทีขณะเปิดหน้าเว็บอยู่ ===== */
(function setupOnlineBadge_() {
  const wrap = document.getElementById('onlineWrap');
  const badge = document.getElementById('onlineBadge');
  const countEl = document.getElementById('onlineCount');
  const list = document.getElementById('onlineList');
  if (!wrap || !badge || !countEl || !list) return;
  const BEAT_MS = 60 * 1000;
  let lastBeat = 0, busy = false, failures = 0, lastUsers = null, lastCount = 0;

  // เวลาที่ล็อกอินเข้ามาในแท็บนี้ (อยู่ได้ตลอดการรีเฟรช) ส่งไปให้เซิร์ฟเวอร์ใช้เป็นเวลาเริ่มออนไลน์
  function mySince_() {
    try {
      let s = sessionStorage.getItem('sheetSearchSince');
      if (!s) { s = String(Date.now()); sessionStorage.setItem('sheetSearchSince', s); }
      return s;
    } catch (e) { return ''; }
  }
  function durText(ms) {
    const min = Math.max(0, Math.floor(ms / 60000));
    if (min < 1) return 'ไม่ถึง 1 นาที';
    if (min < 60) return min + ' นาที';
    const h = Math.floor(min / 60), m = min % 60;
    if (h < 24) return h + ' ชม.' + (m ? ' ' + m + ' นาที' : '');
    return Math.floor(h / 24) + ' วัน ' + (h % 24) + ' ชม.';
  }
  function sinceBlock_(o) {
    if (!o.sinceMs) return '';
    const t = new Date(o.sinceMs).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    return '<span class="online-list__ago">ออนไลน์ ' + escapeHtml(durText(Date.now() - o.sinceMs)) + '</span>'
      + '<span class="online-list__since">เข้าใช้งาน ' + escapeHtml(t) + ' น.</span>';
  }
  function renderList() {
    if (list.hidden) return;
    if (!lastUsers) {
      list.innerHTML = '<p class="online-list__msg">ยังโหลดรายชื่อไม่ได้ (ขณะนี้มี ' + lastCount + ' คนออนไลน์) — ต้องวาง Code.gs ใหม่ใน Apps Script แล้ว Deploy เวอร์ชันใหม่</p>';
      return;
    }
    list.innerHTML = '<div class="online-list__head">ออนไลน์ตอนนี้ · ' + lastUsers.length + ' คน</div>'
      + lastUsers.map(u => {
        const o = (typeof u === 'string') ? { name: u, email: '' } : u;
        const idle = o.agoSec != null && o.agoSec > 100;
        const showMail = o.email && o.email !== o.name;
        return '<div class="online-list__row"><span class="online-list__dot' + (idle ? ' online-list__dot--idle' : '') + '"></span>'
          + '<span class="online-list__who"><span class="online-list__name">' + escapeHtml(o.name) + '</span>'
          + (showMail ? '<span class="online-list__mail">' + escapeHtml(o.email) + '</span>' : '') + '</span>'
          + '<span class="online-list__time">' + (sinceBlock_(o) || '<span class="online-list__ago">กำลังใช้งาน</span>') + '</span></div>';
      }).join('');
  }
  function setOpen(open) {
    list.hidden = !open;
    badge.setAttribute('aria-expanded', String(open));
    if (open) { renderList(); beat(true); }
  }
  badge.addEventListener('click', (e) => { e.stopPropagation(); setOpen(list.hidden); });
  document.addEventListener('click', (e) => { if (!list.hidden && !wrap.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  async function beat(force) {
    if (busy || !currentSessionToken) return;
    if (!force && Date.now() - lastBeat < BEAT_MS - 2000) return;
    busy = true; lastBeat = Date.now();
    try {
      const r = await jsonpRequest(apiUrl({ action: 'heartbeat', since: mySince_() }), 15000);
      if (r && r.ok) {
        failures = 0;
        lastCount = r.count;
        lastUsers = Array.isArray(r.users) ? r.users : null;
        countEl.textContent = r.count;
        wrap.hidden = false;
        renderList();
      } else if (++failures >= 3) wrap.hidden = true;
    } catch (e) {
      if (++failures >= 3) wrap.hidden = true;   // เซิร์ฟเวอร์ยังไม่รองรับ/เชื่อมต่อไม่ได้ ซ่อนไว้ ไม่รบกวนผู้ใช้
    } finally { busy = false; }
  }
  setInterval(() => {
    if (!currentSessionToken) { wrap.hidden = true; list.hidden = true; return; }
    if (document.hidden) return;                       // แท็บที่ซ่อนอยู่ไม่ส่ง ปล่อยให้หมดเวลาเอง
    beat(false);
  }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && currentSessionToken) beat(true); });
})();
