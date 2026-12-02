import { saveState, soundFX } from "./data.js";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function splitExplanation(raw) {
  if (!raw) return { body: "", source: "" };
  const cleaned = raw.replace(/Tham khảo POLIQ\s*&/gi, "Nguồn:");
  const match = cleaned.match(/\[?(Nguồn:[^\]]+)\]?/i);
  if (!match) return { body: cleaned.trim(), source: "" };
  const body = cleaned.replace(match[0], "").trim();
  const source = match[1].replace(/^Nguồn:\s*/i, "").trim();
  return { body, source };
}

export function launchFireworks() {
  const canvas = document.getElementById("fx-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#F5A623", "#00C47D", "#C81E22", "#4A2C9B", "#2D6CB4", "#FF6B2C"];
  const particles = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height * 0.45,
    vx: (Math.random() - 0.5) * 7,
    vy: Math.random() * 4 + 2,
    r: Math.random() * 5 + 3,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 120 + Math.random() * 60
  }));

  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 1;
      ctx.globalAlpha = Math.max(0, p.life / 140);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    frame++;
    if (alive && frame < 220) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(tick);
}

export function startQuizSession({ container, questions, mode, title, targetAccuracy = 80, state, onExit }) {
  // Prepare queue
  let queue = questions.map(q => {
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuffledOpts = shuffle(indexed);
    return {
      ...q,
      shuffledOptions: shuffledOpts,
      shuffledCorrectIndex: shuffledOpts.findIndex(o => o.isCorrect)
    };
  });

  if (mode !== "unit-ordered") {
    queue = shuffle(queue);
  }

  let currentIdx = 0;
  let score = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  let totalAnswered = 0;
  let totalCorrect = 0;
  let results = [];
  let violations = 0;
  let disqualified = false;
  let questionStartTime = Date.now();
  let sessionStartTime = Date.now();
  let examTimerId = null;
  let autoNextTimerId = null;
  let examSecondsLeft = 60;
  let answeredCurrent = false;
  let showHint = false;
  let stageWrongQueue = [];

  if (state.bgmEnabled && state.soundEnabled) {
    soundFX.toggleBgm(true);
  }

  // Focus monitor for Exam mode
  const onVisibilityChange = () => {
    if (mode !== "exam" || disqualified) return;
    if (document.hidden) {
      violations++;
      soundFX.play("alert", state.soundEnabled);
      if (violations >= 3) {
        disqualified = true;
        finishSession();
      } else {
        const warnEl = container.querySelector("#exam-warning-banner");
        if (warnEl) {
          warnEl.style.display = "flex";
          warnEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Cảnh báo mất tập trung lần ${violations}/3! Lần thứ 3 hệ thống sẽ tự động dừng bài thi.`;
        }
      }
    }
  };
  if (mode === "exam") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  function cleanup() {
    clearInterval(examTimerId);
    clearInterval(autoNextTimerId);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    soundFX.toggleBgm(false);
  }

  function renderQuestion() {
    clearInterval(examTimerId);
    clearInterval(autoNextTimerId);
    answeredCurrent = false;
    showHint = false;
    questionStartTime = Date.now();
    examSecondsLeft = 60;

    const q = queue[currentIdx];
    const isBookmarked = state.bookmarkedIds.includes(q.id);
    const pct = Math.round(((currentIdx + 1) / queue.length) * 100);
    const letters = ["A", "B", "C", "D"];

    container.innerHTML = `
      <div class="arena-shell">
        <div class="arena-topbar">
          <button class="btn btn-soft" id="btn-arena-exit" style="padding:8px 14px;font-size:0.85rem;">
            <i class="fa-solid fa-arrow-left"></i> Thoát
          </button>
          <div style="font-weight:800;font-size:0.95rem;">${title} • Câu ${currentIdx + 1}/${queue.length}</div>
          <div style="display:flex;gap:8px;align-items:center;">
            ${mode === "exam" ? `<span class="pill-badge badge-crimson" id="exam-timer"><i class="fa-solid fa-clock"></i> 60s</span>` : ""}
            <span class="pill-badge badge-gold"><i class="fa-solid fa-fire"></i> ${currentStreak}</span>
            <button class="icon-btn" id="btn-bookmark-q" title="Đánh dấu sao câu hỏi" style="color:${isBookmarked ? "var(--gold)" : "var(--text-muted)"};">
              <i class="fa-${isBookmarked ? "solid" : "regular"} fa-star"></i>
            </button>
            <button class="btn btn-soft" id="btn-autonext-toggle" title="Tự động chuyển sau 5 giây" style="padding:7px 12px;font-size:0.8rem;${state.autoNext5s ? "border-color:var(--emerald);color:var(--emerald-dark);" : ""}">
              5s <i class="fa-solid fa-forward"></i>
            </button>
          </div>
        </div>

        <div id="exam-warning-banner" class="pill-badge badge-crimson" style="display:none;width:100%;padding:10px 14px;margin-bottom:12px;border-radius:12px;"></div>

        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>

        <div class="question-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
            <span class="pill-badge badge-indigo">Chương ${q.topic} • Câu #${q.id}</span>
            ${q.hint ? `<button class="btn btn-soft" id="btn-toggle-hint" style="padding:5px 12px;font-size:0.78rem;"><i class="fa-regular fa-lightbulb"></i> Gợi ý</button>` : ""}
          </div>
          <h3 style="font-size:1.12rem;line-height:1.5;font-weight:700;">${q.question}</h3>
          <div id="hint-box" style="display:none;margin-top:12px;padding:10px 14px;border-radius:12px;background:var(--surface-2);font-size:0.88rem;color:var(--text-muted);">
            <i class="fa-solid fa-lightbulb" style="color:var(--gold);"></i> ${q.hint || ""}
          </div>
        </div>

        <div class="options-grid">
          ${q.shuffledOptions.map((opt, idx) => `
            <button class="opt-btn opt-${idx}" data-opt-idx="${idx}">
              <span class="opt-letter">${letters[idx]}</span>
              <span>${opt.text}</span>
            </button>
          `).join("")}
        </div>

        <div id="feedback-area"></div>
      </div>
    `;

    container.querySelector("#btn-arena-exit").addEventListener("click", () => {
      cleanup();
      onExit();
    });

    const hintBtn = container.querySelector("#btn-toggle-hint");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        showHint = !showHint;
        container.querySelector("#hint-box").style.display = showHint ? "block" : "none";
      });
    }

    container.querySelector("#btn-bookmark-q").addEventListener("click", () => {
      const idx = state.bookmarkedIds.indexOf(q.id);
      if (idx >= 0) state.bookmarkedIds.splice(idx, 1);
      else state.bookmarkedIds.push(q.id);
      saveState(state);
      const bBtn = container.querySelector("#btn-bookmark-q");
      const active = state.bookmarkedIds.includes(q.id);
      bBtn.style.color = active ? "var(--gold)" : "var(--text-muted)";
      bBtn.innerHTML = `<i class="fa-${active ? "solid" : "regular"} fa-star"></i>`;
    });

    container.querySelector("#btn-autonext-toggle").addEventListener("click", () => {
      state.autoNext5s = !state.autoNext5s;
      saveState(state);
      const btn = container.querySelector("#btn-autonext-toggle");
      btn.style.borderColor = state.autoNext5s ? "var(--emerald)" : "";
      btn.style.color = state.autoNext5s ? "var(--emerald-dark)" : "";
    });

    container.querySelectorAll(".opt-btn").forEach(btn => {
      btn.addEventListener("click", () => handleAnswer(Number(btn.dataset.optIdx)));
    });

    if (mode === "exam") {
      examTimerId = setInterval(() => {
        examSecondsLeft--;
        const timerEl = container.querySelector("#exam-timer");
        if (timerEl) timerEl.innerHTML = `<i class="fa-solid fa-clock"></i> ${examSecondsLeft}s`;
        if (examSecondsLeft <= 0) {
          clearInterval(examTimerId);
          handleAnswer(-1);
        }
      }, 1000);
    }
  }

  function handleAnswer(selectedIdx) {
    if (answeredCurrent) return;
    answeredCurrent = true;
    clearInterval(examTimerId);

    const q = queue[currentIdx];
    const timeSpentSeconds = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
    state.studySecondsToday += timeSpentSeconds;

    const isCorrect = selectedIdx === q.shuffledCorrectIndex;
    totalAnswered++;
    if (isCorrect) {
      totalCorrect++;
      score += 10;
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
      state.xp += 10;
      if (currentStreak > state.bestStreak) state.bestStreak = currentStreak;
      if (!state.masteredIds.includes(q.id)) state.masteredIds.push(q.id);
      state.wrongIds = state.wrongIds.filter(id => id !== q.id);
      soundFX.play("correct", state.soundEnabled);
    } else {
      currentStreak = 0;
      if (!state.wrongIds.includes(q.id)) state.wrongIds.push(q.id);
      soundFX.play("wrong", state.soundEnabled);

      // Mode-specific retry scheduling
      if (mode === "practice") {
        stageWrongQueue.push(q);
      } else if (mode === "accuracy") {
        const offset = 4 + Math.floor(Math.random() * 4);
        const insertAt = Math.min(queue.length, currentIdx + offset);
        queue.splice(insertAt, 0, q);
      }
    }

    // Practice mode: every 10 questions, inject stageWrongQueue if any
    if (mode === "practice" && (currentIdx + 1) % 10 === 0 && stageWrongQueue.length > 0) {
      queue.splice(currentIdx + 1, 0, ...stageWrongQueue);
      stageWrongQueue = [];
    }

    saveState(state);

    results.push({
      id: q.id,
      question: q.question,
      options: q.shuffledOptions.map(o => o.text),
      correctIndex: q.shuffledCorrectIndex,
      selectedIndex: selectedIdx,
      isCorrect,
      timeSpentSeconds,
      explanation: q.explanation
    });

    // Style options
    container.querySelectorAll(".opt-btn").forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.shuffledCorrectIndex) btn.classList.add("is-correct");
      else if (idx === selectedIdx) btn.classList.add("is-wrong");
      else btn.classList.add("is-dim");
    });

    const { body, source } = splitExplanation(q.explanation);
    const feedback = container.querySelector("#feedback-area");
    feedback.innerHTML = `
      <div class="explanation-box ${isCorrect ? "correct" : "wrong"}">
        <div style="font-weight:800;margin-bottom:6px;color:${isCorrect ? "var(--emerald-dark)" : "var(--wrong)"};">
          ${isCorrect ? '<i class="fa-solid fa-circle-check"></i> Chính xác! (+10 XP)' : (selectedIdx === -1 ? '<i class="fa-solid fa-hourglass-end"></i> Hết thời gian!' : '<i class="fa-solid fa-circle-xmark"></i> Chưa chính xác!')}
        </div>
        <div>${body}</div>
        ${source ? `<div class="source-line"><strong>Nguồn:</strong> ${source}</div>` : ""}
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;align-items:center;">
        <span id="autonext-status" style="font-size:0.84rem;color:var(--text-muted);"></span>
        <button class="btn btn-primary" id="btn-next-q">
          ${currentIdx < queue.length - 1 ? 'Câu tiếp theo <i class="fa-solid fa-arrow-right"></i>' : 'Xem tổng kết <i class="fa-solid fa-flag-checkered"></i>'}
        </button>
      </div>
    `;

    const advance = () => {
      clearInterval(autoNextTimerId);
      if (mode === "accuracy" && totalAnswered >= 10) {
        const curAcc = (totalCorrect / totalAnswered) * 100;
        if (curAcc >= targetAccuracy && currentIdx >= queue.length - 1) {
          finishSession();
          return;
        }
      }
      if (currentIdx < queue.length - 1) {
        currentIdx++;
        renderQuestion();
      } else {
        finishSession();
      }
    };

    container.querySelector("#btn-next-q").addEventListener("click", advance);

    if (state.autoNext5s) {
      let left = 5;
      const statusEl = container.querySelector("#autonext-status");
      statusEl.textContent = `Tự động chuyển sau ${left}s...`;
      autoNextTimerId = setInterval(() => {
        left--;
        if (left <= 0) {
          advance();
        } else {
          statusEl.textContent = `Tự động chuyển sau ${left}s...`;
        }
      }, 1000);
    }
  }

  function finishSession() {
    cleanup();
    const totalTime = Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000));
    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    const sessionRecord = {
      id: Date.now(),
      date: new Date().toLocaleString("vi-VN"),
      title,
      mode,
      total: results.length,
      correct: totalCorrect,
      accuracy,
      maxStreak,
      totalTimeSeconds: totalTime,
      disqualified,
      results
    };
    state.history.unshift(sessionRecord);
    if (state.history.length > 30) state.history = state.history.slice(0, 30);
    saveState(state);

    if (!disqualified) {
      soundFX.play("celebration", state.soundEnabled);
      launchFireworks();
    }

    renderSummary(container, sessionRecord, onExit);
  }

  renderQuestion();
}

export function renderSummary(container, session, onExit) {
  let filter = "all";
  const letters = ["A", "B", "C", "D"];

  function draw() {
    const shown = filter === "wrong" ? session.results.filter(r => !r.isCorrect) : session.results;
    const r = 42;
    const c = 2 * Math.PI * r;
    const offset = c - (session.accuracy / 100) * c;

    container.innerHTML = `
      <div class="arena-shell">
        <div class="card" style="margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
            <div>
              <span class="pill-badge ${session.disqualified ? "badge-crimson" : "badge-emerald"}">
                ${session.disqualified ? "Dừng thi do vi phạm tập trung (3 lần)" : "Hoàn thành phiên ôn luyện"}
              </span>
              <h2 style="margin-top:6px;">${session.title}</h2>
              <p style="font-size:0.84rem;color:var(--text-muted);">${session.date}</p>
            </div>
            <button class="btn btn-primary" id="btn-summary-back">
              <i class="fa-solid fa-arrow-left"></i> Quay lại Hỗ trợ ôn thi
            </button>
          </div>

          <div style="display:grid;grid-template-columns:130px 1fr;gap:20px;align-items:center;">
            <div style="position:relative;width:120px;height:120px;margin:0 auto;">
              <svg width="120" height="120" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="10"/>
                <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--emerald)" stroke-width="10"
                  stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
                  transform="rotate(-90 50 50)"/>
              </svg>
              <div style="position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:1.3rem;">
                ${session.accuracy}%
              </div>
            </div>

            <div class="grid-3">
              <div class="card" style="padding:14px;background:var(--surface-2);">
                <div style="font-size:0.78rem;color:var(--text-muted);">Số câu đúng</div>
                <div style="font-size:1.35rem;font-weight:800;">${session.correct}/${session.total}</div>
              </div>
              <div class="card" style="padding:14px;background:var(--surface-2);">
                <div style="font-size:0.78rem;color:var(--text-muted);">Chuỗi đúng tối đa</div>
                <div style="font-size:1.35rem;font-weight:800;color:var(--gold-dark);">${session.maxStreak}</div>
              </div>
              <div class="card" style="padding:14px;background:var(--surface-2);">
                <div style="font-size:0.78rem;color:var(--text-muted);">Thời gian làm bài</div>
                <div style="font-size:1.35rem;font-weight:800;">${session.totalTimeSeconds}s</div>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <button class="subtab-btn ${filter === "all" ? "active" : ""}" data-filter="all">Tất cả (${session.results.length})</button>
          <button class="subtab-btn ${filter === "wrong" ? "active" : ""}" data-filter="wrong">Câu sai (${session.results.filter(x => !x.isCorrect).length})</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${shown.length === 0 ? `<div class="card" style="text-align:center;color:var(--text-muted);">Không có câu nào trong mục này!</div>` : shown.map((item, i) => {
            const { body, source } = splitExplanation(item.explanation);
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                  <span class="pill-badge ${item.isCorrect ? "badge-emerald" : "badge-crimson"}">
                    ${item.isCorrect ? "Đúng" : "Sai"} • Câu #${item.id}
                  </span>
                  <span class="tag"><i class="fa-regular fa-clock"></i> ${item.timeSpentSeconds}s</span>
                </div>
                <h4 style="margin-bottom:10px;">${i + 1}. ${item.question}</h4>
                <div style="display:grid;gap:6px;margin-bottom:10px;">
                  ${item.options.map((opt, idx) => {
                    let bg = "var(--surface-2)";
                    let color = "var(--text)";
                    if (idx === item.correctIndex) { bg = "rgba(0,196,125,0.18)"; color = "var(--emerald-dark)"; }
                    else if (idx === item.selectedIndex && !item.isCorrect) { bg = "rgba(225,45,72,0.16)"; color = "var(--wrong)"; }
                    return `<div style="padding:8px 12px;border-radius:10px;background:${bg};color:${color};font-size:0.88rem;font-weight:600;">
                      ${letters[idx]}. ${opt}
                    </div>`;
                  }).join("")}
                </div>
                <div style="font-size:0.88rem;color:var(--text-muted);">${body}</div>
                ${source ? `<div class="source-line"><strong>Nguồn:</strong> ${source}</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    container.querySelector("#btn-summary-back").addEventListener("click", onExit);
    container.querySelectorAll("[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        filter = btn.dataset.filter;
        draw();
      });
    });
  }

  draw();
}
