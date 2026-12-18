import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  SKILL_CATEGORIES,
  type CandidateRecord,
  type DataSourceMode,
  type JobRole,
  type RoleMatchResult,
} from '../types';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadBlob(content: BlobPart, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportCsvReport(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  downloadBlob('\uFEFF' + lines.join('\r\n'), filename, 'text/csv;charset=utf-8;');
}

function createBrandedPdf(
  title: string,
  subtitle: string,
  sourceMode: DataSourceMode
): { doc: jsPDF; startY: number } {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Dark burgundy header band (#650D1B) with primary crimson accent stripe (#E63946)
  doc.setFillColor(37, 18, 26); // #25121A
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setFillColor(230, 57, 70); // #E63946
  doc.rect(0, 88, pageWidth, 4, 'F');

  doc.setTextColor(255, 241, 242); // #FFF1F2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('TalentMatch AI', 36, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(214, 191, 197); // #D6BFC5
  doc.text(title, 36, 56);

  doc.setFontSize(9);
  doc.text(subtitle, 36, 72);

  // Right-aligned dataset label & timestamp
  const sourceLabel =
    sourceMode === 'demo' ? 'SYNTHETIC DEMO DATA' : 'UPLOADED SESSION DATA';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 107, 107); // #FF6B6B
  doc.text(sourceLabel, pageWidth - 36, 36, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(214, 191, 197);
  doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - 36, 52, {
    align: 'right',
  });
  doc.text('Decision-Support Report', pageWidth - 36, 68, { align: 'right' });

  return { doc, startY: 112 };
}

function finalizePdf(doc: jsPDF, filename: string) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120, 90, 100);
    doc.text(
      'TalentMatch AI — Decision-support analysis only. Candidates should always be reviewed holistically.',
      36,
      pageHeight - 22
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 36, pageHeight - 22, {
      align: 'right',
    });
  }

  doc.save(filename);
}

const PDF_TABLE_THEME = {
  headStyles: {
    fillColor: [101, 13, 27] as [number, number, number], // #650D1B
    textColor: [255, 241, 242] as [number, number, number],
    fontStyle: 'bold' as const,
    fontSize: 9,
  },
  bodyStyles: {
    textColor: [30, 18, 24] as [number, number, number],
    fontSize: 8.5,
  },
  alternateRowStyles: {
    fillColor: [253, 244, 245] as [number, number, number],
  },
  styles: {
    cellPadding: 6,
    lineColor: [214, 191, 197] as [number, number, number],
    lineWidth: 0.4,
  },
};

export function downloadIndividualCandidateReport(
  candidate: CandidateRecord,
  matches: RoleMatchResult[],
  format: 'csv' | 'pdf',
  sourceMode: DataSourceMode
) {
  const safeName = candidate.name.replace(/[^a-z0-9]+/gi, '_').toLowerCase();

  if (format === 'csv') {
    const headers = [
      'Candidate ID',
      'Name',
      'Source Type',
      'Email',
      'Phone',
      'Predicted Domain',
      'Experience Level',
      'Total Skills',
      'All Skills',
      'Education',
      'Certifications',
      'Projects',
      'Best Role Match',
      'Best Keyword Score (%)',
      'Best TF-IDF Cosine (%)',
    ];
    const best = matches[0];
    exportCsvReport(`talentmatch_candidate_${safeName}.csv`, headers, [
      [
        candidate.id,
        candidate.name,
        candidate.sourceType === 'synthetic-demo' ? 'SYNTHETIC DEMO DATA' : 'Uploaded Resume',
        candidate.email ?? 'Not provided',
        candidate.phone ?? 'Not provided',
        candidate.domainClassification.predictedDomain,
        candidate.experienceLevel,
        candidate.allSkills.length,
        candidate.allSkills.join('; '),
        candidate.education.join(' | '),
        candidate.certifications.join(' | '),
        candidate.projects.join(' | '),
        best?.roleTitle ?? 'N/A',
        best?.keywordScore ?? 0,
        best?.tfidfCosineScore ?? 0,
      ],
    ]);
    return;
  }

  const { doc, startY } = createBrandedPdf(
    `Individual Candidate Profile Report — ${candidate.name}`,
    `Candidate ID: ${candidate.id} · File: ${candidate.fileName}`,
    sourceMode
  );

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY,
    head: [['Profile Field', 'Extracted Value']],
    body: [
      ['Candidate Name', candidate.name],
      ['Email', candidate.email ?? 'Not found in resume'],
      ['Phone', candidate.phone ?? 'Not found in resume'],
      ['Predicted Domain', candidate.domainClassification.predictedDomain],
      ['Experience Level', candidate.experienceLevel],
      ['Education', candidate.education.join('\n') || 'Not detected'],
      ['Certifications', candidate.certifications.join('\n') || 'None listed'],
      ['Projects', candidate.projects.join('\n') || 'None listed'],
    ],
    columnStyles: { 0: { cellWidth: 140, fontStyle: 'bold' } },
  });

  const afterProfileY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? startY + 120;

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY: afterProfileY + 18,
    head: [['Role Evaluated', 'Keyword Match', 'TF-IDF Cosine', 'Matched Skills', 'Missing Skills']],
    body: matches.map((m) => [
      m.roleTitle,
      `${m.keywordScore.toFixed(1)}%`,
      `${m.tfidfCosineScore.toFixed(1)}%`,
      m.matchedSkills.join(', ') || 'None',
      m.missingSkills.join(', ') || 'None',
    ]),
  });

  finalizePdf(doc, `talentmatch_candidate_${safeName}.pdf`);
}

