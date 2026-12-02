(() => {
  'use strict';

  const DH_KNOWLEDGE_LESSONS = [
    { id: 'dh-c1-p1', group: 'Chương 1: Khái luận về Triết học và Triết học Mác - Lênin', num: '1.I', title: 'Chương 1. Phần I', subtitle: 'Triết học và vấn đề cơ bản của triết học' },
    { id: 'dh-c1-p2', group: 'Chương 1: Khái luận về Triết học và Triết học Mác - Lênin', num: '1.II', title: 'Chương 1. Phần II', subtitle: 'Triết học Mác - Lênin & vai trò trong đời sống xã hội' },
    { id: 'dh-c2-p1', group: 'Chương 2: Chủ nghĩa duy vật biện chứng', num: '2.I', title: 'Chương 2. Phần I', subtitle: 'Vật chất và ý thức' },
    { id: 'dh-c2-p2', group: 'Chương 2: Chủ nghĩa duy vật biện chứng', num: '2.II', title: 'Chương 2. Phần II', subtitle: 'Phép biện chứng duy vật' },
    { id: 'dh-c2-p3', group: 'Chương 2: Chủ nghĩa duy vật biện chứng', num: '2.III', title: 'Chương 2. Phần III', subtitle: 'Lý luận nhận thức' },
    { id: 'dh-c3-p1', group: 'Chương 3: Chủ nghĩa duy vật lịch sử', num: '3.I', title: 'Chương 3. Phần I', subtitle: 'Học thuyết hình thái kinh tế - xã hội' },
    { id: 'dh-c3-p2', group: 'Chương 3: Chủ nghĩa duy vật lịch sử', num: '3.II', title: 'Chương 3. Phần II', subtitle: 'Giai cấp và dân tộc' },
    { id: 'dh-c3-p3', group: 'Chương 3: Chủ nghĩa duy vật lịch sử', num: '3.III', title: 'Chương 3. Phần III', subtitle: 'Nhà nước và cách mạng xã hội' },
    { id: 'dh-c3-p4', group: 'Chương 3: Chủ nghĩa duy vật lịch sử', num: '3.IV', title: 'Chương 3. Phần IV', subtitle: 'Ý thức xã hội' },
    { id: 'dh-c3-p5', group: 'Chương 3: Chủ nghĩa duy vật lịch sử', num: '3.V', title: 'Chương 3. Phần V', subtitle: 'Triết học về con người' }
  ];

  const DH_PRACTICE_LESSONS = [
    { id: 'dh-prac-1', title: 'Ôn luyện Chương 1', subtitle: 'Khái luận về Triết học & Triết học Mác - Lênin' },
    { id: 'dh-prac-2', title: 'Ôn luyện Chương 2', subtitle: 'Chủ nghĩa duy vật biện chứng' },
    { id: 'dh-prac-3', title: 'Ôn luyện Chương 3', subtitle: 'Chủ nghĩa duy vật lịch sử' }
  ];

  const CD_LESSONS = [
    { id: 'cd-0', group: 'Cao đẳng • Giáo dục chính trị', num: 'MĐ', title: 'Cao đẳng - Bài mở đầu', subtitle: 'Giới thiệu môn học Giáo dục chính trị' },
    { id: 'cd-1', group: 'Cao đẳng • Giáo dục chính trị', num: 'B1', title: 'Cao đẳng - Bài 1', subtitle: 'Khái quát về Chủ nghĩa Mác - Lênin' },
    { id: 'cd-2', group: 'Cao đẳng • Giáo dục chính trị', num: 'B2', title: 'Cao đẳng - Bài 2', subtitle: 'Khái quát về Tư tưởng Hồ Chí Minh' },
    { id: 'cd-3', group: 'Cao đẳng • Giáo dục chính trị', num: 'B3', title: 'Cao đẳng - Bài 3', subtitle: 'Những thành tựu của cách mạng Việt Nam dưới sự lãnh đạo của Đảng' },
    { id: 'cd-4', group: 'Cao đẳng • Giáo dục chính trị', num: 'B4', title: 'Cao đẳng - Bài 4', subtitle: 'Nội dung đang được cập nhật' },
    { id: 'cd-5', group: 'Cao đẳng • Giáo dục chính trị', num: 'B5', title: 'Cao đẳng - Bài 5', subtitle: 'Phát triển kinh tế, xã hội, văn hóa, con người ở Việt Nam' },
    { id: 'cd-6', group: 'Cao đẳng • Giáo dục chính trị', num: 'B6', title: 'Cao đẳng - Bài 6', subtitle: 'Tăng cường quốc phòng, an ninh, đối ngoại và hội nhập quốc tế' },
    { id: 'cd-7', group: 'Cao đẳng • Giáo dục chính trị', num: 'B7', title: 'Cao đẳng - Bài 7', subtitle: 'Xây dựng và hoàn thiện Nhà nước pháp quyền XHCN Việt Nam' },
    { id: 'cd-8', group: 'Cao đẳng • Giáo dục chính trị', num: 'B8', title: 'Cao đẳng - Bài 8', subtitle: 'Phát huy sức mạnh khối đại đoàn kết toàn dân tộc' },
    { id: 'cd-9', group: 'Cao đẳng • Giáo dục chính trị', num: 'B9', title: 'Cao đẳng - Bài 9', subtitle: 'Tu dưỡng, rèn luyện thành người công dân tốt, người lao động tốt' }
  ];

  const TC_LESSONS = [
    { id: 'tc-0', group: 'Trung cấp • Giáo dục chính trị', num: 'MĐ', title: 'Trung cấp - Bài mở đầu', subtitle: 'Giới thiệu môn học Giáo dục chính trị (Trung cấp)' },
    { id: 'tc-1', group: 'Trung cấp • Giáo dục chính trị', num: 'B1', title: 'Trung cấp - Bài 1', subtitle: 'Chủ nghĩa Mác – Lênin' },
    { id: 'tc-2', group: 'Trung cấp • Giáo dục chính trị', num: 'B2', title: 'Trung cấp - Bài 2', subtitle: 'Tư tưởng Hồ Chí Minh' },
    { id: 'tc-3', group: 'Trung cấp • Giáo dục chính trị', num: 'B3', title: 'Trung cấp - Bài 3', subtitle: 'Đường lối cách mạng của Đảng' },
    { id: 'tc-4', group: 'Trung cấp • Giáo dục chính trị', num: 'B4', title: 'Trung cấp - Bài 4', subtitle: 'Phát triển kinh tế, xã hội, văn hóa, con người' },
    { id: 'tc-5', group: 'Trung cấp • Giáo dục chính trị', num: 'B5', title: 'Trung cấp - Bài 5', subtitle: 'Người công dân tốt, người lao động tốt' }
  ];

  const TEXTBOOK_OUTLINE = [
    {
      badge: 'Lời giới thiệu',
      page: 'tr. 7',
      color: 'var(--primary)',
      bg: 'var(--primary-container)',
      title: 'Giáo trình Triết học Mác - Lênin',
      desc: 'In và nộp lưu chiểu tháng 6/2026, NXB Chính trị quốc gia Sự thật. Cung cấp căn cứ lý luận chuẩn xác để học tập và ôn luyện.'
    },
    {
      badge: 'Chương 1',
      page: 'tr. 11',
      color: '#B91C1C',
      bg: '#FEE2E2',
      title: 'Khái luận về triết học và triết học Mác - Lênin',
      items: [
        'I. Triết học và vấn đề cơ bản của triết học (tr. 12)',
        'II. Triết học Mác - Lênin và vai trò trong đời sống xã hội (tr. 44)',
        'Câu hỏi ôn tập (tr. 105)'
      ]
    },
    {
      badge: 'Chương 2',
      page: 'tr. 106',
      color: '#1D4ED8',
      bg: '#DBEAFE',
      title: 'Chủ nghĩa duy vật biện chứng',
      items: [
        'I. Vật chất và ý thức (tr. 107)',
        'II. Phép biện chứng duy vật (tr. 164)',
        'III. Lý luận nhận thức (tr. 231)'
      ]
    },
    {
      badge: 'Chương 3',
      page: 'tr. 257',
      color: '#059669',
      bg: '#D1FAE5',
      title: 'Chủ nghĩa duy vật lịch sử',
      items: [
        'I. Học thuyết hình thái kinh tế - xã hội (tr. 260)',
        'II. Giai cấp và dân tộc • III. Nhà nước và cách mạng xã hội',
        'IV. Ý thức xã hội • V. Triết học về con người'
      ]
    }
  ];

  const FEEDBACK_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeActoLQzEgukn8b7igfouwdX05v8G42FWU6M0zb1bL0l9Ngw/viewform';

  const DAILY_QUOTES = [
    '"Thanh niên là người chủ tương lai của nước nhà. Thật vậy, nước nhà thịnh hay suy, yếu hay mạnh một phần lớn là do các thanh niên." – Hồ Chí Minh',
    '"Học hỏi là một việc phải tiếp tục suốt đời. Suốt đời phải gắn liền lý luận với công tác thực tế." – Hồ Chí Minh',
    '"Không có việc gì khó, chỉ sợ lòng không bền, đào núi và lấp biển, quyết chí ắt làm nên." – Hồ Chí Minh',
    '"Học để làm việc, làm người, làm cán bộ. Học để phụng sự đoàn thể, giai cấp và nhân dân, Tổ quốc và nhân loại." – Hồ Chí Minh',
    '"Đường đời là một chiếc thang không có nấc chót, việc học là một quyển vở không có trang cuối cùng." – Hồ Chí Minh',
    '"Lấy tự học làm cốt. Phải nâng cao trình độ văn hóa, lý luận để làm tốt công việc của mình." – Hồ Chí Minh',
    '"Một dân tộc dốt là một dân tộc yếu. Vì vậy tôi đề nghị mở một chiến dịch để chống nạn mù chữ." – Hồ Chí Minh',
    '"Lý luận phải liên hệ với thực tế. Học mà không hành thì học vô ích, hành mà không học thì hành không trôi." – Hồ Chí Minh',
    '"Học tập không bao giờ là muộn. Có quyết tâm tự học thì việc gì cũng tiến bộ." – Hồ Chí Minh',
    '"Tuổi trẻ là mùa xuân của xã hội. Học tập tốt, lao động tốt là thiết thực xây dựng Tổ quốc." – Hồ Chí Minh'
  ];

  function getDailyQuote() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - start) / 86400000);
    const seed = now.getFullYear() * 366 + dayOfYear;
    return DAILY_QUOTES[seed % DAILY_QUOTES.length];
  }

  function renderDailyQuoteBanner(ctx) {
    return `
      <div style="background:var(--quote-bg, #FFF8ED);border:1.5px solid rgba(245, 166, 35, 0.55);border-radius:18px;padding:16px 20px;margin-top:6px;">
        <div style="display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:999px;background:var(--crimson, #9E1414);color:#FFFFFF;font-size:11.5px;font-weight:800;letter-spacing:0.3px;margin-bottom:10px;">
          <i class="fa-solid fa-quote-left" style="color:var(--gold, #F5A623);"></i> LỜI BÁC DẠY MỖI NGÀY
        </div>
        <div style="font-style:italic;font-size:14.5px;line-height:1.6;font-weight:500;color:var(--quote-text, #2E1470);">
          ${ctx.esc(getDailyQuote())}
        </div>
      </div>
    `;
  }

  const cache = {
    lessons: null,
    lessonsLoading: false,
    practice: null,
    practiceLoading: false,
    attendance: null,
    attendanceLoading: false
  };

  const pState = {
    dhTab: 'tri-thuc',
    examTab: 'on-luyen',
    selectedDhKnowledge: null,
    selectedDhPractice: DH_PRACTICE_LESSONS[0].id,
    selectedCdLesson: null,
    selectedTcLesson: null,
    lessonTab: 'summary',
    lessonSearch: '',
    fcCategory: 'all',
    fcIndex: 0,
    fcFlipped: false,
    fcOrder: null,
    attQuery: '',
    fbSubmitted: false,
    rememberedCards: (() => {
      try { return JSON.parse(localStorage.getItem('poliq_lesson_fc_remembered') || '[]'); } catch { return []; }
    })()
  };

  function saveRememberedCards() {
    try { localStorage.setItem('poliq_lesson_fc_remembered', JSON.stringify(pState.rememberedCards)); } catch {}
  }

  function ensureData(type, rerender) {
    if (type === 'lessons' && !cache.lessons && !cache.lessonsLoading) {
      cache.lessonsLoading = true;
      fetch('data/lessons_data.json').then(r => r.json()).then(d => {
        cache.lessons = d;
        cache.lessonsLoading = false;
        rerender();
      }).catch(() => { cache.lessonsLoading = false; });
    }
    if (type === 'practice' && !cache.practice && !cache.practiceLoading) {
      cache.practiceLoading = true;
      fetch('data/practice_chapters.json').then(r => r.json()).then(d => {
        cache.practice = d;
        cache.practiceLoading = false;
        rerender();
      }).catch(() => { cache.practiceLoading = false; });
    }
    if (type === 'attendance' && !cache.attendance && !cache.attendanceLoading) {
      cache.attendanceLoading = true;
      fetch('data/attendance_classes.json').then(r => r.json()).then(d => {
        cache.attendance = d;
        cache.attendanceLoading = false;
        rerender();
      }).catch(() => { cache.attendanceLoading = false; });
    }
  }

  function renderGreetingBar(ctx) {
    const { store, renderAvatarHtml, svgIcon } = ctx;
    const p = store.profile;
    const name = p.fullName || 'Sinh viên';
    const meta = [p.faculty, p.className].filter(Boolean).join(' • ') || 'Chưa cập nhật Khoa & Lớp';
    const soundOn = store.settings.soundEnabled;
    return `
      <div class="greeting-row" style="justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
          ${renderAvatarHtml(p.avatarDataUrl, name, 46)}
          <div style="min-width:0;flex:1;">
            <div class="h-title" style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              Xin chào, ${ctx.esc(name)}
            </div>
            <div style="font-size:12.5px;color:var(--on-surface-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${ctx.esc(meta)}
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
          <button class="icon-btn ${soundOn ? 'active' : ''}" id="poliq-audio-toggle" title="${soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}">
            ${svgIcon(soundOn ? 'volumeOn' : 'volumeOff', 22)}
          </button>
          <img src="assets/img/poliq_logo.png?v=3.2.4" alt="POLIQ Logo" style="height:38px;width:auto;object-fit:contain;flex-shrink:0;" />
        </div>
      </div>
    `;
  }

  function renderHomeHubHtml(ctx) {
    const { store, stats, renderMasteryRingSvg, svgIcon } = ctx;
    const g = store.gamification || { totalXp: 0, dailyStreak: 1 };
    const masteryRatio = stats.totalQuestions > 0 ? stats.masteredCount / stats.totalQuestions : 0;
    const level = Math.floor((g.totalXp || 0) / 250) + 1;
    const rankTitle = stats.masteredCount >= 240
      ? 'Bậc thầy Triết học'
      : stats.masteredCount >= 120
        ? 'Chiến binh Biện chứng'
        : stats.masteredCount >= 40
          ? 'Học giả Duy vật'
          : 'Tân binh Ôn thi';

    return `
      <div class="page-container">
        ${renderGreetingBar(ctx)}

        <div class="hero-banner">
          <div class="hero-banner-inner">
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                <span class="pill" style="background:var(--lavender);color:var(--indigo);">WEBSITE</span>
              </div>
              <h2 class="h-display" style="font-size:25px;color:var(--title-red);margin-bottom:6px;">POLIQ: Lý luận chính trị - Quảng Ninh</h2>
              <div style="font-size:13.5px;font-weight:600;color:var(--indigo);margin-bottom:14px;line-height:1.55;">
                Thấm nhuần lý luận • Vững bước tương lai<br/>
                Tri thức lý luận - Bản lĩnh Đất Mỏ
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:10px;">
                <button class="btn btn-primary" id="poliq-go-exam" style="border-radius:999px;padding:10px 18px;font-size:13.5px;">
                  Hỗ trợ ôn thi cuối kì ${svgIcon('arrowRight', 16)}
                </button>
                <button class="btn btn-outline" id="poliq-go-dh" style="border-radius:999px;padding:10px 18px;font-size:13.5px;background:var(--surface);">
                  Đại học • Triết học Mác - Lênin
                </button>
              </div>
            </div>
            <img src="assets/img/poliq_logo.png?v=3.2.1" alt="POLIQ Logo" style="width:165px;max-width:100%;height:auto;object-fit:contain;flex-shrink:0;" />
          </div>
        </div>

        <div class="section-header-row" style="margin-top:6px;">
          <div>
            <h2 class="h-title" style="font-size:21px;">Các chức năng chính của POLIQ</h2>
            <p style="margin:2px 0 0;font-size:13px;color:var(--on-surface-muted);">Chọn hệ đào tạo bạn đang theo học để mở không gian học tập riêng</p>
          </div>
          <span class="pill" style="background:var(--primary-container);color:var(--on-primary-container);">3 hệ đào tạo</span>
        </div>

        <div class="poliq-track-grid">
          <div class="card poliq-track-card" data-nav-track="dai-hoc" style="--track-accent:#B91C1C;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <div class="poliq-track-icon">${svgIcon('bank', 22)}</div>
                <span class="pill" style="background:#FEE2E2;color:#991B1B;">5 phân hệ</span>
              </div>
              <h3 class="h-title" style="margin:0 0 6px;font-size:16.5px;color:#991B1B;">Đại học - Triết học Mác - Lênin</h3>
              <p style="margin:0;font-size:13px;color:var(--on-surface-muted);line-height:1.5;">
                Hệ thống bài giảng 3 chương, 450 câu rèn luyện, điểm danh, ôn thi cuối kì (300 câu + tự luận) và góp ý.
              </p>
              <div class="poliq-chip-row">
                <span class="poliq-mini-chip">Góc tri thức</span>
                <span class="poliq-mini-chip">Rèn luyện</span>
                <span class="poliq-mini-chip">Ôn thi cuối kì</span>
              </div>
            </div>
            <button type="button" class="btn" style="background:#B91C1C;color:#fff;width:100%;border-radius:12px;margin-top:4px;">
              Vào học Đại học ${svgIcon('arrowRight', 15)}
            </button>
          </div>

          <div class="card poliq-track-card" data-nav-track="cao-dang" style="--track-accent:#1D4ED8;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <div class="poliq-track-icon">${svgIcon('essay', 22)}</div>
                <span class="pill" style="background:#DBEAFE;color:#1E40AF;">10 bài học</span>
              </div>
              <h3 class="h-title" style="margin:0 0 6px;font-size:16.5px;color:#1E40AF;">Cao đẳng - Giáo dục chính trị</h3>
              <p style="margin:0;font-size:13px;color:var(--on-surface-muted);line-height:1.5;">
                Cao đẳng - Góc tri thức gồm Bài mở đầu và Bài 1 đến Bài 9 với tóm tắt, flashcards và liên hệ thực tiễn.
              </p>
              <div class="poliq-chip-row">
                <span class="poliq-mini-chip">Bài mở đầu</span>
                <span class="poliq-mini-chip">Bài 1 – 9</span>
                <span class="poliq-mini-chip">Flashcards</span>
              </div>
            </div>
            <button type="button" class="btn" style="background:#1D4ED8;color:#fff;width:100%;border-radius:12px;margin-top:4px;">
              Vào học Cao đẳng ${svgIcon('arrowRight', 15)}
            </button>
          </div>

          <div class="card poliq-track-card" data-nav-track="trung-cap" style="--track-accent:#059669;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <div class="poliq-track-icon">${svgIcon('star', 22)}</div>
                <span class="pill" style="background:#D1FAE5;color:#065F46;">6 bài học</span>
              </div>
              <h3 class="h-title" style="margin:0 0 6px;font-size:16.5px;color:#065F46;">Trung cấp - Giáo dục chính trị</h3>
              <p style="margin:0;font-size:13px;color:var(--on-surface-muted);line-height:1.5;">
                Trung cấp - Góc tri thức gồm Bài mở đầu và Bài 1 đến Bài 5 giúp nắm chắc kiến thức chính trị nền tảng.
              </p>
              <div class="poliq-chip-row">
                <span class="poliq-mini-chip">Bài mở đầu</span>
                <span class="poliq-mini-chip">Bài 1 – 5</span>
                <span class="poliq-mini-chip">Thực tiễn</span>
              </div>
            </div>
            <button type="button" class="btn" style="background:#059669;color:#fff;width:100%;border-radius:12px;margin-top:4px;">
              Vào học Trung cấp ${svgIcon('arrowRight', 15)}
            </button>
          </div>
        </div>

        <div class="section-header-row" style="margin-top:8px;">
          <div>
            <h2 class="h-title" style="font-size:19px;">Cấu trúc Giáo trình Triết học Mác - Lênin</h2>
            <p style="margin:2px 0 0;font-size:13px;color:var(--on-surface-muted);">In và nộp lưu chiểu tháng 6/2026 • NXB Chính trị quốc gia Sự thật</p>
          </div>
          <span class="pill" style="background:var(--primary-container);color:var(--on-primary-container);">Giáo trình chuẩn</span>
        </div>

        <div class="card">
          <div class="poliq-textbook-showcase">
            <div class="poliq-book-left">
              <div class="poliq-book-frame">
                <img src="assets/img/giao_trinh_triet_2026.jpg" alt="Giáo trình Triết học Mác - Lênin (Bìa trước)" class="poliq-book-cover" />
              </div>
              <div class="poliq-book-frame">
                <img src="assets/img/giao_trinh_triet_2026_back.jpg" alt="Giáo trình Triết học Mác - Lênin (Bìa sau)" class="poliq-book-cover" />
              </div>
            </div>

            <div>
              <h3 class="h-title" style="margin:0 0 10px;font-size:16.5px;color:var(--title-red);">Cấu trúc nội dung chính</h3>
              <div class="poliq-toc-list">
                <div class="poliq-toc-block">
                  <div class="poliq-toc-title">
                    <span>📖 Lời giới thiệu</span>
                    <span class="pill mono" style="background:var(--surface-variant);color:var(--on-surface-muted);white-space:nowrap;flex-shrink:0;">tr. 7</span>
                  </div>
                </div>

                <div class="poliq-toc-block" style="border-left:4px solid #B91C1C;">
                  <div class="poliq-toc-title">
                    <span>🏷️ Chương 1: Khái luận về triết học và triết học Mác - Lênin</span>
                    <span class="pill mono" style="background:#FEE2E2;color:#991B1B;white-space:nowrap;flex-shrink:0;">tr. 11</span>
                  </div>
                  <ul class="poliq-toc-sublist">
                    <li>🔹 I. Triết học và vấn đề cơ bản của triết học <span class="mono">(tr. 12)</span></li>
                    <li>🔹 II. Triết học Mác - Lênin và vai trò của triết học Mác - Lênin trong đời sống xã hội <span class="mono">(tr. 44)</span></li>
                    <li>🔹 Câu hỏi ôn tập <span class="mono">(tr. 105)</span></li>
                  </ul>
                </div>

                <div class="poliq-toc-block" style="border-left:4px solid #1D4ED8;">
                  <div class="poliq-toc-title">
                    <span>⚙️ Chương 2: Chủ nghĩa duy vật biện chứng</span>
                    <span class="pill mono" style="background:#DBEAFE;color:#1E40AF;white-space:nowrap;flex-shrink:0;">tr. 106</span>
                  </div>
                  <ul class="poliq-toc-sublist">
                    <li>🔹 I. Vật chất và ý thức <span class="mono">(tr. 107)</span></li>
                    <li>🔹 II. Phép biện chứng duy vật <span class="mono">(tr. 164)</span></li>
                    <li>🔹 III. Lý luận nhận thức <span class="mono">(tr. 231)</span></li>
                  </ul>
                </div>

                <div class="poliq-toc-block" style="border-left:4px solid #059669;">
                  <div class="poliq-toc-title">
                    <span>🏛️ Chương 3: Chủ nghĩa duy vật lịch sử</span>
                    <span class="pill mono" style="background:#D1FAE5;color:#065F46;white-space:nowrap;flex-shrink:0;">tr. 257</span>
                  </div>
                  <ul class="poliq-toc-sublist">
                    <li>🔹 I. Học thuyết hình thái kinh tế - xã hội <span class="mono">(tr. 260)</span></li>
                    <li>🔹 II. Giai cấp và dân tộc <span class="mono">(tr. 299)</span></li>
                    <li>🔹 III. Nhà nước và cách mạng xã hội <span class="mono">(tr. 350)</span></li>
                    <li>🔹 IV. Ý thức xã hội <span class="mono">(tr. 385)</span></li>
                    <li>🔹 V. Triết học về con người <span class="mono">(tr. 410)</span></li>
                    <li>🔹 Câu hỏi ôn tập <span class="mono">(tr. 453)</span></li>
                  </ul>
                </div>

                <div class="poliq-toc-block">
                  <div class="poliq-toc-title">
                    <span>📚 Tài liệu tham khảo</span>
                    <span class="pill mono" style="background:var(--surface-variant);color:var(--on-surface-muted);white-space:nowrap;flex-shrink:0;">tr. 454</span>
                  </div>
                </div>
              </div>

              <h3 class="h-title" style="margin:16px 0 8px;font-size:15.5px;color:var(--primary);">Giá trị đối với sinh viên</h3>
              <div class="poliq-value-card" style="display:grid;gap:8px;">
                <div>🎯 Cung cấp căn cứ lý luận chuẩn xác để học tập và ôn luyện.</div>
                <div>🧠 Rèn luyện phương pháp luận duy vật biện chứng để tư duy khoa học, nhìn nhận đa chiều và vận dụng giải quyết các vấn đề thực tiễn.</div>
              </div>
            </div>
          </div>
        </div>
        ${renderDailyQuoteBanner(ctx)}
      </div>
    `;
  }

  function renderLessonExplorerHtml(ctx, { title, subtitle, badgeText, lessons, activeId }) {
    ensureData('lessons', ctx.rerender);
    if (!cache.lessons) {
      return `<div class="card" style="text-align:center;padding:42px;">Đang tải nội dung bài học...</div>`;
    }

    const groups = [];
    lessons.forEach(l => {
      let g = groups.find(x => x.name === l.group);
      if (!g) { g = { name: l.group, items: [] }; groups.push(g); }
      g.items.push(l);
    });

    // State 1: No lesson selected yet -> Show list of Chương... Phần... / Bài học
    const activeIdx = activeId ? lessons.findIndex(l => l.id === activeId) : -1;
    if (activeIdx === -1) {
      return `
        <div class="poliq-section-hero">
          <div>
            <span class="pill" style="background:var(--primary);color:var(--on-primary);margin-bottom:8px;">${badgeText}</span>
            <h2 class="h-title" style="margin:2px 0 4px;font-size:21px;color:var(--primary);">${title}</h2>
            <p style="margin:0;font-size:13px;color:var(--on-surface-muted);">${subtitle} Nhấn vào từng mục bên dưới để mở nội dung.</p>
          </div>
          <span class="pill mono" style="background:var(--surface);color:var(--primary);border:1px solid var(--outline);">${lessons.length} bài học</span>
        </div>

        <div class="card" style="padding:12px;">
          <input type="search" id="poliq-lesson-search" class="input-box" value="${ctx.esc(pState.lessonSearch)}" placeholder="🔍 Tìm nhanh Chương, Phần hoặc Bài học..." />
        </div>

        ${groups.map(g => {
          const items = g.items.filter(it => `${it.title} ${it.subtitle}`.toLowerCase().includes(pState.lessonSearch.toLowerCase()));
          if (!items.length) return '';
          return `
            <div class="poliq-lesson-group">
              <div class="poliq-lesson-group-head">
                <h3 class="h-title" style="margin:0;font-size:15.5px;color:var(--primary);">${g.name}</h3>
                <span class="pill mono" style="background:var(--primary-container);color:var(--on-primary-container);">${items.length} mục</span>
              </div>
              <div class="poliq-lesson-grid">
                ${items.map(item => `
                  <button type="button" class="poliq-lesson-card" data-poliq-lesson="${item.id}">
                    <span class="poliq-lesson-badge">${item.num}</span>
                    <span style="flex:1;min-width:0;">
                      <span style="display:block;font-weight:700;font-size:14.5px;color:var(--on-surface);margin-bottom:2px;">${item.title}</span>
                      <span style="display:block;font-size:12.5px;color:var(--on-surface-muted);line-height:1.4;">${item.subtitle}</span>
                    </span>
                    <span class="poliq-lesson-open-pill">Mở bài →</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      `;
    }

    // State 2: User clicked a Chương... Phần... -> Show detail view with Back button
    const current = lessons[activeIdx];
    const content = cache.lessons[current.id] || null;
    if (content && (!pState.fcOrder || pState.fcOrderLessonId !== current.id)) {
      pState.fcOrder = [...(content.flashcards || [])];
      pState.fcOrderLessonId = current.id;
      pState.fcCategory = 'all';
      pState.fcIndex = 0;
      pState.fcFlipped = false;
    }

    const cards = (pState.fcOrder || []).filter(c =>
      pState.fcCategory === 'all' || String(c.category) === String(pState.fcCategory) || c.categoryName === pState.fcCategory
    );
    const safeIdx = Math.min(pState.fcIndex, Math.max(0, cards.length - 1));
    const activeCard = cards[safeIdx];
    const categories = [];
    if (content && content.flashcards) {
      content.flashcards.forEach(c => {
        if (c.categoryName && !categories.some(x => x.name === c.categoryName)) {
          categories.push({ id: c.category ?? c.categoryName, name: c.categoryName });
        }
      });
    }

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <button type="button" class="btn btn-outline" id="poliq-back-lessons" style="background:var(--surface);padding:8px 14px;min-height:38px;font-size:13px;">
          ← Quay lại danh sách
        </button>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" class="btn btn-outline" id="poliq-prev-lesson" ${activeIdx === 0 ? 'disabled style="opacity:0.45;"' : ''} style="background:var(--surface);padding:8px 14px;min-height:38px;font-size:12.5px;">← Bài trước</button>
          <button type="button" class="btn btn-outline" id="poliq-next-lesson" ${activeIdx === lessons.length - 1 ? 'disabled style="opacity:0.45;"' : ''} style="background:var(--surface);padding:8px 14px;min-height:38px;font-size:12.5px;">Bài tiếp →</button>
        </div>
      </div>

      <section class="lesson-stage">
        <div class="lesson-stage-header">
          <div style="min-width:0;flex:1;">
            <span class="pill" style="background:var(--primary-container);color:var(--on-primary-container);margin-bottom:6px;">${current.group}</span>
            <div class="h-title" style="font-size:18px;color:var(--primary);">${current.title}</div>
            <div style="font-size:13px;color:var(--on-surface-muted);">${current.subtitle}</div>
            ${ctx.route === 'dai-hoc' ? `
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
                <span class="pill" style="background:var(--surface-variant);color:var(--on-surface);font-size:12px;">
                  <i class="fa-solid fa-landmark" style="color:var(--primary);"></i> Trường Đại học Hạ Long
                </span>
                <span class="pill" style="background:#FEF3C7;color:#92400E;font-size:12px;">
                  <i class="fa-solid fa-chalkboard-user"></i> Giảng viên hướng dẫn: Vũ Thị Thanh Thanh - Khoa Khoa học cơ bản
                </span>
              </div>
            ` : ''}
          </div>
          <span class="poliq-lesson-badge">${current.num}</span>
        </div>

        ${content ? `
          <div style="padding:14px 20px;border-bottom:1px solid var(--outline);background:var(--surface-variant);">
            <div class="poliq-subtabs">
              <button class="poliq-subtab ${pState.lessonTab === 'summary' ? 'active' : ''}" data-poliq-ltab="summary"><i class="fa-solid fa-book-open"></i> Tóm tắt kiến thức</button>
              <button class="poliq-subtab ${pState.lessonTab === 'flashcards' ? 'active' : ''}" data-poliq-ltab="flashcards"><i class="fa-solid fa-clone"></i> Flashcards (${content.flashcards.length})</button>
              <button class="poliq-subtab ${pState.lessonTab === 'practical' ? 'active' : ''}" data-poliq-ltab="practical"><i class="fa-solid fa-lightbulb"></i> Liên hệ thực tiễn</button>
            </div>
          </div>

          ${pState.lessonTab === 'summary' ? `<div class="lesson-rich-content">${content.summaryHtml}</div>` : ''}
          ${pState.lessonTab === 'practical' ? `<div class="lesson-rich-content">${content.practicalHtml}</div>` : ''}
          ${pState.lessonTab === 'flashcards' ? `
            <div style="padding:22px;display:flex;flex-direction:column;gap:16px;background:var(--bg);">
              ${categories.length ? `
                <div class="poliq-subtabs">
                  <button class="poliq-subtab ${pState.fcCategory === 'all' ? 'active' : ''}" data-poliq-fcat="all"><i class="fa-solid fa-layer-group"></i> Tất cả (${content.flashcards.length})</button>
                  ${categories.map((c, idx) => {
                    const palette = ctx.route === 'cao-dang'
                      ? ['#1D4ED8', '#2563EB', '#D97706', '#7C3AED', '#DC2626']
                      : ['#2563EB', '#059669', '#D97706', '#7C3AED', '#DC2626'];
                    const col = palette[idx % palette.length];
                    const isAct = String(pState.fcCategory) === String(c.id);
                    return `<button class="poliq-subtab ${isAct ? 'active' : ''}" data-poliq-fcat="${ctx.esc(String(c.id))}" style="${isAct ? `background:${col};border-color:${col};color:#fff;` : `border-color:${col}44;color:${col};`}"><i class="fa-solid fa-tag"></i> ${ctx.esc(c.name)}</button>`;
                  }).join('')}
                </div>
              ` : ''}

              ${activeCard ? (() => {
                const cardKey = `${current.id}:${activeCard.id ?? safeIdx}`;
                const isRemembered = pState.rememberedCards.includes(cardKey);
                const remInLesson = (content.flashcards || []).filter((fc, idx) => pState.rememberedCards.includes(`${current.id}:${fc.id ?? idx}`)).length;
                return `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <span class="pill" style="background:#DBEAFE;color:#1E40AF;"><i class="fa-solid fa-bookmark"></i> ${ctx.esc(activeCard.categoryName || 'Thuật ngữ')}</span>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="pill mono" style="background:rgba(0,196,125,0.14);color:var(--emerald-dark);font-size:11.5px;">Đã thuộc ${remInLesson}/${content.flashcards.length}</span>
                    <span class="mono" style="font-size:12.5px;color:var(--on-surface-muted);font-weight:700;">Thẻ ${safeIdx + 1} / ${cards.length}</span>
                  </div>
                </div>
                <div style="height:7px;background:var(--surface-variant);border-radius:999px;overflow:hidden;">
                  <div style="height:100%;width:${Math.round(((safeIdx + 1) * 100) / cards.length)}%;background:${ctx.route === 'cao-dang' ? 'linear-gradient(90deg,#1E40AF,#2563EB,#60A5FA)' : 'linear-gradient(90deg,#2563EB,#059669,#D97706)'};transition:width 0.25s ease;"></div>
                </div>

                <div class="essay-flashcard ${pState.fcFlipped ? 'flipped' : ''}" id="poliq-fc-card" style="border-top:4px solid ${pState.fcFlipped ? '#D97706' : '#2563EB'};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span class="pill" style="background:${pState.fcFlipped ? '#FEF3C7' : '#DBEAFE'};color:${pState.fcFlipped ? '#B45309' : '#1D4ED8'};">
                      <i class="fa-solid ${pState.fcFlipped ? 'fa-lightbulb' : 'fa-circle-question'}"></i>
                      ${pState.fcFlipped ? 'Giải nghĩa chuẩn' : 'Thuật ngữ trọng tâm'}
                    </span>
                    <div style="display:flex;align-items:center;gap:6px;">
                      ${isRemembered ? `<span class="pill" style="background:rgba(0,196,125,0.16);color:var(--emerald-dark);"><i class="fa-solid fa-check"></i> Đã nhớ</span>` : ''}
                      <span class="pill mono" style="background:var(--surface-variant);color:var(--on-surface-muted);font-size:11.5px;">${ctx.esc(activeCard.page || 'Giáo trình')}</span>
                    </div>
                  </div>
                  <div class="essay-flashcard-text" style="font-size:${pState.fcFlipped ? '15.5px' : '19px'};font-weight:${pState.fcFlipped ? '600' : '800'};color:${pState.fcFlipped ? 'var(--on-surface)' : '#1E3A8A'};">
                    ${ctx.esc(pState.fcFlipped ? activeCard.definition : activeCard.term)}
                  </div>
                  <div style="font-size:12px;color:var(--on-surface-muted);text-align:center;">
                    <i class="fa-solid fa-rotate"></i> Chạm vào thẻ để ${pState.fcFlipped ? 'quay lại thuật ngữ' : 'lật xem giải nghĩa'}
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                  <button class="btn btn-outline" id="poliq-fc-prev" style="background:var(--surface);"><i class="fa-solid fa-arrow-left"></i> Thẻ trước</button>
                  <button class="btn btn-outline" id="poliq-fc-next" style="background:var(--surface);">Thẻ tiếp <i class="fa-solid fa-arrow-right"></i></button>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                  <button class="btn ${isRemembered ? 'btn-outline' : 'btn-primary'}" id="poliq-fc-remember" data-fc-key="${ctx.esc(cardKey)}" style="${isRemembered ? 'background:var(--surface);' : ''}">
                    <i class="fa-solid ${isRemembered ? 'fa-rotate-left' : 'fa-check'}"></i> ${isRemembered ? 'Đánh dấu chưa nhớ' : 'Đã thuộc thẻ này'}
                  </button>
                  <button class="btn" id="poliq-fc-flip" style="background:#2563EB;color:#fff;"><i class="fa-solid fa-rotate"></i> ${pState.fcFlipped ? 'Đóng về thuật ngữ' : 'Lật thẻ'}</button>
                  <button class="btn" id="poliq-fc-shuffle" style="background:${ctx.route === 'cao-dang' ? '#1D4ED8' : '#059669'};color:#fff;"><i class="fa-solid fa-shuffle"></i> Xáo trộn thẻ</button>
                </div>
              `; })() : '<p style="text-align:center;color:var(--on-surface-muted);">Chưa có thẻ ghi nhớ.</p>'}
            </div>
          ` : ''}
        ` : `
          <div style="padding:52px 24px;text-align:center;">
            <h3 style="margin:0 0 8px;">${current.title}</h3>
            <p style="margin:0;color:var(--on-surface-muted);font-size:13.5px;">Nội dung bài học này hiện đang được biên soạn và cập nhật. Vui lòng quay lại danh sách để chọn bài học khác.</p>
          </div>
        `}
      </section>
    `;
  }

  function renderPracticeHtml(ctx) {
    ensureData('practice', ctx.rerender);
    if (!cache.practice) {
      return `<div class="card" style="text-align:center;padding:42px;">Đang tải bộ đề rèn luyện theo chương...</div>`;
    }
    const activeChap = DH_PRACTICE_LESSONS.find(c => c.id === pState.selectedDhPractice) || DH_PRACTICE_LESSONS[0];
    const exams = cache.practice[activeChap.id] || [];

    return `
      <div class="poliq-section-hero">
        <div>
          <span class="pill" style="background:var(--primary);color:var(--on-primary);margin-bottom:8px;">Đại học • Triết học Mác - Lênin</span>
          <h2 class="h-title" style="margin:2px 0 4px;font-size:21px;color:var(--primary);">Góc rèn luyện Triết học</h2>
          <p style="margin:0;font-size:13px;color:var(--on-surface-muted);">Luyện tập 450 câu hỏi trắc nghiệm chuyên sâu theo từng chương trên Quiz Arena.</p>
        </div>
        <span class="pill mono" style="background:var(--surface);color:var(--primary);border:1px solid var(--outline);">450 câu • 3 chương</span>
      </div>

      <div class="poliq-subtabs">
        ${DH_PRACTICE_LESSONS.map(c => `
          <button class="poliq-subtab ${c.id === activeChap.id ? 'active' : ''}" data-poliq-pchap="${c.id}">${c.title}</button>
        `).join('')}
      </div>

      <div class="poliq-track-grid">
        ${exams.map((exam, idx) => `
          <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span class="pill" style="background:var(--primary-container);color:var(--on-primary-container);">${ctx.esc(exam.code || `Đề số ${idx + 1}`)}</span>
                <span class="mono" style="font-size:12px;color:var(--on-surface-muted);">${(exam.questions || []).length} câu</span>
              </div>
              <h4 style="margin:0 0 6px;font-size:15px;">${ctx.esc(exam.title)}</h4>
              <p style="margin:0;font-size:12.5px;color:var(--on-surface-muted);line-height:1.45;">${ctx.esc(exam.citation || exam.pages || exam.summary || '')}</p>
            </div>
            <button class="btn btn-primary" data-poliq-start-exam="${idx}" style="width:100%;">▶ Bắt đầu luyện tập</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderAttendanceHtml(ctx) {
    ensureData('attendance', ctx.rerender);
    if (!cache.attendance) {
      return `<div class="card" style="text-align:center;padding:42px;">Đang tải danh sách lớp điểm danh...</div>`;
    }
    const filtered = cache.attendance.filter(c =>
      `${c.name} ${c.classSection} ${c.classCode} ${c.schedule}`.toLowerCase().includes(pState.attQuery.toLowerCase())
    );
    return `
      <div class="poliq-section-hero">
        <div>
          <span class="pill" style="background:var(--primary);color:var(--on-primary);margin-bottom:8px;">Đại học • Triết học Mác - Lênin</span>
          <h2 class="h-title" style="margin:2px 0 4px;font-size:21px;color:var(--primary);">Góc điểm danh</h2>
          <p style="margin:0;font-size:13px;color:var(--on-surface-muted);">Tra cứu lịch học và bảng chuyên cần các lớp học phần (2026 - 2027).</p>
        </div>
        <span class="pill mono" style="background:var(--surface);color:var(--primary);border:1px solid var(--outline);">${cache.attendance.length} lớp học phần</span>
      </div>

      <div class="card" style="padding:12px;">
        <input type="search" id="poliq-att-search" class="input-box" value="${ctx.esc(pState.attQuery)}" placeholder="Tìm theo tên lớp, mã học phần hoặc lịch học..." />
      </div>

      <div class="grid-2">
        ${filtered.map(c => `
          <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                <span class="pill mono" style="background:var(--primary-container);color:var(--on-primary-container);">${ctx.esc(c.classCode)}</span>
                <span class="pill" style="background:rgba(0,196,125,0.14);color:var(--emerald-dark);">${ctx.esc(c.schedule)}</span>
              </div>
              <h4 style="margin:0 0 4px;font-size:15px;">${ctx.esc(c.classSection)}</h4>
              <p style="margin:0;font-size:12.5px;color:var(--on-surface-muted);">${ctx.esc(c.name)}</p>
            </div>
            <a class="btn btn-primary" href="${ctx.esc(c.sheetUrl || c.embedUrl)}" target="_blank" rel="noopener" style="width:100%;text-decoration:none;">
              Mở bảng chuyên cần →
            </a>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderFeedbackHtml() {
    return `
      <div class="poliq-section-hero">
        <div>
          <span class="pill" style="background:var(--primary);color:var(--on-primary);margin-bottom:8px;">Đại học • Triết học Mác - Lênin</span>
          <h2 class="h-title" style="margin:2px 0 4px;font-size:21px;color:var(--primary);">Góc Góp ý</h2>
          <p style="margin:0;font-size:13px;color:var(--on-surface-muted);">Đóng góp ý kiến về bài giảng, câu hỏi và trải nghiệm sử dụng POLIQ.</p>
        </div>
        <a class="btn btn-outline" href="${FEEDBACK_FORM_URL}" target="_blank" rel="noopener" style="background:var(--surface);text-decoration:none;">Biểu mẫu trực tuyến ↗</a>
      </div>

      <div class="card">
        ${pState.fbSubmitted ? `
          <div style="text-align:center;padding:28px 16px;">
            <h3 style="margin:0 0 8px;color:var(--emerald-dark);">Cảm ơn bạn đã đóng góp ý kiến!</h3>
            <p style="margin:0 0 16px;font-size:13.5px;color:var(--on-surface-muted);">Phản hồi của bạn đã được ghi nhận.</p>
            <button class="btn btn-primary" id="poliq-fb-again">Gửi góp ý khác</button>
          </div>
        ` : `
          <form id="poliq-fb-form" style="display:grid;gap:14px;">
            <div class="field-group">
              <label class="field-label" for="poliq-fb-type">Chủ đề góp ý</label>
              <select class="input-box" id="poliq-fb-type">
                <option value="content">Nội dung bài giảng / Câu hỏi</option>
                <option value="bug">Báo lỗi giao diện / Chức năng</option>
                <option value="feature">Đề xuất tính năng mới</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="poliq-fb-contact">Liên hệ (không bắt buộc)</label>
              <input type="text" class="input-box" id="poliq-fb-contact" placeholder="Email hoặc SĐT..." />
            </div>
            <div class="field-group">
              <label class="field-label" for="poliq-fb-msg">Nội dung góp ý *</label>
              <textarea class="input-box" id="poliq-fb-msg" rows="4" required placeholder="Mô tả chi tiết ý kiến của bạn..." style="min-height:110px;resize:vertical;"></textarea>
            </div>
            <div>
              <button type="submit" class="btn btn-primary">Gửi góp ý</button>
            </div>
          </form>
        `}
      </div>
    `;
  }

  function renderDaiHocHtml(ctx) {
    let bodyHtml = '';
    if (pState.dhTab === 'tri-thuc') {
      bodyHtml = renderLessonExplorerHtml(ctx, {
        title: 'Góc tri thức Triết học',
        subtitle: '10 chuyên đề bài giảng tương tác theo 3 chương Giáo trình Triết học Mác - Lênin.',
        badgeText: 'Đại học • Triết học Mác - Lênin',
        lessons: DH_KNOWLEDGE_LESSONS,
        activeId: pState.selectedDhKnowledge
      });
    } else if (pState.dhTab === 'ren-luyen') {
      bodyHtml = renderPracticeHtml(ctx);
    } else if (pState.dhTab === 'diem-danh') {
      bodyHtml = renderAttendanceHtml(ctx);
    } else if (pState.dhTab === 'gop-y') {
      bodyHtml = renderFeedbackHtml();
    } else if (pState.dhTab === 'on-thi') {
      const inner = pState.examTab === 'on-luyen'
        ? ctx.renderExamPractice()
        : (pState.examTab === 'tu-luan' ? ctx.renderExamEssay() : ctx.renderExamStats());
      bodyHtml = `
        <div class="section-header-row" style="margin-bottom:0;">
          <div>
            <span class="pill" style="background:var(--primary-container);color:var(--on-primary-container);margin-bottom:6px;">Đại học • Triết học Mác - Lênin</span>
            <h2 class="h-title" style="margin:4px 0 2px;font-size:20px;">Hỗ trợ ôn thi cuối kì</h2>
            <p style="margin:0;font-size:13px;color:var(--on-surface-muted);">Trọn bộ Ôn luyện (300 câu), Tự luận (8 vấn đề &amp; thẻ ghi nhớ) và Tiến độ ôn tập.</p>
          </div>
        </div>
        <div class="poliq-subtabs">
          <button class="poliq-subtab ${pState.examTab === 'on-luyen' ? 'active' : ''}" data-poliq-etab="on-luyen">Ôn luyện (300 câu)</button>
          <button class="poliq-subtab ${pState.examTab === 'tu-luan' ? 'active' : ''}" data-poliq-etab="tu-luan">Tự luận (8 vấn đề)</button>
          <button class="poliq-subtab ${pState.examTab === 'tien-do' ? 'active' : ''}" data-poliq-etab="tien-do">Tiến độ</button>
        </div>
        ${inner}
      `;
    }

    return `
      <div class="page-container theme-dai-hoc">
        ${renderGreetingBar(ctx)}
        <div class="poliq-subtabs">
          <button class="poliq-subtab ${pState.dhTab === 'tri-thuc' ? 'active' : ''}" data-poliq-dhtab="tri-thuc">Góc tri thức Triết học</button>
          <button class="poliq-subtab ${pState.dhTab === 'ren-luyen' ? 'active' : ''}" data-poliq-dhtab="ren-luyen">Góc rèn luyện Triết học</button>
          <button class="poliq-subtab ${pState.dhTab === 'diem-danh' ? 'active' : ''}" data-poliq-dhtab="diem-danh">Góc điểm danh</button>
          <button class="poliq-subtab ${pState.dhTab === 'on-thi' ? 'active' : ''}" data-poliq-dhtab="on-thi">Hỗ trợ ôn thi cuối kì</button>
          <button class="poliq-subtab ${pState.dhTab === 'gop-y' ? 'active' : ''}" data-poliq-dhtab="gop-y">Góc Góp ý</button>
        </div>
        ${bodyHtml}
        ${pState.dhTab !== 'on-thi' ? renderDailyQuoteBanner(ctx) : ''}
      </div>
    `;
  }

  function renderCaoDangHtml(ctx) {
    return `
      <div class="page-container theme-cao-dang">
        ${renderGreetingBar(ctx)}
        ${renderLessonExplorerHtml(ctx, {
          title: 'Cao đẳng - Góc tri thức',
          subtitle: 'Học phần Giáo dục chính trị trình độ Cao đẳng (Bài mở đầu và Bài 1 đến Bài 9).',
          badgeText: 'Cao đẳng • Giáo dục chính trị',
          lessons: CD_LESSONS,
          activeId: pState.selectedCdLesson
        })}
        ${renderDailyQuoteBanner(ctx)}
      </div>
    `;
  }

  function renderTrungCapHtml(ctx) {
    return `
      <div class="page-container theme-trung-cap">
        ${renderGreetingBar(ctx)}
        ${renderLessonExplorerHtml(ctx, {
          title: 'Trung cấp - Góc tri thức',
          subtitle: 'Học phần Giáo dục chính trị trình độ Trung cấp (Bài mở đầu và Bài 1 đến Bài 5).',
          badgeText: 'Trung cấp • Giáo dục chính trị',
          lessons: TC_LESSONS,
          activeId: pState.selectedTcLesson
        })}
        ${renderDailyQuoteBanner(ctx)}
      </div>
    `;
  }

  function bindEvents(ctx) {
    document.getElementById('poliq-audio-toggle')?.addEventListener('click', () => {
      ctx.store.settings.soundEnabled = !ctx.store.settings.soundEnabled;
      ctx.saveStore();
      ctx.rerender();
    });

    document.getElementById('poliq-go-exam')?.addEventListener('click', () => {
      pState.dhTab = 'on-thi';
      ctx.navigate('dai-hoc');
    });
    document.getElementById('poliq-go-dh')?.addEventListener('click', () => {
      pState.dhTab = 'tri-thuc';
      ctx.navigate('dai-hoc');
    });
    document.querySelectorAll('[data-nav-track]').forEach(el => {
      el.addEventListener('click', () => ctx.navigate(el.dataset.navTrack));
    });

    document.querySelectorAll('[data-poliq-dhtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        pState.dhTab = btn.dataset.poliqDhtab;
        ctx.rerender();
      });
    });

    document.querySelectorAll('[data-poliq-etab]').forEach(btn => {
      btn.addEventListener('click', () => {
        pState.examTab = btn.dataset.poliqEtab;
        ctx.rerender();
      });
    });

    document.getElementById('poliq-lesson-search')?.addEventListener('input', (e) => {
      pState.lessonSearch = e.target.value;
      ctx.rerender();
      const inp = document.getElementById('poliq-lesson-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pState.lessonSearch.length, pState.lessonSearch.length); }
    });

    document.querySelectorAll('[data-poliq-lesson]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.poliqLesson;
        if (ctx.route === 'dai-hoc') pState.selectedDhKnowledge = id;
        else if (ctx.route === 'cao-dang') pState.selectedCdLesson = id;
        else if (ctx.route === 'trung-cap') pState.selectedTcLesson = id;
        pState.lessonTab = 'summary';
        ctx.rerender();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.getElementById('poliq-back-lessons')?.addEventListener('click', () => {
      if (ctx.route === 'dai-hoc') pState.selectedDhKnowledge = null;
      else if (ctx.route === 'cao-dang') pState.selectedCdLesson = null;
      else if (ctx.route === 'trung-cap') pState.selectedTcLesson = null;
      ctx.rerender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const activeList = ctx.route === 'cao-dang' ? CD_LESSONS : (ctx.route === 'trung-cap' ? TC_LESSONS : DH_KNOWLEDGE_LESSONS);
    const activeId = ctx.route === 'cao-dang' ? pState.selectedCdLesson : (ctx.route === 'trung-cap' ? pState.selectedTcLesson : pState.selectedDhKnowledge);
    const activeIdx = activeId ? activeList.findIndex(l => l.id === activeId) : -1;

    document.getElementById('poliq-prev-lesson')?.addEventListener('click', () => {
      if (activeIdx > 0) {
        const prevId = activeList[activeIdx - 1].id;
        if (ctx.route === 'cao-dang') pState.selectedCdLesson = prevId;
        else if (ctx.route === 'trung-cap') pState.selectedTcLesson = prevId;
        else pState.selectedDhKnowledge = prevId;
        ctx.rerender();
      }
    });
    document.getElementById('poliq-next-lesson')?.addEventListener('click', () => {
      if (activeIdx >= 0 && activeIdx < activeList.length - 1) {
        const nextId = activeList[activeIdx + 1].id;
        if (ctx.route === 'cao-dang') pState.selectedCdLesson = nextId;
        else if (ctx.route === 'trung-cap') pState.selectedTcLesson = nextId;
        else pState.selectedDhKnowledge = nextId;
        ctx.rerender();
      }
    });

    document.querySelectorAll('[data-poliq-ltab]').forEach(btn => {
      btn.addEventListener('click', () => {
        pState.lessonTab = btn.dataset.poliqLtab;
        ctx.rerender();
      });
    });

    document.querySelectorAll('[data-poliq-fcat]').forEach(btn => {
      btn.addEventListener('click', () => {
        pState.fcCategory = btn.dataset.poliqFcat;
        pState.fcIndex = 0;
        pState.fcFlipped = false;
        ctx.rerender();
      });
    });

    document.getElementById('poliq-fc-card')?.addEventListener('click', () => {
      pState.fcFlipped = !pState.fcFlipped;
      ctx.rerender();
    });
    document.getElementById('poliq-fc-flip')?.addEventListener('click', () => {
      pState.fcFlipped = !pState.fcFlipped;
      ctx.rerender();
    });
    document.getElementById('poliq-fc-prev')?.addEventListener('click', () => {
      pState.fcIndex = Math.max(0, pState.fcIndex - 1);
      pState.fcFlipped = false;
      ctx.rerender();
    });
    document.getElementById('poliq-fc-next')?.addEventListener('click', () => {
      pState.fcIndex = pState.fcIndex + 1;
      pState.fcFlipped = false;
      ctx.rerender();
    });
    document.getElementById('poliq-fc-remember')?.addEventListener('click', (e) => {
      const key = e.currentTarget.dataset.fcKey;
      if (!key) return;
      const idx = pState.rememberedCards.indexOf(key);
      if (idx >= 0) pState.rememberedCards.splice(idx, 1);
      else pState.rememberedCards.push(key);
      saveRememberedCards();
      ctx.rerender();
    });
    document.getElementById('poliq-fc-shuffle')?.addEventListener('click', () => {
      if (pState.fcOrder) {
        for (let i = pState.fcOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pState.fcOrder[i], pState.fcOrder[j]] = [pState.fcOrder[j], pState.fcOrder[i]];
        }
        pState.fcIndex = 0;
        pState.fcFlipped = false;
        ctx.rerender();
      }
    });

    document.querySelectorAll('[data-poliq-pchap]').forEach(btn => {
      btn.addEventListener('click', () => {
        pState.selectedDhPractice = btn.dataset.poliqPchap;
        ctx.rerender();
      });
    });
    document.querySelectorAll('[data-poliq-start-exam]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.poliqStartExam);
        const exams = cache.practice?.[pState.selectedDhPractice] || [];
        const exam = exams[idx];
        if (!exam || !exam.questions) return;
        const mapped = exam.questions.map((q, qIdx) => ({
          id: 90000 + idx * 1000 + qIdx,
          topic: pState.selectedDhPractice === 'dh-prac-1' ? 1 : (pState.selectedDhPractice === 'dh-prac-2' ? 2 : 3),
          question: q.stem || q.question,
          options: q.options,
          correctIndex: q.correct,
          explanation: [q.explain || q.explanation, q.note || q.advice].filter(Boolean).join(' • ')
        }));
        ctx.startCustomQuiz(mapped);
      });
    });

    document.getElementById('poliq-att-search')?.addEventListener('input', (e) => {
      pState.attQuery = e.target.value;
      ctx.rerender();
      const inp = document.getElementById('poliq-att-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pState.attQuery.length, pState.attQuery.length); }
    });

    document.getElementById('poliq-fb-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const list = JSON.parse(localStorage.getItem('poliq_feedbacks') || '[]');
      list.push({
        type: document.getElementById('poliq-fb-type')?.value || 'content',
        contact: document.getElementById('poliq-fb-contact')?.value || '',
        message: document.getElementById('poliq-fb-msg')?.value || '',
        date: new Date().toISOString()
      });
      localStorage.setItem('poliq_feedbacks', JSON.stringify(list));
      pState.fbSubmitted = true;
      ctx.rerender();
    });
    document.getElementById('poliq-fb-again')?.addEventListener('click', () => {
      pState.fbSubmitted = false;
      ctx.rerender();
    });

    if (ctx.route === 'dai-hoc' && pState.dhTab === 'on-thi') {
      if (pState.examTab === 'on-luyen') ctx.bindExamPractice();
      else if (pState.examTab === 'tu-luan') ctx.bindExamEssay();
      else ctx.bindExamStats();
    }
  }

  // Global accordion helpers for extracted lesson HTML
  function setAccordionState(el, open) {
    if (!el) return;
    el.classList.toggle('hidden', !open);
    el.style.display = open ? '' : 'none';
  }
  window.toggleAccordion = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isHidden = el.classList.contains('hidden') || el.style.display === 'none';
    setAccordionState(el, isHidden);
  };
  window.toggleSection = window.toggleAccordion;
  window.toggleSubSection = window.toggleAccordion;
  window.toggleAllAccordions = (open) => {
    document.querySelectorAll('.lesson-rich-content [id^="sub-"], .lesson-rich-content [id^="sec-"], .lesson-rich-content [id^="acc-"], .lesson-rich-content [id^="content-"]').forEach(el => {
      setAccordionState(el, !!open);
    });
  };
  window.toggleAllSections = window.toggleAllAccordions;

  window.POLIQ_MODULES = {
    pState,
    renderHomeHubHtml,
    renderDaiHocHtml,
    renderCaoDangHtml,
    renderTrungCapHtml,
    bindEvents
  };
})();
