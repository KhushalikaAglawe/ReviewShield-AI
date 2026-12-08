
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

const PURPLE = [109, 40, 217]
const DARK = [30, 41, 59]

function getStatistics(report) {
  const reviews = report?.reviews ?? []

  const total = reviews.length

  const count = (key, value) =>
    reviews.filter(item => item[key] === value).length

  const ratings = reviews
    .map(item => item.rating)
    .filter(value => value != null && value !== '')
    .map(Number)
    .filter(value =>
      Number.isFinite(value) &&
      value >= 1 &&
      value <= 5
    )

  const averageRating = ratings.length
    ? (
        ratings.reduce((a, b) => a + b, 0) /
        ratings.length
      ).toFixed(2)
    : 'N/A'

  const duplicateData =
    report?.duplicate_pairs ??
    report?.duplicates ??
    report?.duplicate_analysis?.pairs ??
    report?.duplicate_analysis?.duplicate_pairs

  const duplicates = Array.isArray(duplicateData)
    ? duplicateData
    : null

  const complaints = new Map()

  reviews.forEach(review => {
    const aspects = [
      ...(review.pain_points ?? []),
      ...(review.aspects ?? []).filter(
        item => item.sentiment === 'Negative'
      )
    ]

    const unique = new Set(
      aspects.map(item => item.aspect).filter(Boolean)
    )

    unique.forEach(aspect => {
      complaints.set(
        aspect,
        (complaints.get(aspect) ?? 0) + 1
      )
    })
  })

  const painPoints = [...complaints.entries()]
    .map(([aspect, count]) => ({ aspect, count }))
    .sort((a, b) => b.count - a.count)

  const ratingAnalytics =
    report?.rating_analysis ??
    report?.rating_analytics ??
    {}

  return {
    reviews,
    total,
    original: count('review_type', 'Original-like'),
    generated: count('review_type', 'Generated-like'),
    positive: count('sentiment', 'Positive'),
    negative: count('sentiment', 'Negative'),
    neutral: count('sentiment', 'Neutral'),
    low: count('risk_level', 'Low'),
    moderate: count('risk_level', 'Moderate'),
    high: count('risk_level', 'High'),
    critical: count('risk_level', 'Critical'),
    hasRisk: reviews.some(item => item.risk_level != null),
    mismatches: reviews.filter(
      item => item.rating_analysis?.mismatch === true
    ).length,
    averageRating,
    adjustedRating: ratingAnalytics.adjusted_rating ?? 'N/A',
    duplicates,
    painPoints
  }
}


function createDocument(title, datasetName) {
  const doc = new jsPDF()

  doc.setFillColor(...PURPLE)
  doc.rect(0, 0, 210, 6, 'F')

  doc.setTextColor(...PURPLE)
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.text('ReviewShield AI', 15, 22)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 116, 139)
  doc.text('REVIEW INTELLIGENCE PLATFORM', 15, 29)

  doc.setFontSize(19)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...DARK)
  doc.text(title, 15, 43)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  const datasetLines = doc.splitTextToSize(
    `Dataset: ${datasetName || 'Unnamed dataset'}`,
    180
  )

  doc.text(datasetLines, 15, 53)

  const dateY = 53 + datasetLines.length * 5

  doc.text(
    `Generated: ${new Date().toLocaleString()}`,
    15,
    dateY
  )

  return { doc, startY: dateY + 10 }
}


function addSection(doc, title, y) {
  if (y > 260) {
    doc.addPage()
    y = 20
  }

  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...PURPLE)
  doc.text(title, 15, y)

  return y + 7
}


function addParagraph(doc, text, y) {
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...DARK)

  const lines = doc.splitTextToSize(String(text), 180)

  lines.forEach(line => {
    if (y > 275) {
      doc.addPage()
      y = 20
    }

    doc.text(line, 15, y)
    y += 5
  })

  return y + 5
}


function addTable(doc, headers, rows, y) {
  autoTable(doc, {
    startY: y,
    head: [headers],
    body: rows,
    theme: 'grid',
    margin: {
      top: 18,
      bottom: 20,
      left: 15,
      right: 15
    },
    headStyles: {
      fillColor: PURPLE,
      textColor: 255
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
      overflow: 'linebreak'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    }
  })

  return doc.lastAutoTable.finalY + 12
}


function addFooters(doc) {
  const pages = doc.getNumberOfPages()

  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)

    doc.setDrawColor(220, 220, 230)
    doc.line(15, 282, 195, 282)

    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)

    doc.text(
      'ReviewShield AI | Decision Support Report',
      15,
      288
    )

    doc.text(
      `${i} / ${pages}`,
      195,
      288,
      { align: 'right' }
    )
  }
}


function addRiskSection(doc, stats, y) {
  y = addSection(doc, 'Risk Investigation', y)

  if (!stats.hasRisk) {
    return addParagraph(
      doc,
      'Risk assessment data is unavailable.',
      y
    )
  }

  y = addTable(
    doc,
    ['Risk Level', 'Review Count'],
    [
      ['Low', stats.low],
      ['Moderate', stats.moderate],
      ['High', stats.high],
      ['Critical', stats.critical]
    ],
    y
  )

  const priorityReviews = stats.reviews
    .filter(item =>
      ['High', 'Critical'].includes(item.risk_level)
    )
    .sort(
      (a, b) =>
        (b.risk_score ?? 0) - (a.risk_score ?? 0)
    )

  if (priorityReviews.length) {
    y = addSection(
      doc,
      'Top Priority Reviews (Maximum 20)',
      y
    )

    y = addTable(
      doc,
      ['Review', 'Score', 'Priority'],
      priorityReviews.slice(0, 20).map(item => [
        item.review ?? '',
        item.risk_score ?? 'N/A',
        item.risk_level
      ]),
      y
    )
  }

  return y
}