export function downloadResumeExtractionReport(
  candidates: CandidateRecord[],
  format: 'csv' | 'pdf',
  sourceMode: DataSourceMode
) {
  if (format === 'csv') {
    exportCsvReport(
      'talentmatch_resume_extraction_report.csv',
      ['ID', 'Name', 'File Name', 'Source', 'Email', 'Phone', 'Education', 'Skills Count', 'Experience Level'],
      candidates.map((c) => [
        c.id,
        c.name,
        c.fileName,
        c.sourceType === 'synthetic-demo' ? 'SYNTHETIC DEMO DATA' : 'Uploaded Resume',
        c.email ?? 'Not found',
        c.phone ?? 'Not found',
        c.education[0] ?? 'Not detected',
        c.allSkills.length,
        c.experienceLevel,
      ])
    );
    return;
  }

  const { doc, startY } = createBrandedPdf(
    'Resume Extraction Summary Report',
    `${candidates.length} candidate resumes inspected`,
    sourceMode
  );

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY,
    head: [['ID', 'Name', 'Email', 'Phone', 'Education', 'Skills']],
    body: candidates.map((c) => [
      c.id,
      c.name,
      c.email ?? 'Not found',
      c.phone ?? 'Not found',
      c.education[0] ?? 'Not detected',
      String(c.allSkills.length),
    ]),
  });

  finalizePdf(doc, 'talentmatch_resume_extraction_report.pdf');
}

export function downloadSkillAnalysisReport(
  candidates: CandidateRecord[],
  format: 'csv' | 'pdf',
  sourceMode: DataSourceMode
) {
  const counts = new Map<string, { category: string; count: number; candidates: string[] }>();
  for (const c of candidates) {
    for (const cat of SKILL_CATEGORIES) {
      for (const skill of c.skillsByCategory[cat]) {
        const entry = counts.get(skill) ?? { category: cat, count: 0, candidates: [] };
        entry.count += 1;
        entry.candidates.push(c.name);
        counts.set(skill, entry);
      }
    }
  }

  const rows = Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([skill, info]) => ({
      skill,
      category: info.category,
      count: info.count,
      share: candidates.length > 0 ? `${Math.round((info.count / candidates.length) * 1000) / 10}%` : '0%',
      candidates: info.candidates.join(', '),
    }));

  if (format === 'csv') {
    exportCsvReport(
      'talentmatch_skill_analysis_report.csv',
      ['Skill', 'Category', 'Candidate Count', 'Coverage %', 'Candidates'],
      rows.map((r) => [r.skill, r.category, r.count, r.share, r.candidates])
    );
    return;
  }

  const { doc, startY } = createBrandedPdf(
    'Technical Skill Identification Report',
    `${rows.length} unique skills extracted across ${candidates.length} candidates`,
    sourceMode
  );

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY,
    head: [['Skill', 'Category', 'Count', 'Coverage', 'Candidates']],
    body: rows.map((r) => [r.skill, r.category, String(r.count), r.share, r.candidates]),
  });

  finalizePdf(doc, 'talentmatch_skill_analysis_report.pdf');
}

