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

const C = {
  pageBg:      '#FFFFFF',
  cardBg:      '#F8FAFC',
  cardBorder:  '#E2E8F0',
  accentBar:   '#7C3AED',
  headingText: '#0F172A',
  bodyText:    '#334155',
  mutedText:   '#64748B',
  green:       '#16A34A',
  greenBg:     '#F0FDF4',
  greenBorder: '#BBF7D0',
  greenText:   '#15803D',
  amber:       '#D97706',
  amberBg:     '#FFFBEB',
  amberBorder: '#FDE68A',
  amberText:   '#92400E',
  cyan:        '#0891B2',
  cyanBg:      '#ECFEFF',
  cyanBorder:  '#A5F3FC',
  cyanText:    '#0E7490',
};

const GAP = 8;
const PAD = 12;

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
  if (!secs) return '0m 00s';
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

/** Strip markdown + fix every Unicode hyphen variant */
function clean(raw) {
  if (!raw) return '';
  return raw
    .replace(/```[\w]*\n?/g, '\n').replace(/```/g, '')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[­‐‑‒–—―−]/g, '-')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/…/g, '...').replace(/[•·‣▪]/g, '*')
    .replace(/[→➡]/g, '->').replace(/×/g, 'x')
    .replace(/[≤]/g, '<=').replace(/[≥]/g, '>=')
    .replace(/ /g, ' ')
    .replace(/[^\x00-\xFF]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Clamp text length — PDF is a summary, not a full code dump */
function clamp(text, max = 500) {
  if (!text || text.length <= max) return text;
  return text.slice(0, max).trimEnd() + '\n... [truncated for brevity]';
}

function textH(doc, text, width, size) {
  return doc.fontSize(size).heightOfString(text || ' ', { width });
}
function fillRect(doc, x, y, w, h, r, fill) {
  doc.save().roundedRect(x, y, w, h, r).fill(fill).restore();
}
function outlineRect(doc, x, y, w, h, r, fill, stroke) {
  doc.save().roundedRect(x, y, w, h, r).fillAndStroke(fill, stroke).restore();
}
function hr(doc, x, y, w, color) {
  doc.save().moveTo(x, y).lineTo(x + w, y).strokeColor(color || C.cardBorder).lineWidth(0.5).stroke().restore();
}

/* ── GET /api/pdf/interview/:id ──────────────────────────── */
router.get('/interview/:id', authMiddleware, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id })
      .populate('user', 'name');
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const feedbacks = await SessionFeedback.find({ session: session._id, user: req.user._id })
      .select('questionIndex strengths improvements').lean();
    const feedbackMap = Object.fromEntries(feedbacks.map(f => [f.questionIndex, f]));

    const doc = new PDFDocument({ margin: 0, size: 'A4', autoFirstPage: true });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="interview-report-${session._id}.pdf"`);
    doc.pipe(res);

    const PW = doc.page.width;
    const PH = doc.page.height;
    const ML = 44, MR = 44;
    const W  = PW - ML - MR;

    const role     = ROLE_LABEL[session.role] ?? session.role;
    const diff     = session.difficulty.charAt(0).toUpperCase() + session.difficulty.slice(1);
    const score    = session.totalScore ?? (session.avgScore ? Math.round(session.avgScore * 10) : 0);
    const grade    = session.overallGrade ?? '—';
    const scoreCol = gradeColor(score);
    const endedDate = session.endedAt
      ? new Date(session.endedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : '—';

    /* ══════════════════════════════════════════════════════════
       HEADER
    ══════════════════════════════════════════════════════════ */
    const HDR_H = 148;

    // gradient: dark navy left → violet right
    const grad = doc.linearGradient(0, 0, PW, 0);
    grad.stop(0, '#0F172A').stop(1, '#3B0764');
    doc.rect(0, 0, PW, HDR_H).fill(grad);
    doc.rect(0, HDR_H - 4, PW, 4).fill(C.accentBar);

    doc.fillColor('#A5B4FC').fontSize(9).font('Helvetica-Bold')
      .text('INTERVIEWMENTOR AI', ML, 28, { lineBreak: false });
    doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold')
      .text('Interview Performance Report', ML, 46, { lineBreak: false });
    const candidateName = session.user?.name ?? req.user.name ?? '';
    doc.fillColor('#CBD5E1').fontSize(10).font('Helvetica')
      .text(`${role}  ·  ${diff} difficulty  ·  ${endedDate}`, ML, 72, { lineBreak: false });
    if (candidateName) {
      doc.fillColor('#94A3B8').fontSize(9).font('Helvetica')
        .text(`Candidate: ${candidateName}`, ML, 90, { lineBreak: false });
    }

    /* Score badge — solid score-color background, white text */
    const BX = PW - MR - 88, BY = 18, BW = 88, BH = 112;
    fillRect(doc, BX, BY, BW, BH, 10, scoreCol);

    doc.fillColor('#FFFFFF').fontSize(36).font('Helvetica-Bold')
      .text(String(score), BX, BY + 16, { width: BW, align: 'center', lineBreak: false });

    doc.fillColor('#FFFFFF').fontSize(18).font('Helvetica-Bold')
      .text(grade, BX, BY + 60, { width: BW, align: 'center', lineBreak: false });

    doc.save().opacity(0.75)
      .fillColor('#FFFFFF').fontSize(8).font('Helvetica')
      .text('OVERALL', BX, BY + 86, { width: BW, align: 'center', lineBreak: false })
      .restore();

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
       TOPICS
    ══════════════════════════════════════════════════════════ */
    const strong = session.strongTopics ?? [];
    const weak   = session.weakTopics   ?? [];

    if (strong.length || weak.length) {
      const halfW = Math.floor(W / 2) - 5;

      const strongLines = strong.reduce((acc, t) =>
        acc + textH(doc, `• ${clean(t)}`, halfW - PAD * 2, 9) + 3, 0);
      const weakLines = weak.reduce((acc, t) =>
        acc + textH(doc, `• ${clean(t)}`, halfW - PAD * 2, 9) + 3, 0);

      const leftH  = strong.length ? PAD * 2 + 14 + strongLines : 0;
      const rightH = weak.length   ? PAD * 2 + 14 + weakLines   : 0;
      const boxH   = Math.max(leftH, rightH, 44);

      if (strong.length) {
        outlineRect(doc, ML, curY, halfW, boxH, 8, C.greenBg, C.greenBorder);
        doc.fillColor(C.green).fontSize(8).font('Helvetica-Bold')
          .text('+ STRONG TOPICS', ML + PAD, curY + PAD, { lineBreak: false });
        let ty = curY + PAD + 14;
        strong.forEach(t => {
          const txt = `• ${clean(t)}`;
          doc.fillColor(C.greenText).fontSize(9).font('Helvetica')
            .text(txt, ML + PAD, ty, { width: halfW - PAD * 2 });
          ty += textH(doc, txt, halfW - PAD * 2, 9) + 3;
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
          doc.fillColor(C.amberText).fontSize(9).font('Helvetica')
            .text(txt, wx + PAD, ty, { width: halfW - PAD * 2 });
          ty += textH(doc, txt, halfW - PAD * 2, 9) + 3;
        });
      }
      curY += boxH + 12;
    }

    /* ══════════════════════════════════════════════════════════
       AI SESSION SUMMARY
    ══════════════════════════════════════════════════════════ */
    if (session.advice) {
      const advText = clean(session.advice);
      const advH = PAD * 2 + 14 + textH(doc, advText, W - PAD * 2, 9);
      outlineRect(doc, ML, curY, W, advH, 8, C.cyanBg, C.cyanBorder);
      doc.fillColor(C.cyan).fontSize(8).font('Helvetica-Bold')
        .text('AI SESSION SUMMARY', ML + PAD, curY + PAD, { lineBreak: false });
      doc.fillColor(C.cyanText).fontSize(9).font('Helvetica')
        .text(advText, ML + PAD, curY + PAD + 14, { width: W - PAD * 2 });
      curY += advH + 14;
    }

    /* ══════════════════════════════════════════════════════════
       QUESTION-BY-QUESTION HEADER
    ══════════════════════════════════════════════════════════ */
    if (curY + 30 > PH - 60) { doc.addPage(); doc.rect(0, 0, PW, PH).fill('#FFFFFF'); curY = 44; }
    doc.fillColor(C.headingText).fontSize(13).font('Helvetica-Bold')
      .text('Question-by-Question Review', ML, curY, { lineBreak: false });
    hr(doc, ML, curY + 20, W, '#CBD5E1');
    curY += 30;

    /* ══════════════════════════════════════════════════════════
       QUESTION CARDS
    ══════════════════════════════════════════════════════════ */
    const answeredMap = Object.fromEntries((session.answers ?? []).map(a => [a.questionIndex, a]));
    const totalQ = session.totalQuestions ?? 5;
    const halfColW = Math.floor((W - PAD * 2 - 8) / 2);

    for (let i = 0; i < totalQ; i++) {
      const ans  = answeredMap[i];
      const pct  = ans?.score != null ? Math.round(ans.score * 10) : null;
      const qCol = pct === null ? C.mutedText : gradeColor(pct);
      const fb   = feedbackMap[i];

      /* ── Skipped ── */
      if (!ans) {
        if (curY + 36 > PH - 50) { doc.addPage(); doc.rect(0, 0, PW, PH).fill('#FFFFFF'); curY = 44; }
        outlineRect(doc, ML, curY, W, 30, 6, C.cardBg, C.cardBorder);
        doc.fillColor(C.mutedText).fontSize(8).font('Helvetica-Bold')
          .text(`Q${i + 1}`, ML + PAD, curY + 10, { lineBreak: false });
        doc.fillColor('#94A3B8').fontSize(8).font('Helvetica')
          .text('Skipped', ML, curY + 10, { width: W - PAD, align: 'right', lineBreak: false });
        curY += 42;
        continue;
      }

      /* ── Prepare text (truncate code answers to prevent page explosion) ── */
      const qText  = clamp(clean(ans.question), 400);
      const aText  = clamp(clean(ans.answer) || 'No answer provided.', 500);
      const fText  = clean(ans.feedback);
      const strengths    = (fb?.strengths    ?? []).map(clean).filter(Boolean);
      const improvements = (fb?.improvements ?? []).map(clean).filter(Boolean);

      /* ── Measure card sections ── */
      const qH = textH(doc, qText, W - PAD * 2, 9);
      const aH = textH(doc, aText, W - PAD * 2, 9);

      // Strengths / Improvements — two columns, height = max of both
      const strH = strengths.reduce((a, s) => a + textH(doc, `• ${s}`, halfColW, 8.5) + 3, 0);
      const impH = improvements.reduce((a, m) => a + textH(doc, `• ${m}`, halfColW, 8.5) + 3, 0);
      const siH  = (strengths.length || improvements.length)
        ? GAP + GAP + 13 + Math.max(strH, impH) + GAP : 0; // hr+gap, label, bullets, gap

      // AI Feedback
      const fLines = fText ? fText.split('\n').filter(Boolean) : [];
      const fH = fLines.reduce((a, l) =>
        a + textH(doc, l.replace(/^[*•\-]\s*/, ''), W - PAD * 2, 8.5) + 3, 0);
      const feedBlockH = fLines.length ? GAP + GAP + 13 + fH + GAP : 0;

      const HDRH   = 24;
      const cardH  = HDRH + GAP
        + 13 + qH + GAP    // QUESTION label + text
        + GAP              // hr
        + 13 + aH + GAP    // YOUR ANSWER label + text
        + siH
        + feedBlockH
        + PAD;             // bottom padding

      /* ── Page break before card ── */
      if (curY + Math.min(cardH, 200) > PH - 50) {
        doc.addPage();
        doc.rect(0, 0, PW, PH).fill('#FFFFFF');
        curY = 44;
      }

      /* ── Draw card ── */
      outlineRect(doc, ML, curY, W, cardH, 8, C.cardBg, C.cardBorder);

      // Header strip
      fillRect(doc, ML, curY, W, HDRH, 8, '#F1F5F9');
      // Fix: cover the bottom-rounded corners of header strip
      doc.save().rect(ML, curY + HDRH - 8, W, 8).fill('#F1F5F9').restore();

      // Accent left border
      fillRect(doc, ML, curY, 3, cardH, 0, C.accentBar);

      // Q number
      doc.fillColor(C.accentBar).fontSize(8.5).font('Helvetica-Bold')
        .text(`Q${i + 1}`, ML + PAD + 3, curY + 8, { lineBreak: false });

      // Score badge
      if (pct !== null) {
        const bw = 52;
        fillRect(doc, ML + W - bw - PAD, curY + 5, bw, 14, 4,
          pct >= 85 ? C.greenBg : pct >= 60 ? C.amberBg : '#FEF2F2');
        doc.fillColor(qCol).fontSize(8).font('Helvetica-Bold')
          .text(`${pct}/100`, ML + W - bw - PAD, curY + 7,
            { width: bw, align: 'center', lineBreak: false });
      }

      let cy = curY + HDRH + GAP;

      /* Question */
      doc.fillColor(C.cyan).fontSize(7.5).font('Helvetica-Bold')
        .text('QUESTION', ML + PAD + 3, cy, { lineBreak: false });
      cy += 13;
      doc.fillColor(C.headingText).fontSize(9).font('Helvetica')
        .text(qText, ML + PAD + 3, cy, { width: W - PAD * 2 });
      cy += qH + GAP;

      hr(doc, ML + PAD, cy, W - PAD * 2);
      cy += GAP;

      /* Your Answer */
      doc.fillColor(C.mutedText).fontSize(7.5).font('Helvetica-Bold')
        .text('YOUR ANSWER', ML + PAD + 3, cy, { lineBreak: false });
      cy += 13;
      doc.fillColor(C.bodyText).fontSize(9).font('Helvetica')
        .text(aText, ML + PAD + 3, cy, { width: W - PAD * 2 });
      cy += aH + GAP;

      /* Strengths / Improvements — two columns, same starting Y */
      if (strengths.length || improvements.length) {
        hr(doc, ML + PAD, cy, W - PAD * 2);
        cy += GAP;

        const colY = cy; // BOTH columns start here
        let leftBottom = cy, rightBottom = cy;

        if (strengths.length) {
          doc.fillColor(C.green).fontSize(7.5).font('Helvetica-Bold')
            .text('+ Strengths', ML + PAD + 3, colY, { lineBreak: false });
          let ly = colY + 13;
          strengths.forEach(s => {
            const lh = textH(doc, `• ${s}`, halfColW, 8.5);
            doc.fillColor(C.greenText).fontSize(8.5).font('Helvetica')
              .text(`• ${s}`, ML + PAD + 3, ly, { width: halfColW });
            ly += lh + 3;
          });
          leftBottom = ly;
        }

        if (improvements.length) {
          const ix = ML + PAD + 3 + halfColW + 8;
          doc.fillColor(C.amber).fontSize(7.5).font('Helvetica-Bold')
            .text('! Missing', ix, colY, { lineBreak: false });
          let ry = colY + 13;
          improvements.forEach(m => {
            const lh = textH(doc, `• ${m}`, halfColW, 8.5);
            doc.fillColor(C.amberText).fontSize(8.5).font('Helvetica')
              .text(`• ${m}`, ix, ry, { width: halfColW });
            ry += lh + 3;
          });
          rightBottom = ry;
        }

        cy = Math.max(leftBottom, rightBottom) + GAP;
      }

      /* AI Feedback */
      if (fLines.length) {
        hr(doc, ML + PAD, cy, W - PAD * 2);
        cy += GAP;
        doc.fillColor(C.cyan).fontSize(7.5).font('Helvetica-Bold')
          .text('AI FEEDBACK', ML + PAD + 3, cy, { lineBreak: false });
        cy += 13;
        fLines.forEach(line => {
          const txt = line.replace(/^[*•\-]\s*/, '');
          if (!txt) return;
          const lh = textH(doc, txt, W - PAD * 2, 8.5);
          doc.fillColor(C.bodyText).fontSize(8.5).font('Helvetica')
            .text(`• ${txt}`, ML + PAD + 3, cy, { width: W - PAD * 2 });
          cy += lh + 3;
        });
      }

      curY += cardH + 12;
    }

    /* ══════════════════════════════════════════════════════════
       FOOTER
    ══════════════════════════════════════════════════════════ */
    if (curY + 28 > PH - 24) { doc.addPage(); doc.rect(0, 0, PW, PH).fill('#FFFFFF'); curY = PH - 50; }
    hr(doc, ML, curY + 8, W, '#CBD5E1');
    const footerParts = ['Generated by InterviewMentor AI', new Date().toLocaleDateString('en-GB')];
    if (candidateName) footerParts.push(candidateName);
    footerParts.push(`Session: ${session._id}`);
    doc.fillColor(C.mutedText).fontSize(8).font('Helvetica')
      .text(footerParts.join('  ·  '), ML, curY + 16, { width: W, align: 'center', lineBreak: false });

    doc.end();
  } catch (err) {
    console.error('PDF error:', err);
    if (!res.headersSent) res.status(500).json({ message: err.message });
  }
});

module.exports = router;
