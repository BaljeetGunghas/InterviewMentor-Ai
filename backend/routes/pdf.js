const router           = require('express').Router();
const PDFDocument      = require('pdfkit');
const authMiddleware   = require('../middleware/auth');
const InterviewSession = require('../models/InterviewSession');
const SessionFeedback  = require('../models/SessionFeedback');

/* ── constants ───────────────────────────────────────────── */
const ROLE_LABEL = {
  frontend:    'Frontend Developer',
  backend:     'Backend Developer',
  fullstack:   'Full Stack Developer',
  systemdesign:'System Design',
  hr:          'HR & Behavioral',
  dsa:         'Data Structures & Algorithms',
};

/* Light-theme palette — prints cleanly */
const C = {
  /* backgrounds */
  pageBg:      '#FFFFFF',
  headerBg:    '#1E1B4B',   // deep indigo
  cardBg:      '#F8FAFC',
  cardBorder:  '#E2E8F0',
  accentBar:   '#7C3AED',   // violet

  /* text */
  headerText:  '#FFFFFF',
  headingText: '#0F172A',
  bodyText:    '#334155',
  mutedText:   '#64748B',

  /* semantic */
  green:       '#16A34A',
  greenBg:     '#F0FDF4',
  greenBorder: '#BBF7D0',
  amber:       '#D97706',
  amberBg:     '#FFFBEB',
  amberBorder: '#FDE68A',
  cyan:        '#0891B2',
  cyanBg:      '#ECFEFF',
  cyanBorder:  '#A5F3FC',
  red:         '#DC2626',
  violet:      '#7C3AED',
  violetBg:    '#F5F3FF',
  violetBorder:'#DDD6FE',
};

