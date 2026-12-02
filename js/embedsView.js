import {
  FEEDBACK_FORM_URL,
  loadLessonsData,
  loadPracticeChapters,
  loadAttendanceClasses,
  saveState
} from "./data.js";
import { startQuizSession } from "./quizEngine.js";

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function renderLessonExplorer(container, { title, subtitle, badgeText, lessons, activeId, onSelect }) {
  const activeIdx = Math.max(0, lessons.findIndex(l => l.id === activeId));
  const current = lessons[activeIdx] || lessons[0];

  container.innerHTML = `<div class="card" style="text-align:center;padding:42px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p style="margin-top:12px;">Đang tải nội dung bài học...</p></div>`;
  const lessonsData = await loadLessonsData();
  const content = lessonsData[current.id] || null;

  let activeTab = "summary";
  let fcCategory = "all";
  let fcOrder = content && content.flashcards ? [...content.flashcards] : [];
  let fcIndex = 0;
  let fcFlipped = false;

  const groups = [];
  lessons.forEach(l => {
    let g = groups.find(x => x.name === l.group);
    if (!g) {
      g = { name: l.group, items: [] };
      groups.push(g);
    }
    g.items.push(l);
  });

  function getFilteredCards() {
    if (!fcOrder.length) return [];
    if (fcCategory === "all") return fcOrder;
    return fcOrder.filter(c => String(c.category) === String(fcCategory) || c.categoryName === fcCategory);
  }

  function render() {
    const cards = getFilteredCards();
    const safeIdx = Math.min(fcIndex, Math.max(0, cards.length - 1));
    const card = cards[safeIdx];
    const categories = [];
    if (content && content.flashcards) {
      content.flashcards.forEach(c => {
        if (c.categoryName && !categories.some(x => x.name === c.categoryName)) {
          categories.push({ id: c.category ?? c.categoryName, name: c.categoryName });
        }
      });
    }

    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="pill-badge badge-indigo" style="margin-bottom:8px;">
            <i class="fa-solid fa-layer-group"></i> ${badgeText}
          </div>
          <h2 class="section-title">${title}</h2>
          <p class="section-sub">${subtitle}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="tag mono">${lessons.length} bài học</span>
        </div>
      </div>

      <div class="lesson-layout">
        <aside class="lesson-sidebar">
          <div style="padding:4px 6px 10px;">
            <input type="search" id="lesson-search" class="form-control" placeholder="Tìm nhanh bài học..." style="padding:8px 12px;font-size:0.84rem;" />
          </div>
          <div id="lesson-list-wrap">
            ${groups.map(g => `
              <div class="lesson-group-title">${g.name}</div>
              ${g.items.map(item => `
                <button class="lesson-item ${item.id === current.id ? "active" : ""}" data-lesson-id="${item.id}">
                  <span class="lesson-num">${item.num}</span>
                  <span style="flex:1;min-width:0;">
                    <span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.title}</span>
                    <span style="display:block;font-size:0.74rem;opacity:0.78;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.subtitle}</span>
                  </span>
                </button>
              `).join("")}
            `).join("")}
          </div>
        </aside>

        <section class="lesson-stage" id="lesson-stage">
          <div class="lesson-stage-header">
            <div>
              <div style="font-weight:800;font-size:1.05rem;">${current.title}</div>
              <div style="font-size:0.82rem;color:var(--text-muted);">${current.subtitle}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button class="btn btn-soft" id="btn-prev-lesson" ${activeIdx === 0 ? "disabled style='opacity:0.45;cursor:not-allowed'" : ""} style="padding:7px 12px;font-size:0.82rem;">
                <i class="fa-solid fa-chevron-left"></i> Trước
              </button>
              <button class="btn btn-soft" id="btn-next-lesson" ${activeIdx === lessons.length - 1 ? "disabled style='opacity:0.45;cursor:not-allowed'" : ""} style="padding:7px 12px;font-size:0.82rem;">
                Sau <i class="fa-solid fa-chevron-right"></i>
              </button>
              <button class="btn btn-soft" id="btn-fullscreen-lesson" style="padding:7px 12px;font-size:0.82rem;" title="Phóng to toàn màn hình">
                <i class="fa-solid fa-expand"></i>
              </button>
            </div>
          </div>

          ${content ? `
            <div style="padding:14px 20px 0;border-bottom:1px solid var(--border);background:var(--surface);">
              <div class="subtab-bar" style="margin-bottom:12px;">
                <button class="subtab-btn ${activeTab === "summary" ? "active" : ""}" data-ltab="summary">
                  <i class="fa-solid fa-book-open"></i> Tóm tắt kiến thức
                </button>
                <button class="subtab-btn ${activeTab === "flashcards" ? "active" : ""}" data-ltab="flashcards">
                  <i class="fa-solid fa-clone"></i> Flashcards (${content.flashcards.length})
                </button>
                <button class="subtab-btn ${activeTab === "practical" ? "active" : ""}" data-ltab="practical">
                  <i class="fa-solid fa-lightbulb"></i> Liên hệ thực tiễn
                </button>
              </div>
            </div>

            <div id="lesson-tab-body" style="overflow-y:auto;max-height:75vh;">
              ${activeTab === "summary" ? `
                <div class="lesson-rich-content">${content.summaryHtml}</div>
              ` : activeTab === "practical" ? `
                <div class="lesson-rich-content">${content.practicalHtml}</div>
              ` : `
                <div style="padding:22px;">
                  ${categories.length ? `
                    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
                      <button class="subtab-btn ${fcCategory === "all" ? "active" : ""}" data-fcat="all">Tất cả (${fcOrder.length})</button>
                      ${categories.map(cat => `
                        <button class="subtab-btn ${String(fcCategory) === String(cat.id) ? "active" : ""}" data-fcat="${cat.id}">${cat.name}</button>
                      `).join("")}
                    </div>
                  ` : ""}

                  ${card ? `
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                      <span class="pill-badge badge-indigo">${card.categoryName || "Thuật ngữ"}</span>
                      <span class="mono" style="font-size:0.84rem;color:var(--text-muted);">Thẻ ${safeIdx + 1} / ${cards.length}</span>
                    </div>

                    <div class="flashcard-wrap">
                      <div class="flashcard ${fcFlipped ? "flipped" : ""}" id="lesson-flashcard">
                        <div class="flashcard-face">
                          <span class="pill-badge badge-crimson" style="margin-bottom:14px;">${card.page || "Giáo trình"}</span>
                          <h3 style="font-size:1.35rem;margin-bottom:10px;">${card.term}</h3>
                          <p style="font-size:0.82rem;color:var(--text-muted);"><i class="fa-solid fa-rotate"></i> Nhấn vào thẻ để lật xem định nghĩa</p>
                        </div>
                        <div class="flashcard-face flashcard-back">
                          <span class="pill-badge badge-indigo" style="margin-bottom:10px;">Giải nghĩa</span>
                          <p style="font-size:0.96rem;line-height:1.65;">${card.definition}</p>
                        </div>
                      </div>
                    </div>

                    <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
                      <button class="btn btn-soft" id="fc-prev"><i class="fa-solid fa-arrow-left"></i> Thẻ trước</button>
                      <button class="btn btn-primary" id="fc-flip"><i class="fa-solid fa-rotate"></i> Lật thẻ</button>
                      <button class="btn btn-soft" id="fc-next">Thẻ tiếp <i class="fa-solid fa-arrow-right"></i></button>
                      <button class="btn btn-soft" id="fc-shuffle"><i class="fa-solid fa-shuffle"></i> Xáo trộn</button>
                    </div>
                  ` : `<p style="text-align:center;color:var(--text-muted);">Chưa có thẻ ghi nhớ cho bài học này.</p>`}
                </div>
              `}
            </div>
          ` : `
            <div style="padding:64px 24px;text-align:center;">
              <div style="width:68px;height:68px;margin:0 auto 16px;border-radius:20px;background:var(--surface-2);display:grid;place-items:center;font-size:1.8rem;color:var(--indigo-mid);">
                <i class="fa-solid fa-hourglass-half"></i>
              </div>
              <h3 style="margin-bottom:8px;">${current.title}</h3>
              <p style="color:var(--text-muted);max-width:460px;margin:0 auto;">
                Nội dung bài học này hiện đang được biên soạn và cập nhật. Vui lòng chọn bài học khác trong danh sách bên cạnh.
              </p>
            </div>
          `}
        </section>
      </div>
    `;

    container.querySelectorAll("[data-lesson-id]").forEach(btn => {
      btn.addEventListener("click", () => onSelect(btn.dataset.lessonId));
    });

    const prevBtn = container.querySelector("#btn-prev-lesson");
    const nextBtn = container.querySelector("#btn-next-lesson");
    if (prevBtn && activeIdx > 0) prevBtn.addEventListener("click", () => onSelect(lessons[activeIdx - 1].id));
    if (nextBtn && activeIdx < lessons.length - 1) nextBtn.addEventListener("click", () => onSelect(lessons[activeIdx + 1].id));

    const fsBtn = container.querySelector("#btn-fullscreen-lesson");
    const stage = container.querySelector("#lesson-stage");
    if (fsBtn && stage) {
      fsBtn.addEventListener("click", () => {
        stage.classList.toggle("fullscreen");
        fsBtn.innerHTML = stage.classList.contains("fullscreen")
          ? `<i class="fa-solid fa-compress"></i>`
          : `<i class="fa-solid fa-expand"></i>`;
      });
    }

    const searchInput = container.querySelector("#lesson-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim().toLowerCase();
        container.querySelectorAll("[data-lesson-id]").forEach(btn => {
          btn.style.display = btn.textContent.toLowerCase().includes(q) ? "flex" : "none";
        });
      });
    }

    container.querySelectorAll("[data-ltab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.ltab;
        render();
      });
    });

    container.querySelectorAll("[data-fcat]").forEach(btn => {
      btn.addEventListener("click", () => {
        fcCategory = btn.dataset.fcat;
        fcIndex = 0;
        fcFlipped = false;
        render();
      });
    });

    const cardEl = container.querySelector("#lesson-flashcard");
    if (cardEl) {
      cardEl.addEventListener("click", () => {
        fcFlipped = !fcFlipped;
        cardEl.classList.toggle("flipped", fcFlipped);
      });
    }
    container.querySelector("#fc-flip")?.addEventListener("click", () => {
      fcFlipped = !fcFlipped;
      container.querySelector("#lesson-flashcard")?.classList.toggle("flipped", fcFlipped);
    });
    container.querySelector("#fc-prev")?.addEventListener("click", () => {
      fcIndex = (safeIdx - 1 + cards.length) % cards.length;
      fcFlipped = false;
      render();
    });
    container.querySelector("#fc-next")?.addEventListener("click", () => {
      fcIndex = (safeIdx + 1) % cards.length;
      fcFlipped = false;
      render();
    });
    container.querySelector("#fc-shuffle")?.addEventListener("click", () => {
      fcOrder = shuffleArray(fcOrder);
      fcIndex = 0;
      fcFlipped = false;
      render();
    });
  }

  render();
}

export async function renderPracticeExplorer(container, { state, chapters, activeId, onSelect }) {
  container.innerHTML = `<div class="card" style="text-align:center;padding:42px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p style="margin-top:12px;">Đang tải bộ đề rèn luyện theo chương...</p></div>`;
  const practiceData = await loadPracticeChapters();
  const activeChap = chapters.find(c => c.id === activeId) || chapters[0];
  const exams = practiceData[activeChap.id] || [];

  container.innerHTML = `
    <div class="section-head">
      <div>
        <div class="pill-badge badge-crimson" style="margin-bottom:8px;">
          <i class="fa-solid fa-dumbbell"></i> Đại học • Triết học Mác - Lênin
        </div>
        <h2 class="section-title">Góc rèn luyện Triết học</h2>
        <p class="section-sub">Luyện tập trắc nghiệm chuyên sâu từng chương (450 câu hỏi chia theo 4 mức độ nhận thức) trên giao diện Quiz Arena thống nhất.</p>
      </div>
    </div>

    <div class="subtab-bar">
      ${chapters.map(c => `
        <button class="subtab-btn ${c.id === activeChap.id ? "active" : ""}" data-prac-chap="${c.id}">
          <i class="fa-solid fa-layer-group"></i> ${c.title}
        </button>
      `).join("")}
    </div>

    <div class="grid-3">
      ${exams.map((exam, idx) => {
        const qCount = (exam.questions || []).length;
        return `
          <div class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span class="pill-badge badge-indigo">${exam.code || `Đề số ${idx + 1}`}</span>
                <span class="tag mono">${qCount} câu</span>
              </div>
              <h3 style="font-size:1.02rem;margin-bottom:8px;">${exam.title}</h3>
              <p style="font-size:0.84rem;color:var(--text-muted);">${exam.citation || exam.pages || exam.summary || ""}</p>
            </div>
            <button class="btn btn-primary" data-start-exam="${idx}" style="width:100%;">
              <i class="fa-solid fa-play"></i> Bắt đầu luyện tập
            </button>
          </div>
        `;
      }).join("")}
    </div>
  `;

  container.querySelectorAll("[data-prac-chap]").forEach(btn => {
    btn.addEventListener("click", () => onSelect(btn.dataset.pracChap));
  });

  container.querySelectorAll("[data-start-exam]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.startExam);
      const exam = exams[idx];
      if (!exam || !exam.questions) return;
      const mapped = exam.questions.map((q, qIdx) => ({
        id: `${activeChap.id}-${idx}-${qIdx}`,
        question: q.stem || q.question,
        options: q.options,
        correctIndex: q.correct,
        explanation: [q.explain || q.explanation, q.note || q.advice].filter(Boolean).join(" • ")
      }));
      startQuizSession({
        container,
        questions: mapped,
        mode: "practice",
        title: `${activeChap.title} — ${exam.title}`,
        state,
        onExit: () => renderPracticeExplorer(container, { state, chapters, activeId, onSelect })
      });
    });
  });
}