export function downloadDomainClassificationReport(
  candidates: CandidateRecord[],
  format: 'csv' | 'pdf',
  sourceMode: DataSourceMode
) {
  if (format === 'csv') {
    exportCsvReport(
      'talentmatch_domain_classification_report.csv',
      ['ID', 'Name', 'Predicted Domain', 'Classification Method', 'Margin (pts)', 'Top Evidence'],
      candidates.map((c) => [
        c.id,
        c.name,
        c.domainClassification.predictedDomain,
        c.domainClassification.method,
        c.domainClassification.topMarginPoints,
        c.domainClassification.breakdown[0]?.matchedSkills.slice(0, 6).join('; ') ?? '',
      ])
    );
    return;
  }

  const { doc, startY } = createBrandedPdf(
    'Domain Classification Report',
    'Rule-based weighted skill-evidence classification across 4 domains',
    sourceMode
  );

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY,
    head: [['ID', 'Candidate', 'Predicted Domain', 'Margin', 'Evidence Signals']],
    body: candidates.map((c) => [
      c.id,
      c.name,
      c.domainClassification.predictedDomain,
      `+${c.domainClassification.topMarginPoints} pts`,
      c.domainClassification.breakdown[0]?.matchedSkills.slice(0, 5).join(', ') ?? 'None',
    ]),
  });

  finalizePdf(doc, 'talentmatch_domain_classification_report.pdf');
}

export function downloadRoleMatchingReport(
  role: JobRole,
  results: RoleMatchResult[],
  format: 'csv' | 'pdf',
  sourceMode: DataSourceMode
) {
  const safeRole = role.title.replace(/[^a-z0-9]+/gi, '_').toLowerCase();

  if (format === 'csv') {
    exportCsvReport(
      `talentmatch_role_matching_${safeRole}.csv`,
      [
        'Rank',
        'Candidate ID',
        'Candidate Name',
        'Role',
        'Keyword Score (%)',
        'TF-IDF Cosine (%)',
        'Reference Index (%)',
        'Matched Skills',
        'Missing Skills',
      ],
      results.map((r, idx) => [
        idx + 1,
        r.candidateId,
        r.candidateName,
        r.roleTitle,
        r.keywordScore,
        r.tfidfCosineScore,
        r.compositeReferenceScore,
        r.matchedSkills.join('; '),
        r.missingSkills.join('; '),
      ])
    );
    return;
  }

  const { doc, startY } = createBrandedPdf(
    `Role Matching Report — ${role.title}`,
    `Required Skills: ${role.requiredSkills.join(', ')}`,
    sourceMode
  );

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY,
    head: [['Rank', 'Candidate', 'Keyword %', 'TF-IDF %', 'Matched Skills', 'Missing Skills']],
    body: results.map((r, idx) => [
      String(idx + 1),
      r.candidateName,
      `${r.keywordScore.toFixed(1)}%`,
      `${r.tfidfCosineScore.toFixed(1)}%`,
      r.matchedSkills.join(', ') || 'None',
      r.missingSkills.join(', ') || 'None',
    ]),
  });

  finalizePdf(doc, `talentmatch_role_matching_${safeRole}.pdf`);
}

export function downloadCandidateComparisonReport(
  role: JobRole,
  candidates: CandidateRecord[],
  results: RoleMatchResult[],
  format: 'csv' | 'pdf',
  sourceMode: DataSourceMode
) {
  const resultMap = new Map(results.map((r) => [r.candidateId, r]));

  if (format === 'csv') {
    exportCsvReport(
      'talentmatch_candidate_comparison_report.csv',
      [
        'Candidate ID',
        'Name',
        'Domain',
        'Education',
        'Experience Level',
        'Total Skills',
        'Target Role',
        'Keyword Score (%)',
        'TF-IDF Cosine (%)',
        'Matched Skills',
        'Missing Skills',
      ],
      candidates.map((c) => {
        const m = resultMap.get(c.id);
        return [
          c.id,
          c.name,
          c.domainClassification.predictedDomain,
          c.education[0] ?? 'Not detected',
          c.experienceLevel,
          c.allSkills.length,
          role.title,
          m?.keywordScore ?? 0,
          m?.tfidfCosineScore ?? 0,
          m?.matchedSkills.join('; ') ?? '',
          m?.missingSkills.join('; ') ?? '',
        ];
      })
    );
    return;
  }

  const { doc, startY } = createBrandedPdf(
    `Candidate Comparison Report — ${role.title}`,
    `Comparing ${candidates.length} selected candidates side by side`,
    sourceMode
  );

  autoTable(doc, {
    ...PDF_TABLE_THEME,
    startY,
    head: [['Candidate', 'Domain', 'Experience', 'Keyword %', 'TF-IDF %', 'Missing Skills']],
    body: candidates.map((c) => {
      const m = resultMap.get(c.id);
      return [
        c.name,
        c.domainClassification.predictedDomain,
        c.experienceLevel,
        `${(m?.keywordScore ?? 0).toFixed(1)}%`,
        `${(m?.tfidfCosineScore ?? 0).toFixed(1)}%`,
        m?.missingSkills.join(', ') || 'None',
      ];
    }),
  });

  finalizePdf(doc, 'talentmatch_candidate_comparison_report.pdf');
}
