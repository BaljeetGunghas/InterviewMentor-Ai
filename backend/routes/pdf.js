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
  purple: '#7C3AED', cyan: '#06B6D4',
  bg: '#0F172A', card: '#1E293B',
  text: '#F1F5F9', muted: '#94A3B8',
  green: '#4ade80', greenDim: '#86efac',
  amber: '#fbbf24', amberDim: '#fcd34d',
  cyanDim: '#bae6fd', red: '#EF4444',
};

/* ── helpers ─────────────────────────────────────────────── */
function hex2rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function gradeColor(score) {
  if (score >= 85) return '#10B981';
  if (score >= 60) return '#F59E0B';
  return '#EF4444';
}
function fmtDuration(secs) {
  if (!secs) return '—';
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

/** Strip markdown syntax + fix Unicode that PDFKit can't encode */
function clean(raw) {
  if (!raw) return '';
  return raw
    // code fences (strip the fence + language tag, keep the content)
    .replace(/```[\w]*\n?/g, '\n')
    // inline code — keep content
    .replace(/`([^`\n]+)`/g, '$1')
    // bold / italic
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    // markdown headers
    .replace(/^#{1,6}\s+/gm, '')
    // unicode math / punctuation -> ASCII
    .replace(/≤/g, '<=').replace(/≥/g, '>=')
    .replace(/×/g, 'x').replace(/÷/g, '/')
    .replace(/→/g, '->').replace(/←/g, '<-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/–/g, '-').replace(/—/g, '--')
    .replace(/…/g, '...')
    .replace(/•/g, '*')
    .replace(/·/g, '*')
    // remove any remaining non-latin1 chars pdfkit can't handle
    .replace(/[^\x00-\xFF]/g, '?')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Draw a filled+stroked rounded rect without moving doc.y */
function box(doc, x, y, w, h, r, fill, stroke) {
  doc.save();
  doc.roundedRect(x, y, w, h, r).fillAndStroke(fill, stroke);
  doc.restore();
}

/** Height of text at given font size / width */
function textH(doc, text, width, size) {
  return doc.fontSize(size).heightOfString(text || ' ', { width });
}

/* ── GET /api/pdf/interview/:id ──────────────────────────── */
router.get('/interview/:id', authMiddleware, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const feedbacks = await SessionFeedback.find({ session: session._id, user: req.user._id })
      .select('questionIndex strengths improvements').lean();
    const feedbackMap = Object.fromEntries(feedbacks.map(f => [f.questionIndex, f]));

    const doc = new PDFDocument({ margin: 50, size: 'A4', autoFirstPage: true });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="interview-report-${session._id}.pdf"`);
    doc.pipe(res);

    const W   = doc.page.width - 100;   // usable width (50px margin each side)
    const PH  = doc.page.height;
    const role      = ROLE_LABEL[session.role] ?? session.role;
    const diff      = session.difficulty.charAt(0).toUpperCase() + session.difficulty.slice(1);
    const score     = session.totalScore ?? (session.avgScore ? Math.round(session.avgScore * 10) : 0);
    const scoreColor = gradeColor(score);
    const [sr, sg, sb] = hex2rgb(scoreColor);
    const endedDate = session.endedAt
      ? new Date(session.endedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : '—';

    /* ── HEADER BAND ─────────────────────────── */
    doc.rect(0, 0, doc.page.width, 160).fill(C.bg);
    doc.rect(0, 155, doc.page.width, 5).fill(C.purple);

    doc.fillColor(C.purple).fontSize(10).font('Helvetica-Bold')
      .text('INTERVIEWMENTOR AI', 50, 30);
    doc.fillColor(C.text).fontSize(22).font('Helvetica-Bold')
      .text('Interview Performance Report', 50, 55);
    doc.fillColor(C.muted).fontSize(11).font('Helvetica')
      .text(`${role}  *  ${diff} difficulty  *  ${endedDate}`, 50, 85);

    // Score badge
    doc.roundedRect(doc.page.width - 130, 25, 90, 90, 12)
      .fillAndStroke([sr / 255, sg / 255, sb / 255, 0.15], scoreColor);
    doc.fillColor(scoreColor).fontSize(32).font('Helvetica-Bold')
      .text(String(score), doc.page.width - 130, 42, { width: 90, align: 'center' });
    doc.fillColor(scoreColor).fontSize(9).font('Helvetica-Bold')
      .text(session.overallGrade ?? 'N/A', doc.page.width - 130, 78, { width: 90, align: 'center' });
    doc.fillColor(C.muted).fontSize(8).font('Helvetica')
      .text('OVERALL', doc.page.width - 130, 93, { width: 90, align: 'center' });

    /* ── STATS ROW ───────────────────────────── */
    const statsY = 180;
    const stats = [
      { label: 'QUESTIONS', value: String(session.totalQuestions ?? 5) },
      { label: 'ANSWERED',  value: String(session.answers?.length ?? 0) },
      { label: 'DURATION',  value: fmtDuration(session.duration) },
      { label: 'AVG SCORE', value: session.avgScore ? session.avgScore.toFixed(1) + '/10' : '—' },
    ];
    const colW = W / stats.length;

    // Draw all 4 boxes first (same Y)
    stats.forEach((s, i) => {
      const x = 50 + i * colW;
      box(doc, x, statsY, colW - 8, 54, 8, '#1a2744', '#334155');
    });
    // Then draw all text at explicit coordinates
    stats.forEach((s, i) => {
      const x = 50 + i * colW;
      doc.fillColor(C.text).fontSize(16).font('Helvetica-Bold')
        .text(s.value, x, statsY + 10, { width: colW - 8, align: 'center', lineBreak: false });
      doc.fillColor(C.muted).fontSize(8).font('Helvetica')
        .text(s.label, x, statsY + 34, { width: colW - 8, align: 'center', lineBreak: false });
    });

    let curY = statsY + 66;

    /* ── TOPICS ──────────────────────────────── */
    const strong = session.strongTopics ?? [];
    const weak   = session.weakTopics   ?? [];
    if (strong.length || weak.length) {
      const rows    = Math.max(strong.length, weak.length);
      const topicH  = 24 + rows * 16;
      const halfW   = (W / 2) - 6;

      if (strong.length) {
        box(doc, 50, curY, halfW, topicH, 8, '#052e16', '#166534');
        doc.fillColor(C.green).fontSize(9).font('Helvetica-Bold')
          .text('+ STRONG TOPICS', 62, curY + 8, { lineBreak: false });
        strong.forEach((t, i) =>
          doc.fillColor(C.greenDim).fontSize(9).font('Helvetica')
            .text(`* ${clean(t)}`, 62, curY + 22 + i * 16, { width: halfW - 20, lineBreak: false })
        );
      }
      if (weak.length) {
        const wx = 50 + W / 2 + 6;
        box(doc, wx, curY, halfW, topicH, 8, '#451a03', '#92400e');
        doc.fillColor(C.amber).fontSize(9).font('Helvetica-Bold')
          .text('! NEEDS WORK', wx + 10, curY + 8, { lineBreak: false });
        weak.forEach((t, i) =>
          doc.fillColor(C.amberDim).fontSize(9).font('Helvetica')
            .text(`* ${clean(t)}`, wx + 10, curY + 22 + i * 16, { width: halfW - 20, lineBreak: false })
        );
      }
      curY += topicH + 10;
    }

    /* ── AI ADVICE ───────────────────────────── */
    if (session.advice) {
      curY += 6;
      const adviceText = clean(session.advice);
      const adviceH = textH(doc, adviceText, W - 28, 9) + 30;
      box(doc, 50, curY, W, adviceH, 8, '#0c1a2e', '#164e63');
      doc.fillColor(C.cyan).fontSize(9).font('Helvetica-Bold')
        .text('AI SESSION SUMMARY', 62, curY + 8, { lineBreak: false });
      doc.fillColor(C.cyanDim).fontSize(9).font('Helvetica')
        .text(adviceText, 62, curY + 22, { width: W - 28 });
      curY += adviceH + 12;
    }

    /* ── Q-BY-Q HEADER ───────────────────────── */
    curY += 4;
    doc.fillColor(C.text).fontSize(13).font('Helvetica-Bold')
      .text('Question-by-Question Review', 50, curY);
    curY += 22;

    /* ── QUESTION CARDS ──────────────────────── */
    const answeredMap = Object.fromEntries((session.answers ?? []).map(a => [a.questionIndex, a]));
    const totalQ = session.totalQuestions ?? 5;
    const PAD = 12; // inner horizontal padding

    for (let i = 0; i < totalQ; i++) {
      const ans  = answeredMap[i];
      const pct  = ans?.score != null ? Math.round(ans.score * 10) : null;
      const qCol = pct === null ? '#475569' : gradeColor(pct);
      const fb   = feedbackMap[i];

      if (!ans) {
        // Skipped placeholder
        if (curY > PH - 60) { doc.addPage(); curY = 50; }
        box(doc, 50, curY, W, 32, 6, '#111827', '#1e293b');
        doc.fillColor(C.muted).fontSize(8).font('Helvetica-Bold')
          .text(`Q${i + 1}`, 62, curY + 10, { lineBreak: false });
        doc.fillColor('#475569').fontSize(8).font('Helvetica')
          .text('Skipped', 50, curY + 10, { width: W - 12, align: 'right', lineBreak: false });
        curY += 42;
        continue;
      }

      const qText = clean(ans.question);
      const aText = clean(ans.answer) || 'No answer provided';
      const fText = clean(ans.feedback);
      const strengths    = (fb?.strengths    ?? []).map(clean);
      const improvements = (fb?.improvements ?? []).map(clean);

      // Measure each section
      const qH = textH(doc, qText, W - PAD * 2, 9);
      const aH = textH(doc, aText, W - PAD * 2, 9);
      const siCount = Math.max(strengths.length, improvements.length);
      const siH = siCount > 0 ? 14 + siCount * 14 + 6 : 0;
      const fH  = fText ? textH(doc, fText, W - PAD * 2, 8) + 16 : 0;

      const HEADER_H = 22;
      const SEC_GAP  = 10;
      const Q_LABEL  = 12;
      const A_LABEL  = 12;
      const F_LABEL  = 12;

      const cardH = HEADER_H
        + SEC_GAP + Q_LABEL + qH + SEC_GAP
        + A_LABEL + aH + SEC_GAP
        + siH
        + fH
        + 8; // bottom padding

      // Page break before card if not enough room
      if (curY + cardH > PH - 50) { doc.addPage(); curY = 50; }

      // Card background
      box(doc, 50, curY, W, cardH, 8, '#111827', '#1e293b');
      // Header strip
      doc.rect(50, curY, W, HEADER_H).fill('#1e293b');
      // round top corners manually (re-draw top corners)
      doc.fillColor('#111827');

      // Q number + score
      doc.fillColor(C.muted).fontSize(8).font('Helvetica-Bold')
        .text(`Q${i + 1}`, 62, curY + 7, { lineBreak: false });
      if (pct !== null) {
        doc.fillColor(qCol).fontSize(9).font('Helvetica-Bold')
          .text(`${pct}/100`, 50, curY + 7, { width: W - 12, align: 'right', lineBreak: false });
      } else {
        doc.fillColor('#475569').fontSize(8).font('Helvetica')
          .text('Skipped', 50, curY + 7, { width: W - 12, align: 'right', lineBreak: false });
      }

      let cy = curY + HEADER_H + SEC_GAP;

      // Question
      doc.fillColor(C.cyan).fontSize(8).font('Helvetica-Bold')
        .text('QUESTION', 62, cy, { lineBreak: false });
      cy += Q_LABEL;
      doc.fillColor(C.text).fontSize(9).font('Helvetica')
        .text(qText, 62, cy, { width: W - PAD * 2 });
      cy += qH + SEC_GAP;

      // Answer
      doc.fillColor(C.muted).fontSize(8).font('Helvetica-Bold')
        .text('YOUR ANSWER', 62, cy, { lineBreak: false });
      cy += A_LABEL;
      doc.fillColor('#cbd5e1').fontSize(9).font('Helvetica')
        .text(aText, 62, cy, { width: W - PAD * 2 });
      cy += aH + SEC_GAP;

      // Strengths / Improvements side by side
      if (siCount > 0) {
        const halfW = Math.floor((W - PAD * 2) / 2) - 4;
        if (strengths.length) {
          doc.fillColor(C.green).fontSize(8).font('Helvetica-Bold')
            .text('+ Strengths', 62, cy, { lineBreak: false });
          strengths.forEach((s, si) =>
            doc.fillColor(C.greenDim).fontSize(8).font('Helvetica')
              .text(`* ${s}`, 62, cy + 13 + si * 14, { width: halfW, lineBreak: false })
          );
        }
        if (improvements.length) {
          const ix = 62 + halfW + 8;
          doc.fillColor(C.amber).fontSize(8).font('Helvetica-Bold')
            .text('! Missing', ix, cy, { lineBreak: false });
          improvements.forEach((m, mi) =>
            doc.fillColor(C.amberDim).fontSize(8).font('Helvetica')
              .text(`* ${m}`, ix, cy + 13 + mi * 14, { width: halfW, lineBreak: false })
          );
        }
        cy += siH;
      }

      // AI Feedback
      if (fText) {
        doc.fillColor(C.cyan).fontSize(8).font('Helvetica-Bold')
          .text('AI FEEDBACK', 62, cy, { lineBreak: false });
        cy += F_LABEL;
        const lines = fText.split('\n').filter(Boolean);
        lines.forEach(line => {
          const lText = line.replace(/^[*•\-]\s*/, '');
          const lH = textH(doc, lText, W - PAD * 2 - 10, 8);
          doc.fillColor(C.cyanDim).fontSize(8).font('Helvetica')
            .text(`* ${lText}`, 62, cy, { width: W - PAD * 2 });
          cy += lH + 2;
        });
      }

      curY += cardH + 12;
    }

    /* ── FOOTER ──────────────────────────────── */
    if (curY > PH - 40) { doc.addPage(); curY = PH - 40; }
    doc.fillColor('#334155').fontSize(8).font('Helvetica')
      .text(
        `Generated by InterviewMentor AI - ${new Date().toLocaleDateString('en-GB')}  |  Session ID: ${session._id}`,
        50, curY + 10, { align: 'center', width: W }
      );

    doc.end();
  } catch (err) {
    console.error('PDF error:', err);
    if (!res.headersSent) res.status(500).json({ message: err.message });
  }
});

module.exports = router;