export async function renderAttendanceView(container) {
  container.innerHTML = `<div class="card" style="text-align:center;padding:42px;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p style="margin-top:12px;">Đang tải danh sách lớp điểm danh...</p></div>`;
  const classes = await loadAttendanceClasses();
  let query = "";

  function render() {
    const filtered = classes.filter(c => {
      const hay = `${c.name} ${c.classSection} ${c.classCode} ${c.schedule}`.toLowerCase();
      return hay.includes(query.toLowerCase());
    });

    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="pill-badge badge-emerald" style="margin-bottom:8px;">
            <i class="fa-solid fa-clipboard-user"></i> Đại học • Triết học Mác - Lênin
          </div>
          <h2 class="section-title">Góc Điểm danh</h2>
          <p class="section-sub">Tra cứu nhanh lịch học và bảng chuyên cần các lớp học phần Triết học Mác - Lênin (2026 - 2027).</p>
        </div>
        <span class="tag mono">${classes.length} lớp học phần</span>
      </div>

      <div class="card" style="padding:14px;">
        <input type="search" id="att-search" class="form-control" value="${query}" placeholder="Tìm theo tên lớp, mã học phần hoặc lịch học (ví dụ: DH11TQ, Thứ 2)..." />
      </div>

      <div class="grid-2">
        ${filtered.map(c => `
          <div class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                <span class="pill-badge badge-indigo mono">${c.classCode}</span>
                <span class="pill-badge badge-emerald"><i class="fa-regular fa-clock"></i> ${c.schedule}</span>
              </div>
              <h3 style="font-size:1rem;margin-bottom:6px;">${c.classSection}</h3>
              <p style="font-size:0.84rem;color:var(--text-muted);">${c.name}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a class="btn btn-primary" href="${c.sheetUrl || c.embedUrl}" target="_blank" rel="noopener" style="flex:1;">
                <i class="fa-solid fa-table"></i> Mở bảng chuyên cần
              </a>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    const searchEl = container.querySelector("#att-search");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        query = searchEl.value;
        render();
        const nextInp = container.querySelector("#att-search");
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(query.length, query.length);
        }
      });
    }
  }

  render();
}

export function renderFeedbackView(container) {
  let submitted = false;

  function render() {
    container.innerHTML = `
      <div class="section-head">
        <div>
          <div class="pill-badge badge-gold" style="margin-bottom:8px;">
            <i class="fa-solid fa-comment-dots"></i> Đại học • Triết học Mác - Lênin
          </div>
          <h2 class="section-title">Góc Góp ý</h2>
          <p class="section-sub">Mọi ý kiến đóng góp về nội dung, câu hỏi và trải nghiệm học tập đều được trân trọng ghi nhận.</p>
        </div>
        <a class="btn btn-soft" href="${FEEDBACK_FORM_URL.replace("?embedded=true", "")}" target="_blank" rel="noopener">
          <i class="fa-solid fa-up-right-from-square"></i> Biểu mẫu trực tuyến
        </a>
      </div>

      <div class="card">
        ${submitted ? `
          <div style="text-align:center;padding:32px 16px;">
            <div style="width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:rgba(0,196,125,0.16);color:var(--emerald-dark);display:grid;place-items:center;font-size:1.6rem;">
              <i class="fa-solid fa-check"></i>
            </div>
            <h3 style="margin-bottom:8px;">Cảm ơn bạn đã đóng góp ý kiến!</h3>
            <p style="color:var(--text-muted);margin-bottom:18px;">Phản hồi của bạn đã được ghi nhận. Bạn cũng có thể gửi trực tiếp qua biểu mẫu của giảng viên nếu cần phản hồi nhanh.</p>
            <button class="btn btn-primary" id="btn-new-fb">Gửi góp ý khác</button>
          </div>
        ` : `
          <form id="poliq-feedback-form">
            <div class="grid-2" style="gap:12px;">
              <div class="form-group">
                <label class="form-label">Chủ đề góp ý</label>
                <select class="form-control" id="fb-type">
                  <option value="content">Nội dung bài giảng / Câu hỏi</option>
                  <option value="bug">Báo lỗi giao diện / Chức năng</option>
                  <option value="feature">Đề xuất tính năng mới</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Email hoặc SĐT liên hệ (không bắt buộc)</label>
                <input type="text" class="form-control" id="fb-contact" placeholder="Ví dụ: sinhvien@uhl.edu.vn" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Nội dung góp ý <span style="color:var(--crimson);">*</span></label>
              <textarea class="form-control" id="fb-message" rows="5" required placeholder="Mô tả chi tiết góp ý hoặc lỗi bạn gặp phải..."></textarea>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <button type="submit" class="btn btn-primary">
                <i class="fa-solid fa-paper-plane"></i> Gửi góp ý
              </button>
            </div>
          </form>
        `}
      </div>
    `;

    container.querySelector("#poliq-feedback-form")?.addEventListener("submit", e => {
      e.preventDefault();
      const list = JSON.parse(localStorage.getItem("poliq_feedbacks") || "[]");
      list.push({
        type: container.querySelector("#fb-type").value,
        contact: container.querySelector("#fb-contact").value.trim(),
        message: container.querySelector("#fb-message").value.trim(),
        date: new Date().toISOString()
      });
      localStorage.setItem("poliq_feedbacks", JSON.stringify(list));
      submitted = true;
      render();
    });

    container.querySelector("#btn-new-fb")?.addEventListener("click", () => {
      submitted = false;
      render();
    });
  }

  render();
}