/* ── helpers ─────────────────────────────────────────────── */
function gradeColor(score) {
  if (score >= 85) return '#16A34A';
  if (score >= 60) return '#D97706';
  return '#DC2626';
}
function gradeLetterColor(letter) {
  if (!letter) return C.mutedText;
  if (letter === 'A') return '#16A34A';
  if (letter === 'B') return '#0891B2';
  if (letter === 'C') return '#D97706';
  return '#DC2626';
}
function fmtDuration(secs) {
  if (!secs) return '—';
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

/** Strip markdown + fix every Unicode variant that PDFKit Latin-1 can't handle */
function clean(raw) {
  if (!raw) return '';
  return raw
    // code fences
    .replace(/```[\w]*\n?/g, '\n')
    // inline code
    .replace(/`([^`\n]+)`/g, '$1')
    // bold / italic
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    // markdown headers
    .replace(/^#{1,6}\s+/gm, '')
    // Unicode hyphens → ASCII hyphen (fixes "data?fetching" etc.)
    .replace(/[­‐‑‒–—―−]/g, '-')
    // Unicode quotes
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    // Other common Unicode
    .replace(/…/g, '...')
    .replace(/[•·‣▪]/g, '*')
    .replace(/[→➡]/g, '->')
    .replace(/[←]/g, '<-')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/ /g, ' ')   // non-breaking space
    // remove remaining non-Latin-1
    .replace(/[^\x00-\xFF]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function textH(doc, text, width, size) {
  return doc.fontSize(size).heightOfString(text || ' ', { width });
}

/** Filled rounded rect */
function fillRect(doc, x, y, w, h, r, fill) {
  doc.save().roundedRect(x, y, w, h, r).fill(fill).restore();
}

/** Outlined rounded rect */
function outlineRect(doc, x, y, w, h, r, fill, stroke) {
  doc.save().roundedRect(x, y, w, h, r).fillAndStroke(fill, stroke).restore();
}

/** Horizontal rule */
function hr(doc, x, y, w, color = C.cardBorder) {
  doc.save().moveTo(x, y).lineTo(x + w, y).strokeColor(color).lineWidth(0.5).stroke().restore();
}

/* ── GET /api/pdf/interview/:id ──────────────────────────── */
router.get('/interview/:id', authMiddleware, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const feedbacks = await SessionFeedback.find({ session: session._id, user: req.user._id })
      .select('questionIndex strengths improvements').lean();
    const feedbackMap = Object.fromEntries(feedbacks.map(f => [f.questionIndex, f]));

    const doc = new PDFDocument({ margin: 0, size: 'A4', autoFirstPage: true });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="interview-report-${session._id}.pdf"`);
    doc.pipe(res);

    const PW  = doc.page.width;
    const PH  = doc.page.height;
    const ML  = 44;           // margin left
    const MR  = 44;           // margin right
    const W   = PW - ML - MR; // usable width

    const role      = ROLE_LABEL[session.role] ?? session.role;
    const diff      = session.difficulty.charAt(0).toUpperCase() + session.difficulty.slice(1);
    const score     = session.totalScore ?? (session.avgScore ? Math.round(session.avgScore * 10) : 0);
    const grade     = session.overallGrade ?? '—';
    const scoreCol  = gradeColor(score);
    const gradeCol  = gradeLetterColor(grade);
    const endedDate = session.endedAt
      ? new Date(session.endedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : '—';

    /* ══════════════════════════════════════════════════════════
       HEADER BAND
    ══════════════════════════════════════════════════════════ */
    const HDR_H = 148;
    doc.rect(0, 0, PW, HDR_H).fill(C.headerBg);
    // accent bottom bar
    doc.rect(0, HDR_H - 4, PW, 4).fill(C.accentBar);

    // Brand
    doc.fillColor('#A5B4FC').fontSize(9).font('Helvetica-Bold')
      .text('INTERVIEWMENTOR AI', ML, 28, { lineBreak: false });

    // Title
    doc.fillColor(C.headerText).fontSize(20).font('Helvetica-Bold')
      .text('Interview Performance Report', ML, 46, { lineBreak: false });

    // Subtitle
    doc.fillColor('#CBD5E1').fontSize(10).font('Helvetica')
      .text(`${role}  ·  ${diff} difficulty  ·  ${endedDate}`, ML, 72, { lineBreak: false });

    // Score badge (right side)
    const BX = PW - MR - 90, BY = 20, BW = 90, BH = 110;
    outlineRect(doc, BX, BY, BW, BH, 10, '#FFFFFF14', '#FFFFFF30');

    doc.fillColor(scoreCol).fontSize(34).font('Helvetica-Bold')
      .text(String(score), BX, BY + 18, { width: BW, align: 'center', lineBreak: false });
    doc.fillColor(gradeCol).fontSize(16).font('Helvetica-Bold')
      .text(grade, BX, BY + 58, { width: BW, align: 'center', lineBreak: false });
    doc.fillColor('#94A3B8').fontSize(8).font('Helvetica')
      .text('OVERALL', BX, BY + 80, { width: BW, align: 'center', lineBreak: false });

    /* ══════════════════════════════════════════════════════════
       STATS ROW
    ══════════════════════════════════════════════════════════ */
    const stats = [
      { label: 'QUESTIONS', value: String(session.totalQuestions ?? 5) },
      { label: 'ANSWERED',  value: String(session.answers?.length ?? 0) },
      { label: 'DURATION',  value: fmtDuration(session.duration) },
      { label: 'AVG SCORE', value: session.avgScore ? session.avgScore.toFixed(1) + '/10' : '—' },
    ];

    const SY = HDR_H + 16;
    const SW = (W - (stats.length - 1) * 10) / stats.length;

    stats.forEach((s, i) => {
      const sx = ML + i * (SW + 10);
      outlineRect(doc, sx, SY, SW, 52, 8, C.cardBg, C.cardBorder);
      doc.fillColor(C.headingText).fontSize(15).font('Helvetica-Bold')
        .text(s.value, sx, SY + 10, { width: SW, align: 'center', lineBreak: false });
      doc.fillColor(C.mutedText).fontSize(7.5).font('Helvetica')
        .text(s.label, sx, SY + 32, { width: SW, align: 'center', lineBreak: false });
    });

    let curY = SY + 66;

    /* ══════════════════════════════════════════════════════════
       TOPICS: STRONG / NEEDS WORK
    ══════════════════════════════════════════════════════════ */
    const strong = session.strongTopics ?? [];
    const weak   = session.weakTopics   ?? [];

    if (strong.length || weak.length) {
      const halfW = Math.floor(W / 2) - 5;
      const PAD = 10;

      // Measure heights dynamically
      const strongH = strong.reduce((acc, t) =>
        acc + textH(doc, `• ${clean(t)}`, halfW - PAD * 2, 9) + 3, 0);
      const weakH = weak.reduce((acc, t) =>
        acc + textH(doc, `• ${clean(t)}`, halfW - PAD * 2, 9) + 3, 0);

      const leftH  = strong.length ? 14 + strongH + PAD * 2 : 0;
      const rightH = weak.length   ? 14 + weakH   + PAD * 2 : 0;
      const boxH   = Math.max(leftH, rightH, 44);

      if (strong.length) {
        outlineRect(doc, ML, curY, halfW, boxH, 8, C.greenBg, C.greenBorder);
        doc.fillColor(C.green).fontSize(8).font('Helvetica-Bold')
          .text('+ STRONG TOPICS', ML + PAD, curY + PAD, { lineBreak: false });
        let ty = curY + PAD + 14;
        strong.forEach(t => {
          const txt = `• ${clean(t)}`;
          const lh  = textH(doc, txt, halfW - PAD * 2, 9);
          doc.fillColor(C.green).fontSize(9).font('Helvetica')
            .text(txt, ML + PAD, ty, { width: halfW - PAD * 2 });
          ty += lh + 3;
        });
      }

      if (weak.length) {
        const wx = ML + halfW + 10;
        outlineRect(doc, wx, curY, halfW, boxH, 8, C.amberBg, C.amberBorder);
        doc.fillColor(C.amber).fontSize(8).font('Helvetica-Bold')
          .text('! NEEDS WORK', wx + PAD, curY + PAD, { lineBreak: false });
        let ty = curY + PAD + 14;
        weak.forEach(t => {
          const txt = `• ${clean(t)}`;
          const lh  = textH(doc, txt, halfW - PAD * 2, 9);
          doc.fillColor(C.amber).fontSize(9).font('Helvetica')
            .text(txt, wx + PAD, ty, { width: halfW - PAD * 2 });
          ty += lh + 3;
        });
      }

      curY += boxH + 12;
    }

    /* ══════════════════════════════════════════════════════════
       AI SESSION SUMMARY
    ══════════════════════════════════════════════════════════ */
    if (session.advice) {
      const adviceText = clean(session.advice);
      const PAD = 12;
      const advH = textH(doc, adviceText, W - PAD * 2, 9) + PAD * 2 + 16;
      outlineRect(doc, ML, curY, W, advH, 8, C.cyanBg, C.cyanBorder);
      doc.fillColor(C.cyan).fontSize(8).font('Helvetica-Bold')
        .text('AI SESSION SUMMARY', ML + PAD, curY + PAD, { lineBreak: false });
      doc.fillColor('#0E7490').fontSize(9).font('Helvetica')
        .text(adviceText, ML + PAD, curY + PAD + 16, { width: W - PAD * 2 });
      curY += advH + 14;
    }

    /* ══════════════════════════════════════════════════════════
       QUESTION-BY-QUESTION HEADER
    ══════════════════════════════════════════════════════════ */
    if (curY + 30 > PH - 60) { doc.addPage(); doc.rect(0,0,PW,PH).fill(C.pageBg); curY = 44; }
    doc.fillColor(C.headingText).fontSize(13).font('Helvetica-Bold')
      .text('Question-by-Question Review', ML, curY, { lineBreak: false });
    curY += 8;
    hr(doc, ML, curY + 10, W, '#CBD5E1');
    curY += 22;

    /* ══════════════════════════════════════════════════════════
       QUESTION CARDS
    ══════════════════════════════════════════════════════════ */
    const answeredMap = Object.fromEntries((session.answers ?? []).map(a => [a.questionIndex, a]));
    const totalQ = session.totalQuestions ?? 5;
    const PAD = 12;

    for (let i = 0; i < totalQ; i++) {
      const ans  = answeredMap[i];
      const pct  = ans?.score != null ? Math.round(ans.score * 10) : null;
      const qCol = pct === null ? C.mutedText : gradeColor(pct);
      const fb   = feedbackMap[i];

      /* ── Skipped ── */
      if (!ans) {
        if (curY + 36 > PH - 50) { doc.addPage(); doc.rect(0,0,PW,PH).fill(C.pageBg); curY = 44; }
        outlineRect(doc, ML, curY, W, 30, 6, C.cardBg, C.cardBorder);
        doc.fillColor(C.mutedText).fontSize(8).font('Helvetica-Bold')
          .text(`Q${i + 1}`, ML + PAD, curY + 10, { lineBreak: false });
        doc.fillColor('#94A3B8').fontSize(8).font('Helvetica')
          .text('Skipped', ML, curY + 10, { width: W - PAD, align: 'right', lineBreak: false });
        curY += 42;
        continue;
      }

      /* ── Measure card height ── */
      const qText = clean(ans.question);
      const aText = clean(ans.answer) || 'No answer provided.';
      const fText = clean(ans.feedback);
      const strengths    = (fb?.strengths    ?? []).map(clean).filter(Boolean);
      const improvements = (fb?.improvements ?? []).map(clean).filter(Boolean);

      const colW  = Math.floor((W - PAD * 2) / 2) - 6;
      const qH    = textH(doc, qText, W - PAD * 2, 9);
      const aH    = textH(doc, aText, W - PAD * 2, 9);

      const strH  = strengths.reduce((a, s) =>
        a + textH(doc, `• ${s}`, colW, 8.5) + 2, 0);
      const impH  = improvements.reduce((a, m) =>
        a + textH(doc, `• ${m}`, colW, 8.5) + 2, 0);
      const siH   = (strengths.length || improvements.length)
        ? 14 + Math.max(strH, impH) + 8 : 0;

      const fLines = fText ? fText.split('\n').filter(Boolean) : [];
      const fH = fLines.reduce((a, l) =>
        a + textH(doc, l.replace(/^[*•\-]\s*/, ''), W - PAD * 2, 8.5) + 2, 0);
      const feedbackBlockH = fLines.length ? 16 + fH + 6 : 0;

      const HDRH = 24;
      const GAP  = 8;
      const cardH = HDRH + GAP
        + 11 + qH + GAP
        + 11 + aH + GAP
        + siH
        + feedbackBlockH
        + PAD;

      /* Page break */
      if (curY + cardH > PH - 50) { doc.addPage(); doc.rect(0,0,PW,PH).fill(C.pageBg); curY = 44; }

      /* Card outline */
      outlineRect(doc, ML, curY, W, cardH, 8, C.cardBg, C.cardBorder);

      /* Header strip */
      doc.save()
        .roundedRect(ML, curY, W, HDRH, 8).clip()
        .rect(ML, curY + 8, W, HDRH - 8).fill('#F1F5F9')
        .roundedRect(ML, curY, W, HDRH, 8).fill('#F1F5F9')
        .restore();

      /* Accent left border */
      doc.save().rect(ML, curY, 3, cardH).fill(C.accentBar).restore();

      /* Q number */
      doc.fillColor(C.violet).fontSize(8.5).font('Helvetica-Bold')
        .text(`Q${i + 1}`, ML + PAD + 3, curY + 8, { lineBreak: false });

      /* Score badge */
      if (pct !== null) {
        const badgeW = 52;
        fillRect(doc, ML + W - badgeW - PAD, curY + 5, badgeW, 14, 4,
          pct >= 85 ? C.greenBg : pct >= 60 ? C.amberBg : '#FEF2F2');
        doc.fillColor(qCol).fontSize(8).font('Helvetica-Bold')
          .text(`${pct}/100`, ML + W - badgeW - PAD, curY + 7,
            { width: badgeW, align: 'center', lineBreak: false });
      }

      let cy = curY + HDRH + GAP;

      /* Question */
      doc.fillColor(C.cyan).fontSize(7.5).font('Helvetica-Bold')
        .text('QUESTION', ML + PAD + 3, cy, { lineBreak: false });
      cy += 11;
      doc.fillColor(C.headingText).fontSize(9).font('Helvetica')
        .text(qText, ML + PAD + 3, cy, { width: W - PAD * 2 });
      cy += qH + GAP;

      hr(doc, ML + PAD, cy, W - PAD * 2, '#E2E8F0');
      cy += GAP;

      /* Your answer */
      doc.fillColor(C.mutedText).fontSize(7.5).font('Helvetica-Bold')
        .text('YOUR ANSWER', ML + PAD + 3, cy, { lineBreak: false });
      cy += 11;
      doc.fillColor(C.bodyText).fontSize(9).font('Helvetica')
        .text(aText, ML + PAD + 3, cy, { width: W - PAD * 2 });
      cy += aH + GAP;

      /* Strengths / Improvements */
      if (strengths.length || improvements.length) {
        hr(doc, ML + PAD, cy, W - PAD * 2, '#E2E8F0');
        cy += GAP;

        // Strengths
        if (strengths.length) {
          doc.fillColor(C.green).fontSize(7.5).font('Helvetica-Bold')
            .text('+ Strengths', ML + PAD + 3, cy, { lineBreak: false });
          cy += 12;
          strengths.forEach(s => {
            const lh = textH(doc, `• ${s}`, colW, 8.5);
            doc.fillColor('#15803D').fontSize(8.5).font('Helvetica')
              .text(`• ${s}`, ML + PAD + 3, cy, { width: colW });
            cy += lh + 2;
          });
        }

        // Improvements — positioned to right column if strengths exist
        if (improvements.length) {
          const iy = strengths.length
            ? curY + HDRH + GAP + 11 + qH + GAP * 2 + 11 + aH + GAP * 2 + 12
            : cy;
          const ix = strengths.length ? ML + PAD + 3 + colW + 12 : ML + PAD + 3;
          const iW = strengths.length ? colW : W - PAD * 2;

          doc.fillColor(C.amber).fontSize(7.5).font('Helvetica-Bold')
            .text('! Missing', ix, iy, { lineBreak: false });
          let ity = iy + 12;
          improvements.forEach(m => {
            const lh = textH(doc, `• ${m}`, iW, 8.5);
            doc.fillColor('#92400E').fontSize(8.5).font('Helvetica')
              .text(`• ${m}`, ix, ity, { width: iW });
            ity += lh + 2;
          });

          // advance cy past whichever column was taller
          if (strengths.length) {
            cy = Math.max(cy, ity) + GAP;
          } else {
            cy = ity + GAP;
          }
        } else {
          cy += GAP;
        }
      }

      /* AI Feedback */
      if (fLines.length) {
        hr(doc, ML + PAD, cy, W - PAD * 2, '#E2E8F0');
        cy += GAP;
        doc.fillColor(C.cyan).fontSize(7.5).font('Helvetica-Bold')
          .text('AI FEEDBACK', ML + PAD + 3, cy, { lineBreak: false });
        cy += 12;
        fLines.forEach(line => {
          const txt = line.replace(/^[*•\-]\s*/, '');
          const lh  = textH(doc, txt, W - PAD * 2, 8.5);
          doc.fillColor(C.bodyText).fontSize(8.5).font('Helvetica')
            .text(`• ${txt}`, ML + PAD + 3, cy, { width: W - PAD * 2 });
          cy += lh + 2;
        });
      }

      curY += cardH + 12;
    }

    /* ══════════════════════════════════════════════════════════
       FOOTER
    ══════════════════════════════════════════════════════════ */
    if (curY + 30 > PH - 30) { doc.addPage(); doc.rect(0,0,PW,PH).fill(C.pageBg); curY = PH - 50; }
    hr(doc, ML, curY + 8, W, '#CBD5E1');
    doc.fillColor(C.mutedText).fontSize(8).font('Helvetica')
      .text(
        `Generated by InterviewMentor AI  ·  ${new Date().toLocaleDateString('en-GB')}  ·  Session: ${session._id}`,
        ML, curY + 16, { width: W, align: 'center', lineBreak: false }
      );

    doc.end();
  } catch (err) {
    console.error('PDF error:', err);
    if (!res.headersSent) res.status(500).json({ message: err.message });
  }
});

module.exports = router;
