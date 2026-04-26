const TOTAL_CHAPTERS = 81;
const DEFAULT_PDF_BASE_PATH = "/pdfs/the-battle-begins";

const normalizeBasePath = (path) => {
  if (!path || typeof path !== "string") {
    return DEFAULT_PDF_BASE_PATH;
  }
  return path.replace(/\/+$/, "");
};

const buildPdfUrl = (chapterNumber, basePath) => {
  const chapterTag = String(chapterNumber).padStart(3, "0");
  return `${basePath}/chapter-${chapterTag}.pdf`;
};

const chapterTitles = {};

const pdfBasePath = normalizeBasePath(import.meta.env.VITE_TBB_PDF_BASE_PATH || DEFAULT_PDF_BASE_PATH);

export const theBattleBeginsChapters = Array.from({ length: TOTAL_CHAPTERS }, (_, index) => {
  const chapterNumber = index + 1;

  return {
    id: `tbb-chapter-${chapterNumber}`,
    number: chapterNumber,
    title: chapterTitles[chapterNumber] || `Chapter ${chapterNumber}`,
    pdfUrl: buildPdfUrl(chapterNumber, pdfBasePath),
  };
});

export const totalTheBattleBeginsChapters = TOTAL_CHAPTERS;
