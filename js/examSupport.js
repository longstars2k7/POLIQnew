import { HO_CHI_MINH_QUOTES, loadQuizBundle, saveState } from "./data.js";
import { startQuizSession, renderSummary } from "./quizEngine.js";

function getRankTitle(xp) {
  if (xp >= 2500) return "Bậc Thầy Biện Chứng";
  if (xp >= 1500) return "Nhà Tư Tưởng Trẻ";
  if (xp >= 700) return "Học Giả Lý Luận";
  if (xp >= 200) return "Chiến Binh Triết Học";
  return "Tân Binh Triết Học";
}

function getDailyQuote() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const seed = now.getFullYear() * 366 + dayOfYear;
  return HO_CHI_MINH_QUOTES[seed % HO_CHI_MINH_QUOTES.length];
}

function resolveUnitQuestions(unit, allUnits, allQuestions) {
  if (Array.isArray(unit.questionIds)) {
    const idSet = new Set(unit.questionIds);
    return allQuestions.filter(q => idSet.has(q.id));
  }
  const sameChapterAssigned = new Set();
  allUnits
    .filter(u => u.chapterId === unit.chapterId && Array.isArray(u.questionIds))
    .forEach(u => u.questionIds.forEach(id => sameChapterAssigned.add(id)));
  return allQuestions.filter(q => q.topic === unit.chapterId && !sameChapterAssigned.has(q.id));
}

