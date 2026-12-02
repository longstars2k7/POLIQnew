import {
  FACULTIES,
  TEXTBOOK_OUTLINE,
  DH_KNOWLEDGE_LESSONS,
  DH_PRACTICE_LESSONS,
  CD_LESSONS,
  TC_LESSONS,
  loadState,
  saveState,
  soundFX
} from "./data.js";
import {
  renderLessonExplorer,
  renderPracticeExplorer,
  renderAttendanceView,
  renderFeedbackView
} from "./embedsView.js";
import { renderExamSupport } from "./examSupport.js";

const state = loadState();
let currentRoute = "home";
let dhTab = "tri-thuc";
let selectedDhKnowledge = DH_KNOWLEDGE_LESSONS[0].id;
let selectedDhPractice = DH_PRACTICE_LESSONS[0].id;
let selectedCdLesson = CD_LESSONS[0].id;
let selectedTcLesson = TC_LESSONS[0].id;

const mainEl = document.getElementById("app-main");
const splashEl = document.getElementById("splash-screen");
const onboardEl = document.getElementById("onboarding-screen");
const shellEl = document.getElementById("app-shell");

// Study timer (tracks seconds spent in app today & total)
setInterval(() => {
  if (!shellEl.classList.contains("hidden")) {
    state.studySecondsToday = (state.studySecondsToday || 0) + 1;
    state.totalStudySeconds = (state.totalStudySeconds || 0) + 1;
    if (state.studySecondsToday % 15 === 0) saveState(state);
  }
}, 1000);

function applyTheme() {
  let effective = state.themeMode || state.theme || "light";
  if (effective === "system") {
    effective = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  state.theme = effective;
  document.documentElement.setAttribute("data-theme", effective);
}

function getInitials(name) {
  const clean = (name || "Sinh viên").trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function setActiveNav(route) {
  document.querySelectorAll("[data-route]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.route === route);
  });
}

function navigate(route, opts = {}) {
  currentRoute = route;
  if (opts.dhTab) dhTab = opts.dhTab;
  setActiveNav(route);
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderRoute();
}

function renderGreetingHeader() {
  const name = state.profile.name || "Sinh viên";
  const meta = [state.profile.faculty, state.profile.className].filter(Boolean).join(" • ") || "Chưa cập nhật Khoa & Lớp";
  return `
    <div class="greeting-header">
      <div class="greeting-user">
        <div class="greeting-avatar">${getInitials(name)}</div>
        <div>
          <div style="font-weight:800;font-size:1.05rem;">Xin chào, ${name}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);">${meta}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="icon-btn" id="btn-quick-sound" title="Bật/tắt âm thanh">
          <i class="fa-solid ${state.soundEnabled ? "fa-volume-high" : "fa-volume-xmark"}"></i>
        </button>
        <button class="icon-btn" id="btn-quick-theme" title="Chuyển chế độ Sáng/Tối">
          <i class="fa-solid ${state.theme === "dark" ? "fa-sun" : "fa-moon"}"></i>
        </button>
      </div>
    </div>
  `;
}

function wireGreetingActions() {
  const sndBtn = mainEl.querySelector("#btn-quick-sound");
  const thmBtn = mainEl.querySelector("#btn-quick-theme");
  if (sndBtn) {
    sndBtn.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      saveState(state);
      renderRoute();
    });
  }
  if (thmBtn) {
    thmBtn.addEventListener("click", () => {
      state.themeMode = state.theme === "dark" ? "light" : "dark";
      saveState(state);
      applyTheme();
      renderRoute();
    });
  }
}