function addDuplicateSection(doc, stats, y) {
  y = addSection(doc, 'Duplicate Review Evidence', y)

  if (stats.duplicates === null) {
    return addParagraph(
      doc,
      'Duplicate pair data is unavailable.',
      y
    )
  }

  if (!stats.duplicates.length) {
    return addParagraph(
      doc,
      'No duplicate review pairs were detected.',
      y
    )
  }

  y = addParagraph(
    doc,
    `Total matched pairs: ${stats.duplicates.length}. Showing up to 20 pairs.`,
    y
  )

  return addTable(
    doc,
    ['Review A', 'Review B', 'Similarity'],
    stats.duplicates.slice(0, 20).map(pair => [
      pair.review_1 ?? 'Unavailable',
      pair.review_2 ?? 'Unavailable',
      pair.similarity != null
        ? `${pair.similarity}%`
        : 'N/A'
    ]),
    y
  )
}


function addProductSection(doc, stats, y) {
  y = addSection(doc, 'Product Intelligence', y)

  y = addTable(
    doc,
    ['Rating Metric', 'Value'],
    [
      ['Observed Average Rating', stats.averageRating],
      ['Model-Adjusted Rating', stats.adjustedRating]
    ],
    y
  )

  y = addSection(doc, 'Customer Pain Points', y)

  if (!stats.painPoints.length) {
    return addParagraph(
      doc,
      'No negative product aspects detected.',
      y
    )
  }

  y = addTable(
    doc,
    ['Product Aspect', 'Complaint Reviews'],
    stats.painPoints.map(item => [
      item.aspect,
      item.count
    ]),
    y
  )

  y = addSection(doc, 'Business Recommendations', y)

  stats.painPoints.slice(0, 5).forEach((item, index) => {
    y = addParagraph(
      doc,
      `${index + 1}. Investigate recurring ${item.aspect.toLowerCase()} complaints reported in ${item.count} reviews. Validate the underlying issue before taking corrective action.`,
      y
    )
  })

  return y
}


export function generatePDF(
  report,
  datasetName,
  type = 'executive'
) {
  if (!report || !Array.isArray(report.reviews)) {
    throw new Error('No analyzed dataset available.')
  }

  const stats = getStatistics(report)

  const titles = {
    executive: 'Executive Intelligence Report',
    risk: 'Risk Investigation Report',
    product: 'Product Intelligence Report'
  }

  const { doc, startY } = createDocument(
    titles[type] ?? titles.executive,
    datasetName
  )

  let y = startY

  y = addSection(doc, 'Dataset Overview', y)

  y = addTable(
    doc,
    ['Metric', 'Value'],
    [
      ['Total Reviews', stats.total],
      ['Original-like Reviews', stats.original],
      ['Generated-like Reviews', stats.generated],
      ['Average Rating', stats.averageRating],
      ['Rating Mismatches', stats.mismatches],
      ['Duplicate Pairs', stats.duplicates?.length ?? 'N/A']
    ],
    y
  )

  if (type === 'executive') {
    y = addSection(doc, 'Executive Summary', y)

    y = addParagraph(
      doc,
      `The dataset contains ${stats.total} analyzed reviews. The model classified ${stats.generated} as generated-like and ${stats.original} as original-like. These classifications reflect learned text patterns, not verified authenticity.`,
      y
    )

    y = addSection(doc, 'Customer Sentiment', y)

    y = addTable(
      doc,
      ['Sentiment', 'Review Count'],
      [
        ['Positive', stats.positive],
        ['Negative', stats.negative],
        ['Neutral', stats.neutral]
      ],
      y
    )
  }

  if (type === 'executive' || type === 'risk') {
    y = addRiskSection(doc, stats, y)
    y = addDuplicateSection(doc, stats, y)
  }

  if (type === 'executive' || type === 'product') {
    y = addProductSection(doc, stats, y)
  }

  y = addSection(doc, 'Methodology and Limitations', y)

  addParagraph(
    doc,
    'ReviewShield AI uses TF-IDF and Logistic Regression for text classification, VADER for sentiment analysis, rule-based aspect extraction and text similarity for duplicate detection. Risk scores and adjusted ratings are heuristic decision-support estimates. They do not establish review fraud. Human verification is required.',
    y
  )

  addFooters(doc)

  doc.save(`ReviewShield_${type}_report.pdf`)
}


export function exportJSON(report, datasetName) {
  if (!report) {
    throw new Error('No analyzed dataset available.')
  }

  const data = {
    platform: 'ReviewShield AI',
    dataset: datasetName,
    generated_at: new Date().toISOString(),
    disclaimer:
      'Model predictions are investigation indicators, not verified fraud evidence.',
    analysis: report
  }

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: 'application/json' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'ReviewShield_complete_analysis.json'

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