export async function renderExamSupport(container, { state, openProfileModal, onStateChange }) {
  let activeSubtab = "on-luyen";
  let essaySubtab = "outline";
  let openEssayId = null;
  let flashFilter = "all";
  let flashIndex = 0;
  let flashFlipped = false;

  container.innerHTML = `<div class="card" style="text-align:center;padding:48px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p style="margin-top:12px;">Đang tải ngân hàng 300 câu hỏi &amp; đề cương...</p></div>`;
  const bundle = await loadQuizBundle();
  const { questions, essayCatalog, chapterUnits } = bundle;

  function renderMain() {
    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="pill-badge badge-crimson" style="margin-bottom:8px;">
            <i class="fa-solid fa-award"></i> Đại học • Triết học Mác - Lênin
          </div>
          <h2 class="section-title">Hỗ trợ ôn thi cuối kì</h2>
          <p class="section-sub">Tích hợp trọn bộ 300 câu trắc nghiệm, 8 câu tự luận trọng tâm, 32 thẻ ghi nhớ và theo dõi tiến độ.</p>
        </div>
        <button class="btn btn-soft" id="btn-exam-bgm">
          <i class="fa-solid fa-music"></i> Nhạc nền: ${state.bgmEnabled ? "Bật" : "Tắt"}
        </button>
      </div>

      <div class="subtab-bar">
        <button class="subtab-btn ${activeSubtab === "on-luyen" ? "active" : ""}" data-subtab="on-luyen">
          <i class="fa-solid fa-bolt"></i> Ôn luyện (300 câu)
        </button>
        <button class="subtab-btn ${activeSubtab === "tu-luan" ? "active" : ""}" data-subtab="tu-luan">
          <i class="fa-solid fa-pen-nib"></i> Tự luận (8 câu &amp; 32 thẻ)
        </button>
        <button class="subtab-btn ${activeSubtab === "tien-do" ? "active" : ""}" data-subtab="tien-do">
          <i class="fa-solid fa-chart-pie"></i> Tiến độ
        </button>
      </div>

      <div id="exam-subview"></div>
    `;

    container.querySelector("#btn-exam-bgm").addEventListener("click", () => {
      state.bgmEnabled = !state.bgmEnabled;
      saveState(state);
      renderMain();
    });

    container.querySelectorAll("[data-subtab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeSubtab = btn.dataset.subtab;
        renderMain();
      });
    });

    const subview = container.querySelector("#exam-subview");
    if (activeSubtab === "on-luyen") renderPracticeTab(subview);
    else if (activeSubtab === "tu-luan") renderEssayTab(subview);
    else renderProgressTab(subview);
  }

  function renderPracticeTab(target) {
    const masteredCount = state.masteredIds.length;
    const pct = Math.round((masteredCount / questions.length) * 100);
    const level = Math.floor((state.xp || 0) / 250) + 1;

    target.innerHTML = `
      <div class="quote-card">
        <div class="quote-badge"><i class="fa-solid fa-quote-left"></i> LỜI BÁC DẠY MỖI NGÀY</div>
        <div class="quote-text">${getDailyQuote()}</div>
      </div>

      <section class="hero-progress-card" style="margin-bottom:18px;">
        <div style="flex:1;min-width:240px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span class="pill-badge badge-indigo">GIÁO TRÌNH</span>
            <span class="pill-badge" style="background:var(--indigo);color:#fff;">Cấp ${level} • <span class="mono">${state.xp} XP</span></span>
            <span class="pill-badge badge-crimson"><i class="fa-solid fa-fire"></i> <span class="mono">${state.streakDays}d</span></span>
          </div>
          <h3 class="h-display" style="font-size:1.45rem;color:var(--crimson);margin-bottom:4px;">Triết học Mác – Lênin</h3>
          <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:0;">
            ${getRankTitle(state.xp)} • Chuỗi kỷ lục <strong class="mono">${state.bestStreak}</strong> • Đã lưu <strong class="mono">${state.bookmarkedIds.length}</strong> câu
          </p>
        </div>
        <div style="width:90px;height:90px;border-radius:50%;background:conic-gradient(var(--indigo) ${pct}%, var(--surface-2) 0);display:grid;place-items:center;flex-shrink:0;">
          <div style="width:72px;height:72px;border-radius:50%;background:var(--surface);display:grid;place-items:center;text-align:center;">
            <span class="mono" style="font-weight:800;font-size:0.92rem;">${masteredCount}<span style="font-size:0.7rem;color:var(--text-muted);">/300</span></span>
          </div>
        </div>
      </section>

      <div class="section-head" style="margin-bottom:12px;">
        <div>
          <h3 class="section-title">Ôn luyện 300 câu trắc nghiệm</h3>
          <p class="section-sub">Chọn chế độ phù hợp với mục tiêu ôn tập của bạn</p>
        </div>
        <span class="pill-badge badge-indigo mono">300 câu chuẩn</span>
      </div>

      <div class="mode-card-featured card-hover" id="mode-practice" style="margin-bottom:14px;cursor:pointer;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <span class="pill-badge badge-crimson"><i class="fa-solid fa-star"></i> KHUYÊN DÙNG</span>
          <span class="pill-badge badge-indigo mono">300 câu • Gỡ điểm mỗi 10 câu</span>
        </div>
        <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:14px;">
          <div style="width:48px;height:48px;border-radius:14px;background:var(--indigo);color:#fff;display:grid;place-items:center;font-size:1.25rem;flex-shrink:0;">
            <i class="fa-solid fa-book-open"></i>
          </div>
          <div>
            <h4 style="font-size:1.1rem;margin-bottom:4px;">Chế độ Thực hành</h4>
            <p style="font-size:0.88rem;color:var(--text-muted);">300 câu xáo trộn ngẫu nhiên, mỗi chặng 10 câu có vòng gỡ điểm các câu làm sai.</p>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <span style="font-size:0.8rem;font-weight:700;color:var(--indigo-mid);">Xáo trộn ngẫu nhiên • Không giới hạn thời gian</span>
          <span class="btn btn-primary" style="padding:8px 16px;font-size:0.86rem;border-radius:999px;">Luyện ngay <i class="fa-solid fa-arrow-right"></i></span>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="card card-hover" id="mode-accuracy" style="cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="width:40px;height:40px;border-radius:12px;background:rgba(45,108,180,0.14);color:var(--opt-a);display:grid;place-items:center;font-size:1.1rem;">
              <i class="fa-solid fa-bullseye"></i>
            </div>
            <span class="pill-badge badge-indigo mono">300 câu • 80–100%</span>
          </div>
          <h4 style="margin-bottom:6px;">Chế độ Câu đúng</h4>
          <p style="font-size:0.85rem;color:var(--text-muted);">Chọn ngưỡng mục tiêu 80% / 90% / 100%. Câu sai tự động vòng lại sau 4–7 câu để khắc sâu.</p>
        </div>

        <div class="card card-hover" id="mode-exam" style="cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="width:40px;height:40px;border-radius:12px;background:rgba(158,20,20,0.12);color:var(--crimson);display:grid;place-items:center;font-size:1.1rem;">
              <i class="fa-solid fa-stopwatch"></i>
            </div>
            <span class="pill-badge badge-crimson mono">16 câu • 60s/câu</span>
          </div>
          <h4 style="margin-bottom:6px;">Chế độ Kiểm tra</h4>
          <p style="font-size:0.85rem;color:var(--text-muted);">Đề thi chuẩn (4 Ch.I + 6 Ch.II + 6 Ch.III), 60 giây/câu và giám sát tập trung 3 lần.</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:26px;">
        <div class="card card-hover" id="mode-retry" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:12px;background:rgba(0,196,125,0.14);color:var(--emerald-dark);display:grid;place-items:center;">
              <i class="fa-solid fa-rotate-left"></i>
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px;">
                <h4>Chế độ Thử lại</h4>
                <span class="pill-badge badge-emerald mono">${state.wrongIds.length} câu sai</span>
              </div>
              <p style="font-size:0.82rem;color:var(--text-muted);">Xử lý dứt điểm các câu từng trả lời sai.</p>
            </div>
          </div>
          <i class="fa-solid fa-arrow-right" style="color:var(--text-muted);"></i>
        </div>

        <div class="card card-hover" id="mode-bookmark" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:42px;height:42px;border-radius:12px;background:rgba(245,166,35,0.16);color:var(--gold-dark);display:grid;place-items:center;">
              <i class="fa-solid fa-star"></i>
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px;">
                <h4>Bộ Câu Đã Lưu</h4>
                <span class="pill-badge badge-gold mono">${state.bookmarkedIds.length} câu lưu</span>
              </div>
              <p style="font-size:0.82rem;color:var(--text-muted);">Ôn lại các câu hỏi đã đánh dấu sao.</p>
            </div>
          </div>
          <i class="fa-solid fa-arrow-right" style="color:var(--text-muted);"></i>
        </div>
      </div>

      <div class="section-head">
        <div>
          <h3 class="section-title"><i class="fa-solid fa-sitemap" style="color:var(--indigo-mid);"></i> Ôn luyện theo Chương (9 Đơn vị kiến thức)</h3>
          <p class="section-sub">Bám sát cấu trúc 3 chương của Giáo trình Triết học Mác - Lênin</p>
        </div>
      </div>

      ${chapterUnits.chapters.map(ch => {
        const units = chapterUnits.units.filter(u => u.chapterId === ch.id);
        const chQs = questions.filter(q => q.topic === ch.id);
        const chDone = chQs.filter(q => state.masteredIds.includes(q.id)).length;
        const chPct = chQs.length ? Math.round((chDone / chQs.length) * 100) : 0;
        const isCh3 = ch.id === "chap3" || ch.shortTitle.includes("III") || ch.shortTitle.includes("3");
        return `
          <div class="card" style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
              <div>
                <span class="pill-badge ${isCh3 ? "badge-emerald" : "badge-crimson"}">${ch.shortTitle}</span>
                <h4 style="margin-top:6px;">${ch.fullTitle} — ${ch.subtitle}</h4>
              </div>
              <button class="btn btn-primary" data-chapter-all="${ch.id}" style="padding:8px 14px;font-size:0.82rem;border-radius:999px;${isCh3 ? "background:var(--opt-b);" : ""}">
                <i class="fa-solid fa-play"></i> Cả chương
              </button>
            </div>
            <div style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--text-muted);margin-bottom:5px;">
                <span>Đã thuộc <strong class="mono">${chDone}/${chQs.length}</strong> câu</span>
                <span class="mono">${chPct}%</span>
              </div>
              <div class="progress-track" style="height:8px;margin-bottom:0;">
                <div class="progress-fill" style="width:${chPct}%;"></div>
              </div>
            </div>
            <div class="grid-3">
              ${units.map(u => {
                const uQs = resolveUnitQuestions(u, chapterUnits.units, questions);
                const doneInUnit = uQs.filter(q => state.masteredIds.includes(q.id)).length;
                return `
                  <div class="card card-hover" data-unit-id="${u.id}" style="background:rgba(235,228,246,0.45);padding:14px;border-radius:14px;cursor:pointer;">
                    <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                      <span class="tag mono">${uQs.length} câu</span>
                      <span class="tag mono" style="color:var(--emerald-dark);">${doneInUnit}/${uQs.length}</span>
                    </div>
                    <h5 style="font-size:0.93rem;margin-bottom:4px;">${u.title}</h5>
                    <p style="font-size:0.79rem;color:var(--text-muted);">${u.shortSubtitle}</p>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("")}
    `;

    target.querySelector("#btn-edit-profile-inline")?.addEventListener("click", openProfileModal);

    target.querySelector("#mode-practice").addEventListener("click", () => {
      startQuizSession({
        container,
        questions,
        mode: "practice",
        title: "Chế độ Thực hành (300 câu)",
        state,
        onExit: () => { onStateChange(); renderMain(); }
      });
    });

    target.querySelector("#mode-accuracy").addEventListener("click", () => {
      showTargetAccuracyModal(acc => {
        startQuizSession({
          container,
          questions,
          mode: "accuracy",
          targetAccuracy: acc,
          title: `Chế độ Câu đúng (${acc}%)`,
          state,
          onExit: () => { onStateChange(); renderMain(); }
        });
      });
    });

    target.querySelector("#mode-exam").addEventListener("click", () => {
      showExamRulesModal(() => {
        const shuffleArr = a => [...a].sort(() => Math.random() - 0.5);
        const c1 = shuffleArr(questions.filter(q => q.topic === 1)).slice(0, 4);
        const c2 = shuffleArr(questions.filter(q => q.topic === 2)).slice(0, 6);
        const c3 = shuffleArr(questions.filter(q => q.topic === 3)).slice(0, 6);
        startQuizSession({
          container,
          questions: [...c1, ...c2, ...c3],
          mode: "exam",
          title: "Chế độ Kiểm tra (16 câu)",
          state,
          onExit: () => { onStateChange(); renderMain(); }
        });
      });
    });

    target.querySelector("#mode-retry").addEventListener("click", () => {
      const wrongQs = questions.filter(q => state.wrongIds.includes(q.id));
      if (wrongQs.length === 0) {
        alert("Tuyệt vời! Hiện tại bạn không có câu sai nào cần thử lại.");
        return;
      }
      startQuizSession({
        container,
        questions: wrongQs,
        mode: "retry",
        title: `Chế độ Thử lại (${wrongQs.length} câu)`,
        state,
        onExit: () => { onStateChange(); renderMain(); }
      });
    });

    target.querySelector("#mode-bookmark").addEventListener("click", () => {
      const savedQs = questions.filter(q => state.bookmarkedIds.includes(q.id));
      if (savedQs.length === 0) {
        alert("Bạn chưa đánh dấu sao câu hỏi nào. Hãy bấm biểu tượng ngôi sao khi làm bài để lưu câu hỏi nhé!");
        return;
      }
      startQuizSession({
        container,
        questions: savedQs,
        mode: "bookmark",
        title: `Bộ Câu Đã Lưu (${savedQs.length} câu)`,
        state,
        onExit: () => { onStateChange(); renderMain(); }
      });
    });

    target.querySelectorAll("[data-unit-id]").forEach(el => {
      el.addEventListener("click", () => {
        const unit = chapterUnits.units.find(u => u.id === Number(el.dataset.unitId));
        const unitQs = resolveUnitQuestions(unit, chapterUnits.units, questions);
        startQuizSession({
          container,
          questions: unitQs,
          mode: "unit",
          title: unit.title,
          state,
          onExit: () => { onStateChange(); renderMain(); }
        });
      });
    });

    target.querySelectorAll("[data-chapter-all]").forEach(el => {
      el.addEventListener("click", () => {
        const chId = Number(el.dataset.chapterAll);
        const chQs = questions.filter(q => q.topic === chId);
        startQuizSession({
          container,
          questions: chQs,
          mode: "unit",
          title: `Ôn luyện Chương ${chId} (${chQs.length} câu)`,
          state,
          onExit: () => { onStateChange(); renderMain(); }
        });
      });
    });
  }

  function renderEssayTab(target) {
    const topics = essayCatalog.topics || [];
    const flashcards = essayCatalog.flashcards || [];
    const doneCount = state.essayDoneIds.length;
    const outlinePct = Math.round((doneCount / topics.length) * 100);

    target.innerHTML = `
      <div style="display:flex;gap:8px;margin-bottom:18px;">
        <button class="subtab-btn ${essaySubtab === "outline" ? "active" : ""}" data-esub="outline">
          <i class="fa-solid fa-list-check"></i> Đề cương 8 câu (${doneCount}/8)
        </button>
        <button class="subtab-btn ${essaySubtab === "flashcards" ? "active" : ""}" data-esub="flashcards">
          <i class="fa-solid fa-clone"></i> Thẻ ghi nhớ (${flashcards.length} thẻ)
        </button>
      </div>
      <div id="essay-inner"></div>
    `;

    target.querySelectorAll("[data-esub]").forEach(b => {
      b.addEventListener("click", () => {
        essaySubtab = b.dataset.esub;
        renderEssayTab(target);
      });
    });

    const inner = target.querySelector("#essay-inner");
    if (essaySubtab === "outline") {
      inner.innerHTML = `
        <div class="card" style="margin-bottom:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
            <strong>Tiến độ hoàn thành</strong>
            <span>Đã hoàn thành <strong>${doneCount}/${topics.length}</strong> câu tự luận trọng tâm (${outlinePct}%)</span>
          </div>
          <div class="progress-track" style="margin-bottom:0;">
            <div class="progress-fill" style="width:${outlinePct}%;"></div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          ${topics.map(t => {
            const isOpen = openEssayId === t.id;
            const isDone = state.essayDoneIds.includes(t.id);
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer;" data-toggle-essay="${t.id}">
                  <div>
                    <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">
                      <span class="pill-badge badge-indigo">${t.chapterLabel}</span>
                      ${isDone ? `<span class="pill-badge badge-emerald"><i class="fa-solid fa-check"></i> Đã hoàn thành</span>` : ""}
                    </div>
                    <h4 style="font-size:1rem;">${t.title}</h4>
                  </div>
                  <i class="fa-solid fa-chevron-${isOpen ? "up" : "down"}"></i>
                </div>
                ${isOpen ? `
                  <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border);">
                    ${t.examTip ? `<div class="quote-card" style="padding:12px 14px;margin-bottom:14px;"><strong>Mẹo làm bài:</strong> ${t.examTip}</div>` : ""}
                    ${t.blocks.map(b => `
                      <div style="margin-bottom:14px;">
                        <h5 style="color:var(--crimson);font-size:0.98rem;margin-bottom:6px;">${b.heading}</h5>
                        ${b.points.map(pt => `
                          <p style="margin-bottom:6px;font-size:0.92rem;white-space:pre-line;"><strong>${pt.leadBold}</strong> ${pt.body}</p>
                        `).join("")}
                      </div>
                    `).join("")}
                    <button class="btn ${isDone ? "btn-soft" : "btn-primary"}" data-mark-essay="${t.id}">
                      <i class="fa-solid fa-check-double"></i> ${isDone ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu đã hoàn thành câu này"}
                    </button>
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      `;

      inner.querySelectorAll("[data-toggle-essay]").forEach(el => {
        el.addEventListener("click", () => {
          const id = Number(el.dataset.toggleEssay);
          openEssayId = openEssayId === id ? null : id;
          state.studySecondsToday += 15;
          saveState(state);
          renderEssayTab(target);
        });
      });

      inner.querySelectorAll("[data-mark-essay]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.markEssay);
          const idx = state.essayDoneIds.indexOf(id);
          if (idx >= 0) state.essayDoneIds.splice(idx, 1);
          else {
            state.essayDoneIds.push(id);
            state.xp += 25;
          }
          saveState(state);
          renderEssayTab(target);
        });
      });
    } else {
      const filtered = flashFilter === "all"
        ? flashcards
        : flashcards.filter(fc => String(fc.topicId) === String(flashFilter));
      if (flashIndex >= filtered.length) flashIndex = 0;
      const cur = filtered[flashIndex];
      const remCount = state.flashcardRememberedIds.length;
      const remPct = Math.round((remCount / flashcards.length) * 100);
      const isRemembered = cur && state.flashcardRememberedIds.includes(cur.id);

      inner.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">
          <button class="subtab-btn ${flashFilter === "all" ? "active" : ""}" data-fchip="all">Tất cả (${flashcards.length})</button>
          ${topics.map(t => `
            <button class="subtab-btn ${String(flashFilter) === String(t.id) ? "active" : ""}" data-fchip="${t.id}">Câu ${t.id}</button>
          `).join("")}
        </div>

        <div class="card" style="margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <strong>Đã nhớ: ${remCount}/${flashcards.length} thẻ (${remPct}%)</strong>
            <div style="font-size:0.84rem;color:var(--text-muted);">Thẻ ${flashIndex + 1}/${filtered.length} (Câu ${cur.topicId})</div>
          </div>
          <div style="width:220px;" class="progress-track" style="margin-bottom:0;">
            <div class="progress-fill" style="width:${Math.round(((flashIndex + 1) / filtered.length) * 100)}%;"></div>
          </div>
        </div>

        <div class="flashcard-wrap">
          <div class="flashcard ${flashFlipped ? "flipped" : ""}" id="flashcard-el">
            <div class="flashcard-face">
              <span class="pill-badge badge-indigo" style="margin-bottom:12px;">Câu ${cur.topicId} • Chạm để lật thẻ</span>
              <h3 style="font-size:1.18rem;line-height:1.5;">${cur.front}</h3>
            </div>
            <div class="flashcard-face flashcard-back">
              <span class="pill-badge badge-emerald" style="margin-bottom:10px;">Đáp án</span>
              <div style="font-size:0.95rem;line-height:1.6;white-space:pre-line;">${cur.back}</div>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn btn-soft" id="btn-fc-prev"><i class="fa-solid fa-chevron-left"></i> Thẻ trước</button>
          <button class="btn ${isRemembered ? "btn-soft" : "btn-gold"}" id="btn-fc-remember">
            <i class="fa-solid fa-check"></i> ${isRemembered ? "Đã nhớ thẻ này" : "Đánh dấu đã nhớ"}
          </button>
          <button class="btn btn-primary" id="btn-fc-next">Thẻ sau <i class="fa-solid fa-chevron-right"></i></button>
        </div>
      `;

      inner.querySelectorAll("[data-fchip]").forEach(btn => {
        btn.addEventListener("click", () => {
          flashFilter = btn.dataset.fchip;
          flashIndex = 0;
          flashFlipped = false;
          renderEssayTab(target);
        });
      });

      inner.querySelector("#flashcard-el").addEventListener("click", () => {
        flashFlipped = !flashFlipped;
        inner.querySelector("#flashcard-el").classList.toggle("flipped", flashFlipped);
      });

      inner.querySelector("#btn-fc-prev").addEventListener("click", () => {
        flashIndex = (flashIndex - 1 + filtered.length) % filtered.length;
        flashFlipped = false;
        renderEssayTab(target);
      });
      inner.querySelector("#btn-fc-next").addEventListener("click", () => {
        flashIndex = (flashIndex + 1) % filtered.length;
        flashFlipped = false;
        renderEssayTab(target);
      });
      inner.querySelector("#btn-fc-remember").addEventListener("click", () => {
        const idx = state.flashcardRememberedIds.indexOf(cur.id);
        if (idx >= 0) state.flashcardRememberedIds.splice(idx, 1);
        else {
          state.flashcardRememberedIds.push(cur.id);
          state.xp += 5;
        }
        state.studySecondsToday += 10;
        saveState(state);
        renderEssayTab(target);
      });
    }
  }

  function renderProgressTab(target) {
    const masteredCount = state.masteredIds.length;
    const pct = Math.round((masteredCount / questions.length) * 100);
    const r = 42;
    const c = 2 * Math.PI * r;
    const offset = c - (pct / 100) * c;
    const studyMinutes = Math.floor(state.studySecondsToday / 60);
    const goalPct = Math.min(100, Math.round((studyMinutes / state.dailyGoalMinutes) * 100));

    const chapters = [1, 2, 3].map(ch => {
      const chQs = questions.filter(q => q.topic === ch);
      const done = chQs.filter(q => state.masteredIds.includes(q.id)).length;
      return { ch, total: chQs.length, done, pct: Math.round((done / chQs.length) * 100) };
    });

    target.innerHTML = `
      <div class="card" style="margin-bottom:18px;display:flex;align-items:center;gap:24px;flex-wrap:wrap;">
        <div style="position:relative;width:120px;height:120px;">
          <svg width="120" height="120" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="10"/>
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--crimson)" stroke-width="10"
              stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
              transform="rotate(-90 50 50)"/>
          </svg>
          <div style="position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:1.3rem;">${pct}%</div>
        </div>
        <div>
          <span class="pill-badge badge-crimson" style="margin-bottom:6px;">Tổng quan ôn luyện</span>
          <h3>Đã thuộc ${masteredCount}/300 câu hỏi</h3>
          <p style="color:var(--text-muted);font-size:0.9rem;">Cấp bậc hiện tại: <strong>${getRankTitle(state.xp)}</strong></p>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:18px;">
        <div class="card"><div style="font-size:0.8rem;color:var(--text-muted);">Tổng điểm XP</div><div style="font-size:1.5rem;font-weight:800;color:var(--indigo);">${state.xp}</div></div>
        <div class="card"><div style="font-size:0.8rem;color:var(--text-muted);">Chuỗi đúng kỷ lục</div><div style="font-size:1.5rem;font-weight:800;color:var(--gold-dark);">${state.bestStreak}</div></div>
        <div class="card"><div style="font-size:0.8rem;color:var(--text-muted);">Chuỗi ngày học</div><div style="font-size:1.5rem;font-weight:800;color:var(--flame);">${state.streakDays} ngày</div></div>
        <div class="card"><div style="font-size:0.8rem;color:var(--text-muted);">Số bài đã làm</div><div style="font-size:1.5rem;font-weight:800;color:var(--emerald-dark);">${state.history.length}</div></div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h4>Mục tiêu học tập hôm nay</h4>
            <p style="font-size:0.85rem;color:var(--text-muted);">Đã học ${studyMinutes} / ${state.dailyGoalMinutes} phút (${goalPct}%)</p>
          </div>
          <div style="display:flex;gap:6px;">
            ${[60, 90, 120].map(m => `
              <button class="subtab-btn ${state.dailyGoalMinutes === m ? "active" : ""}" data-goal="${m}" style="padding:7px 12px;font-size:0.82rem;">${m} phút</button>
            `).join("")}
          </div>
        </div>
        <div class="progress-track" style="margin-bottom:0;">
          <div class="progress-fill" style="width:${goalPct}%;"></div>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <h4 style="margin-bottom:14px;">Mức độ thành thạo theo Chương</h4>
        ${chapters.map(c => `
          <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:4px;">
              <span>Chương ${c.ch}</span>
              <span>${c.done}/${c.total} câu (${c.pct}%)</span>
            </div>
            <div class="progress-track" style="margin-bottom:0;"><div class="progress-fill" style="width:${c.pct}%;"></div></div>
          </div>
        `).join("")}
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h4>Lịch sử các lượt thi gần đây</h4>
          <button class="btn btn-soft" id="btn-reset-progress" style="color:var(--wrong);font-size:0.82rem;padding:7px 12px;">
            <i class="fa-solid fa-trash-can"></i> Đặt lại toàn bộ tiến độ ôn tập
          </button>
        </div>
        ${state.history.length === 0 ? `<p style="color:var(--text-muted);">Chưa có lượt làm bài nào. Hãy thử sức ở tab Ôn luyện!</p>` : `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${state.history.map((h, i) => `
              <div class="card card-hover" data-history-idx="${i}" style="padding:14px;background:var(--surface-2);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <div style="font-weight:700;">${h.title}</div>
                  <div style="font-size:0.8rem;color:var(--text-muted);">${h.date} • ${h.totalTimeSeconds}s</div>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                  <span class="pill-badge ${h.accuracy >= 80 ? "badge-emerald" : "badge-gold"}">${h.correct}/${h.total} (${h.accuracy}%)</span>
                  <i class="fa-solid fa-chevron-right"></i>
                </div>
              </div>
            `).join("")}
          </div>
        `}
      </div>
    `;

    target.querySelectorAll("[data-goal]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.dailyGoalMinutes = Number(btn.dataset.goal);
        saveState(state);
        renderProgressTab(target);
      });
    });

    target.querySelectorAll("[data-history-idx]").forEach(el => {
      el.addEventListener("click", () => {
        const rec = state.history[Number(el.dataset.historyIdx)];
        renderSummary(container, rec, () => renderMain());
      });
    });

    target.querySelector("#btn-reset-progress").addEventListener("click", () => {
      if (!confirm("Đặt lại toàn bộ tiến độ ôn tập (giữ nguyên thông tin cá nhân)?")) return;
      state.xp = 0;
      state.bestStreak = 0;
      state.masteredIds = [];
      state.wrongIds = [];
      state.bookmarkedIds = [];
      state.essayDoneIds = [];
      state.flashcardRememberedIds = [];
      state.studySecondsToday = 0;
      state.history = [];
      saveState(state);
      onStateChange();
      renderProgressTab(target);
    });
  }

  function showTargetAccuracyModal(onStart) {
    const modal = document.getElementById("modal-root");
    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-card">
        <h3 style="margin-bottom:8px;">Chọn mục tiêu Chế độ Câu đúng</h3>
        <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:16px;">Câu trả lời sai sẽ được tự động vòng lại sau 4–7 câu cho đến khi bạn đạt mục tiêu.</p>
        <div style="display:grid;gap:10px;margin-bottom:16px;">
          ${[80, 90, 100].map(v => `
            <button class="btn btn-soft" data-pick-acc="${v}" style="justify-content:space-between;">
              <span>Mục tiêu đạt ${v}% chính xác</span>
              <i class="fa-solid fa-arrow-right"></i>
            </button>
          `).join("")}
        </div>
        <button class="btn btn-soft" id="btn-close-modal" style="width:100%;">Đóng</button>
      </div>
    `;
    modal.querySelector("#btn-close-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.querySelectorAll("[data-pick-acc]").forEach(b => {
      b.addEventListener("click", () => {
        const acc = Number(b.dataset.pickAcc);
        modal.classList.add("hidden");
        onStart(acc);
      });
    });
  }

  function showExamRulesModal(onStart) {
    const modal = document.getElementById("modal-root");
    modal.classList.remove("hidden");
    modal.innerHTML = `
      <div class="modal-card">
        <div class="pill-badge badge-crimson" style="margin-bottom:8px;">Quy chế Chế độ Kiểm tra</div>
        <h3 style="margin-bottom:10px;">Chuẩn bị vào phòng thi thử</h3>
        <ul style="padding-left:20px;color:var(--text-muted);font-size:0.92rem;margin-bottom:18px;display:grid;gap:6px;">
          <li>Gồm <strong>16 câu ngẫu nhiên</strong> (4 câu Chương I + 6 câu Chương II + 6 câu Chương III).</li>
          <li>Thời gian làm bài: <strong>60 giây/câu</strong>, có giải thích chi tiết ngay sau mỗi câu.</li>
          <li><strong>Giám sát tập trung:</strong> Nếu chuyển tab hoặc rời cửa sổ lần 1 và 2 sẽ phát cảnh báo; lần 3 hệ thống tự động dừng bài thi ngay lập tức.</li>
        </ul>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button class="btn btn-soft" id="btn-close-modal">Hủy</button>
          <button class="btn btn-primary" id="btn-start-exam">Bắt đầu làm bài</button>
        </div>
      </div>
    `;
    modal.querySelector("#btn-close-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.querySelector("#btn-start-exam").addEventListener("click", () => {
      modal.classList.add("hidden");
      onStart();
    });
  }

  renderMain();
}