function renderHome() {
  const mastered = state.masteredIds.length;
  const pct = Math.round((mastered / 300) * 100);
  const level = Math.floor((state.xp || 0) / 250) + 1;

  mainEl.innerHTML = `
    ${renderGreetingHeader()}

    <section class="hero-progress-card">
      <div style="flex:1;min-width:240px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <span class="pill-badge badge-indigo">GIÁO TRÌNH</span>
          <span class="pill-badge" style="background:var(--indigo);color:#fff;">Cấp ${level} • <span class="mono">${state.xp} XP</span></span>
          <span class="pill-badge badge-crimson"><i class="fa-solid fa-fire"></i> <span class="mono">${state.streakDays}d</span></span>
        </div>
        <h1 class="h-display" style="font-size:clamp(1.45rem,2.6vw,1.9rem);color:var(--crimson);margin-bottom:6px;">
          POLIQ — Lý luận Chính trị Số
        </h1>
        <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:14px;">
          Hệ thống học tập &amp; ôn luyện thống nhất cho Đại học (Triết học Mác - Lênin), Cao đẳng và Trung cấp (Giáo dục chính trị).
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button class="btn btn-primary" id="hero-go-exam">
            <i class="fa-solid fa-bolt"></i> Hỗ trợ ôn thi cuối kì
          </button>
          <button class="btn btn-soft" id="hero-go-dh">
            <i class="fa-solid fa-graduation-cap"></i> Đại học • Triết học Mác - Lênin
          </button>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
        <div style="width:94px;height:94px;border-radius:50%;background:conic-gradient(var(--indigo) ${pct}%, var(--surface-2) 0);display:grid;place-items:center;">
          <div style="width:76px;height:76px;border-radius:50%;background:var(--surface);display:grid;place-items:center;text-align:center;">
            <span class="mono" style="font-weight:800;font-size:0.98rem;">${mastered}<span style="font-size:0.72rem;color:var(--text-muted);">/300</span></span>
          </div>
        </div>
        <span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">Đã thuộc trắc nghiệm</span>
      </div>
    </section>

    <div class="section-head" style="margin-bottom:0;">
      <div>
        <h2 class="section-title"><i class="fa-solid fa-compass" style="color:var(--crimson);"></i> Các chức năng chính của POLIQ</h2>
        <p class="section-sub">Chọn hệ đào tạo và học phần bạn đang theo học</p>
      </div>
    </div>

    <div class="grid-3">
      <div class="card card-hover track-card track-dh" id="card-track-dh">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div class="track-icon"><i class="fa-solid fa-graduation-cap"></i></div>
            <span class="pill-badge badge-crimson">5 phân hệ</span>
          </div>
          <h3 style="margin-bottom:8px;">Đại học - Triết học Mác - Lênin</h3>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:14px;">
            Góc tri thức (10 bài), Góc rèn luyện (3 chương), Góc điểm danh, Hỗ trợ ôn thi cuối kì và Góc Góp ý.
          </p>
          <div class="tag-list">
            <span class="tag">Góc tri thức</span>
            <span class="tag">Góc rèn luyện</span>
            <span class="tag">Điểm danh</span>
            <span class="tag">Ôn thi cuối kì</span>
            <span class="tag">Góp ý</span>
          </div>
        </div>
        <div style="font-weight:700;color:var(--crimson);display:flex;align-items:center;gap:6px;">
          Khám phá ngay <i class="fa-solid fa-arrow-right"></i>
        </div>
      </div>

      <div class="card card-hover track-card track-cd" id="card-track-cd">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div class="track-icon"><i class="fa-solid fa-book-open-reader"></i></div>
            <span class="pill-badge badge-indigo">10 bài học</span>
          </div>
          <h3 style="margin-bottom:8px;">Cao đẳng - Giáo dục chính trị</h3>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:14px;">
            Cao đẳng - Góc tri thức gồm Bài mở đầu và Bài 1 đến Bài 9 được thiết kế đồng bộ, trực quan.
          </p>
          <div class="tag-list">
            <span class="tag">Bài mở đầu</span>
            <span class="tag">Bài 1 – Bài 9</span>
            <span class="tag">Flashcards</span>
          </div>
        </div>
        <div style="font-weight:700;color:#0d9488;display:flex;align-items:center;gap:6px;">
          Mở Góc tri thức <i class="fa-solid fa-arrow-right"></i>
        </div>
      </div>

      <div class="card card-hover track-card track-tc" id="card-track-tc">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div class="track-icon"><i class="fa-solid fa-school"></i></div>
            <span class="pill-badge badge-gold">6 bài học</span>
          </div>
          <h3 style="margin-bottom:8px;">Trung cấp - Giáo dục chính trị</h3>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:14px;">
            Trung cấp - Góc tri thức gồm Bài mở đầu và Bài 1 đến Bài 5 giúp nắm chắc kiến thức nền tảng.
          </p>
          <div class="tag-list">
            <span class="tag">Bài mở đầu</span>
            <span class="tag">Bài 1 – Bài 5</span>
            <span class="tag">Thực tiễn</span>
          </div>
        </div>
        <div style="font-weight:700;color:#b45309;display:flex;align-items:center;gap:6px;">
          Mở Góc tri thức <i class="fa-solid fa-arrow-right"></i>
        </div>
      </div>
    </div>

    <div class="section-head" style="margin-bottom:0;margin-top:8px;">
      <div>
        <h2 class="section-title"><i class="fa-solid fa-book" style="color:var(--indigo-mid);"></i> Cấu trúc Giáo trình Triết học Mác - Lênin</h2>
        <p class="section-sub">In và nộp lưu chiểu tháng 6/2026, NXB Chính trị quốc gia Sự thật</p>
      </div>
    </div>

    <div class="grid-2">
      ${TEXTBOOK_OUTLINE.map(sec => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="pill-badge badge-indigo">${sec.badge}</span>
            <span class="tag mono">${sec.page}</span>
          </div>
          <h4 style="margin-bottom:8px;font-size:0.98rem;">${sec.title}</h4>
          ${sec.desc ? `<p style="font-size:0.85rem;color:var(--text-muted);">${sec.desc}</p>` : ""}
          ${sec.items ? `
            <ul style="padding-left:18px;font-size:0.84rem;color:var(--text-muted);display:grid;gap:4px;">
              ${sec.items.map(it => `<li>${it}</li>`).join("")}
            </ul>
          ` : ""}
        </div>
      `).join("")}
    </div>
  `;

  wireGreetingActions();
  mainEl.querySelector("#hero-go-exam").addEventListener("click", () => navigate("dai-hoc", { dhTab: "on-thi" }));
  mainEl.querySelector("#hero-go-dh").addEventListener("click", () => navigate("dai-hoc", { dhTab: "tri-thuc" }));
  mainEl.querySelector("#card-track-dh").addEventListener("click", () => navigate("dai-hoc", { dhTab: "tri-thuc" }));
  mainEl.querySelector("#card-track-cd").addEventListener("click", () => navigate("cao-dang"));
  mainEl.querySelector("#card-track-tc").addEventListener("click", () => navigate("trung-cap"));
}

function renderDaiHoc() {
  mainEl.innerHTML = `
    ${renderGreetingHeader()}
    <div class="subtab-bar">
      <button class="subtab-btn ${dhTab === "tri-thuc" ? "active" : ""}" data-dhtab="tri-thuc">
        <i class="fa-solid fa-book-open"></i> Góc tri thức Triết học
      </button>
      <button class="subtab-btn ${dhTab === "ren-luyen" ? "active" : ""}" data-dhtab="ren-luyen">
        <i class="fa-solid fa-dumbbell"></i> Góc rèn luyện Triết học
      </button>
      <button class="subtab-btn ${dhTab === "diem-danh" ? "active" : ""}" data-dhtab="diem-danh">
        <i class="fa-solid fa-clipboard-user"></i> Góc điểm danh
      </button>
      <button class="subtab-btn ${dhTab === "on-thi" ? "active" : ""}" data-dhtab="on-thi">
        <i class="fa-solid fa-award"></i> Hỗ trợ ôn thi cuối kì
      </button>
      <button class="subtab-btn ${dhTab === "gop-y" ? "active" : ""}" data-dhtab="gop-y">
        <i class="fa-solid fa-comment-dots"></i> Góc Góp ý
      </button>
    </div>
    <div id="dh-content"></div>
  `;

  wireGreetingActions();
  mainEl.querySelectorAll("[data-dhtab]").forEach(btn => {
    btn.addEventListener("click", () => {
      dhTab = btn.dataset.dhtab;
      renderDaiHoc();
    });
  });

  const target = mainEl.querySelector("#dh-content");
  if (dhTab === "tri-thuc") {
    renderLessonExplorer(target, {
      title: "Góc tri thức Triết học",
      subtitle: "Hệ thống 10 chuyên đề bài giảng tương tác theo 3 chương Giáo trình Triết học Mác - Lênin.",
      badgeText: "Đại học • Triết học Mác - Lênin",
      lessons: DH_KNOWLEDGE_LESSONS,
      activeId: selectedDhKnowledge,
      onSelect: id => { selectedDhKnowledge = id; renderDaiHoc(); }
    });
  } else if (dhTab === "ren-luyen") {
    renderPracticeExplorer(target, {
      state,
      chapters: DH_PRACTICE_LESSONS,
      activeId: selectedDhPractice,
      onSelect: id => { selectedDhPractice = id; renderDaiHoc(); }
    });
  } else if (dhTab === "diem-danh") {
    renderAttendanceView(target);
  } else if (dhTab === "on-thi") {
    renderExamSupport(target, {
      state,
      openProfileModal: () => navigate("cai-dat"),
      onStateChange: () => {}
    });
  } else if (dhTab === "gop-y") {
    renderFeedbackView(target);
  }
}

function renderCaoDang() {
  mainEl.innerHTML = `${renderGreetingHeader()}<div id="cd-content"></div>`;
  wireGreetingActions();
  renderLessonExplorer(mainEl.querySelector("#cd-content"), {
    title: "Cao đẳng - Góc tri thức",
    subtitle: "Học phần Giáo dục chính trị trình độ Cao đẳng (Bài mở đầu và Bài 1 đến Bài 9).",
    badgeText: "Cao đẳng • Giáo dục chính trị",
    lessons: CD_LESSONS,
    activeId: selectedCdLesson,
    onSelect: id => { selectedCdLesson = id; renderCaoDang(); }
  });
}

function renderTrungCap() {
  mainEl.innerHTML = `${renderGreetingHeader()}<div id="tc-content"></div>`;
  wireGreetingActions();
  renderLessonExplorer(mainEl.querySelector("#tc-content"), {
    title: "Trung cấp - Góc tri thức",
    subtitle: "Học phần Giáo dục chính trị trình độ Trung cấp (Bài mở đầu và Bài 1 đến Bài 5).",
    badgeText: "Trung cấp • Giáo dục chính trị",
    lessons: TC_LESSONS,
    activeId: selectedTcLesson,
    onSelect: id => { selectedTcLesson = id; renderTrungCap(); }
  });
}

function renderSettings() {
  const mode = state.themeMode || state.theme || "light";
  mainEl.innerHTML = `
    <div class="section-head" style="margin-bottom:0;">
      <div>
        <div class="pill-badge badge-indigo" style="margin-bottom:8px;">
          <i class="fa-solid fa-gear"></i> Hệ thống &amp; Hồ sơ
        </div>
        <h2 class="section-title">Cài đặt ôn tập</h2>
        <p class="section-sub">Quản lý thông tin sinh viên, chế độ luyện tập và giao diện hiển thị</p>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:14px;"><i class="fa-solid fa-id-card" style="color:var(--indigo-mid);"></i> Thông tin cá nhân</h3>
      <form id="settings-profile-form">
        <div class="grid-2" style="gap:12px;">
          <div class="form-group">
            <label class="form-label">Họ và tên</label>
            <input type="text" class="form-control" id="st-name" value="${state.profile.name || ""}" placeholder="Nhập họ và tên..." />
          </div>
          <div class="form-group">
            <label class="form-label">Lớp</label>
            <input type="text" class="form-control" id="st-class" value="${state.profile.className || ""}" placeholder="Ví dụ: DH11TT03A..." />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Khoa / Bộ môn</label>
          <select class="form-control" id="st-faculty">
            <option value="">-- Chọn Khoa / Bộ môn --</option>
            ${FACULTIES.map(f => `<option value="${f}" ${state.profile.faculty === f ? "selected" : ""}>${f}</option>`).join("")}
          </select>
        </div>
        <button type="submit" class="btn btn-primary">
          <i class="fa-solid fa-floppy-disk"></i> Lưu thông tin cá nhân
        </button>
      </form>
    </div>

    <div class="card">
      <h3 style="margin-bottom:14px;"><i class="fa-solid fa-sliders" style="color:var(--indigo-mid);"></i> Cấu hình chế độ</h3>
      <div style="display:grid;gap:14px;">
        ${[
          ["soundEnabled", "Âm thanh hiệu ứng", "Phát âm thanh khi trả lời đúng/sai và hoàn thành bài"],
          ["bgmEnabled", "Nhạc nền ôn luyện", "Phát nhạc nền nhẹ nhàng khi làm bài tập"],
          ["autoNext5s", "Tự động chuyển câu sau 5s", "Tự động sang câu tiếp theo sau khi xem giải thích"],
          ["shuffleOptions", "Xáo trộn đáp án", "Đảo vị trí các lựa chọn A, B, C, D mỗi lượt thi"],
          ["showCitation", "Hiển thị trích dẫn giáo trình", "Hiện số trang và mục giáo trình sau mỗi câu hỏi"],
          ["dailyReminder", "Nhắc nhở ôn tập mỗi ngày", "Gợi ý duy trì chuỗi ngày học tập liên tục"]
        ].map(([key, label, desc]) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border);">
            <div>
              <div style="font-weight:700;font-size:0.92rem;">${label}</div>
              <div style="font-size:0.8rem;color:var(--text-muted);">${desc}</div>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" data-setting="${key}" ${state[key] ? "checked" : ""} />
              <span class="switch-slider"></span>
            </label>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:12px;"><i class="fa-solid fa-palette" style="color:var(--indigo-mid);"></i> Giao diện hiển thị</h3>
      <div class="subtab-bar" style="margin-bottom:0;">
        <button class="subtab-btn ${mode === "system" ? "active" : ""}" data-thememode="system"><i class="fa-solid fa-desktop"></i> Hệ thống</button>
        <button class="subtab-btn ${mode === "light" ? "active" : ""}" data-thememode="light"><i class="fa-solid fa-sun"></i> Sáng</button>
        <button class="subtab-btn ${mode === "dark" ? "active" : ""}" data-thememode="dark"><i class="fa-solid fa-moon"></i> Tối</button>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <span class="pill-badge badge-indigo">Phiên bản website: 3.0.0</span>
          <h3 style="margin-top:8px;">POLIQ — Trường Đại học Hạ Long</h3>
        </div>
      </div>
      <div class="grid-2" style="gap:12px;margin-bottom:16px;">
        <div style="padding:14px;border-radius:14px;background:var(--surface-2);">
          <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;">Giảng viên hướng dẫn</div>
          <div style="font-weight:800;margin-top:4px;">Vũ Thị Thanh Thanh</div>
        </div>
        <div style="padding:14px;border-radius:14px;background:var(--surface-2);">
          <div style="font-size:0.75rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;">Thiết kế &amp; Phát triển</div>
          <div style="font-weight:800;margin-top:4px;">Vũ Ngọc Thành Đạt • Phùng Ngọc Long (DH11TT03A)</div>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button class="btn btn-soft" id="btn-reset-progress" style="color:var(--wrong);border-color:rgba(225,45,72,0.35);">
          <i class="fa-solid fa-trash-can"></i> Đặt lại toàn bộ tiến độ ôn tập
        </button>
        <button class="btn btn-soft" id="btn-go-feedback">
          <i class="fa-solid fa-comment-dots"></i> Góp ý &amp; Báo lỗi
        </button>
      </div>
    </div>
  `;

  mainEl.querySelector("#settings-profile-form").addEventListener("submit", e => {
    e.preventDefault();
    state.profile.name = mainEl.querySelector("#st-name").value.trim();
    state.profile.className = mainEl.querySelector("#st-class").value.trim();
    state.profile.faculty = mainEl.querySelector("#st-faculty").value;
    saveState(state);
    soundFX.play("correct", state.soundEnabled);
    renderSettings();
  });

  mainEl.querySelectorAll("[data-setting]").forEach(inp => {
    inp.addEventListener("change", () => {
      state[inp.dataset.setting] = inp.checked;
      saveState(state);
      if (inp.dataset.setting === "bgmEnabled") soundFX.toggleBgm(inp.checked);
    });
  });

  mainEl.querySelectorAll("[data-thememode]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.themeMode = btn.dataset.thememode;
      saveState(state);
      applyTheme();
      renderSettings();
    });
  });

  mainEl.querySelector("#btn-reset-progress").addEventListener("click", () => {
    if (confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ ôn tập (XP, câu đã thuộc, lịch sử thi)?")) {
      state.xp = 0;
      state.bestStreak = 0;
      state.masteredIds = [];
      state.wrongIds = [];
      state.bookmarkedIds = [];
      state.essayDoneIds = [];
      state.flashcardRememberedIds = [];
      state.history = [];
      saveState(state);
      renderSettings();
    }
  });

  mainEl.querySelector("#btn-go-feedback").addEventListener("click", () => {
    navigate("dai-hoc", { dhTab: "gop-y" });
  });
}

function renderRoute() {
  if (currentRoute === "home") renderHome();
  else if (currentRoute === "dai-hoc") renderDaiHoc();
  else if (currentRoute === "cao-dang") renderCaoDang();
  else if (currentRoute === "trung-cap") renderTrungCap();
  else if (currentRoute === "cai-dat") renderSettings();
}

// Event Wiring for Nav Rail & Mobile Bottom Nav
document.getElementById("rail-brand").addEventListener("click", () => navigate("home"));
document.querySelectorAll("[data-route]").forEach(btn => {
  btn.addEventListener("click", () => navigate(btn.dataset.route));
});

// Onboarding Setup
const obFacultySel = document.getElementById("ob-faculty");
obFacultySel.innerHTML = `<option value="">-- Chọn Khoa / Bộ môn --</option>` +
  FACULTIES.map(f => `<option value="${f}">${f}</option>`).join("");

const obNameInp = document.getElementById("ob-name");
const obAvatarPreview = document.getElementById("onboard-avatar-preview");
obNameInp.addEventListener("input", () => {
  obAvatarPreview.textContent = getInitials(obNameInp.value || "SV");
});

document.getElementById("onboarding-form").addEventListener("submit", e => {
  e.preventDefault();
  state.profile.name = obNameInp.value.trim();
  state.profile.faculty = obFacultySel.value;
  state.profile.className = document.getElementById("ob-class").value.trim();
  state.onboarded = true;
  saveState(state);
  onboardEl.classList.add("hidden");
  shellEl.classList.remove("hidden");
  renderRoute();
});

// Boot Sequence (Splash -> Onboarding or App Shell)
applyTheme();
const splashBar = document.getElementById("splash-bar");
setTimeout(() => { if (splashBar) splashBar.style.width = "65%"; }, 80);
setTimeout(() => { if (splashBar) splashBar.style.width = "100%"; }, 420);
setTimeout(() => {
  splashEl.classList.add("hidden");
  if (!state.onboarded && !state.profile.name) {
    onboardEl.classList.remove("hidden");
  } else {
    shellEl.classList.remove("hidden");
    renderRoute();
  }
}, 750);
