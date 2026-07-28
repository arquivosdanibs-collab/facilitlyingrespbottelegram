import { jsPDF } from 'jspdf';
import { Ebook } from '../types';
import { convertSvgToPngDataUrl } from './imageGenerator';

export async function generateEbookPDF(ebook: Ebook): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  // Convert Cover image (SVG or Remote URL) to PNG for jsPDF compatibility
  let coverPng = ebook.coverImageUrl;
  if (coverPng) {
    try {
      coverPng = await convertSvgToPngDataUrl(coverPng, 800, 1060);
    } catch (e) {
      console.warn('Cover image conversion failed, skipping cover image:', e);
    }
  }

  // --- CAPA (COVER PAGE) ---
  const coverColor = ebook.coverColorHex || '#0f172a';
  doc.setFillColor(coverColor);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative border frame
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.8);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Inner double border for eBook look
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.2);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

  // Decorative Header Tag
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, 20, contentWidth, 8, 2, 2, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`FACILITLYING EBOOK • ${ebook.niche.toUpperCase()}`, pageWidth / 2, 25.5, { align: 'center' });

  // Book Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  const titleLines = doc.splitTextToSize(ebook.title, contentWidth - 10);
  let titleY = 44;
  doc.text(titleLines, pageWidth / 2, titleY, { align: 'center' });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(226, 232, 240);
  const subtitleLines = doc.splitTextToSize(ebook.subtitle || `Guia definitivo sobre ${ebook.topic}`, contentWidth - 20);
  let subY = titleY + (titleLines.length * 9) + 6;
  doc.text(subtitleLines, pageWidth / 2, subY, { align: 'center' });

  // Render Cover Photo/Graphic
  let imgY = subY + (subtitleLines.length * 6) + 8;
  if (coverPng) {
    try {
      doc.addImage(coverPng, 'PNG', margin + 10, imgY, contentWidth - 20, 85);
      // Image frame border
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.6);
      doc.rect(margin + 10, imgY, contentWidth - 20, 85);
    } catch (err) {
      console.warn('Could not add cover image to PDF:', err);
    }
  }

  // Author Box at bottom
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin + 15, pageHeight - 62, contentWidth - 30, 30, 4, 4, 'F');
  
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('AUTOR(A) / ESPECIALISTA', pageWidth / 2, pageHeight - 51, { align: 'center' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(14, 165, 233);
  doc.text(ebook.author, pageWidth / 2, pageHeight - 42, { align: 'center' });

  // Footer Tag
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('Gerado por Facilitlying • Automação & IA de Vendas', pageWidth / 2, pageHeight - 16, { align: 'center' });

  // Helper function to draw page frames and backgrounds on content pages
  const addPageDecorations = () => {
    // Subtle page background tint
    doc.setFillColor(250, 250, 250);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Stylish Page Outer Frame
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

    // Accent line at top
    doc.setFillColor(14, 165, 233);
    doc.rect(10, 10, pageWidth - 20, 2, 'F');
  };

  // --- SUMÁRIO (TABLE OF CONTENTS) ---
  doc.addPage();
  let currentPage = 2;
  addPageDecorations();

  // Header Bar
  doc.setFillColor(241, 245, 249);
  doc.rect(10, 12, pageWidth - 20, 16, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('FACILITLYING EBOOK', margin, 22);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(ebook.title.slice(0, 42), pageWidth - margin, 22, { align: 'right' });

  // Title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Índice / Sumário', margin, 42);

  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(1.2);
  doc.line(margin, 46, margin + 40, 46);

  let tocY = 58;
  for (let idx = 0; idx < ebook.chapters.length; idx++) {
    const chap = ebook.chapters[idx];
    
    const chapTitleLines = doc.splitTextToSize(chap.title, contentWidth - 35);
    const summaryLines = doc.splitTextToSize(chap.summary, contentWidth - 35);
    const itemHeight = Math.max(16, (chapTitleLines.length * 6) + (summaryLines.length * 4.5) + 6);

    if (tocY + itemHeight > pageHeight - 28) {
      addFooter(doc, currentPage, ebook.title);
      doc.addPage();
      currentPage++;
      addPageDecorations();
      tocY = 38;
    }

    doc.setFillColor(224, 242, 254);
    doc.roundedRect(margin, tocY, 28, 8, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(3, 105, 161);
    doc.text(`CAP. ${idx + 1}`, margin + 14, tocY + 5.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text(chapTitleLines, margin + 32, tocY + 5.5);

    const titleOffset = chapTitleLines.length * 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(summaryLines, margin + 32, tocY + 5.5 + titleOffset);

    tocY += itemHeight + 6;
  }

  addFooter(doc, currentPage, ebook.title);

  // --- CONTEÚDO DOS CAPÍTULOS ---
  for (let cIdx = 0; cIdx < ebook.chapters.length; cIdx++) {
    const chap = ebook.chapters[cIdx];
    doc.addPage();
    currentPage++;
    addPageDecorations();

    // Header Bar
    doc.setFillColor(241, 245, 249);
    doc.rect(10, 12, pageWidth - 20, 16, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`CAPÍTULO ${chap.chapterNumber}`, margin, 22);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(ebook.title.slice(0, 42), pageWidth - margin, 22, { align: 'right' });

    // Chapter Title Banner Box
    let y = 38;
    const mainTitleLines = doc.splitTextToSize(chap.title, contentWidth - 12);
    const titleBoxHeight = Math.max(18, 10 + (mainTitleLines.length * 6.5));

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(14, 165, 233);
    doc.setLineWidth(1);
    doc.roundedRect(margin, y, contentWidth, titleBoxHeight, 3, 3, 'FD');

    doc.setTextColor(3, 105, 161);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(mainTitleLines, margin + 6, y + 8.5);

    y += titleBoxHeight + 8;

    // Convert SVG/Remote Image to PNG
    let chapPng = chap.imageUrl;
    if (chapPng) {
      try {
        chapPng = await convertSvgToPngDataUrl(chapPng, 600, 400);
      } catch (e) {
        console.warn('Chapter image conversion failed:', e);
      }
    }

    // Render Chapter Photo/Illustration if available
    if (chapPng) {
      try {
        if (y + 58 > pageHeight - 28) {
          addFooter(doc, currentPage, ebook.title);
          doc.addPage();
          currentPage++;
          addPageDecorations();
          y = 36;
        }

        doc.addImage(chapPng, 'PNG', margin, y, contentWidth, 54);
        
        // Image Frame Accent
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.5);
        doc.rect(margin, y, contentWidth, 54);

        y += 62;
      } catch (e) {
        console.warn('Could not add chapter image to PDF:', e);
      }
    }

    // Chapter Body Paragraphs
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    const paragraphs = chap.content.split('\n\n');

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      const p = paragraphs[pIdx];
      if (!p.trim()) continue;

      const lines = doc.splitTextToSize(p.trim(), contentWidth);

      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        if (y > pageHeight - 28) {
          addFooter(doc, currentPage, ebook.title);
          doc.addPage();
          currentPage++;
          addPageDecorations();

          // Sub-header for multi-page chapter
          doc.setFillColor(241, 245, 249);
          doc.rect(10, 12, pageWidth - 20, 16, 'F');
          doc.setTextColor(100, 116, 139);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.text(`${chap.title} (continuação)`, margin, 22);

          doc.setTextColor(51, 65, 85);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          y = 38;
        }

        doc.text(lines[lIdx], margin, y);
        y += 5.5;
      }
      y += 4; // paragraph spacing
    }

    // Key Takeaways Box
    if (chap.keyTakeaways && chap.keyTakeaways.length > 0) {
      const processedTakeaways = chap.keyTakeaways.map(pt => doc.splitTextToSize(`✓ ${pt}`, contentWidth - 16));
      let totalLinesCount = 0;
      processedTakeaways.forEach(lines => { totalLinesCount += lines.length; });

      const boxHeight = 12 + (totalLinesCount * 5.5);

      if (y + boxHeight > pageHeight - 28) {
        addFooter(doc, currentPage, ebook.title);
        doc.addPage();
        currentPage++;
        addPageDecorations();
        y = 36;
      }

      doc.setFillColor(240, 249, 255);
      doc.setDrawColor(186, 230, 253);
      doc.setLineWidth(0.6);
      doc.roundedRect(margin, y, contentWidth, boxHeight, 3, 3, 'FD');

      doc.setTextColor(3, 105, 161);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('PONTOS-CHAVE DESTE CAPÍTULO:', margin + 6, y + 7.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);

      let tkY = y + 13.5;
      processedTakeaways.forEach((lines) => {
        lines.forEach((line: string) => {
          doc.text(line, margin + 8, tkY);
          tkY += 5.5;
        });
        tkY += 1;
      });

      y += boxHeight + 10;
    }

    addFooter(doc, currentPage, ebook.title);
  }

  // --- PÁGINA FINAL / CALL TO ACTION ---
  doc.addPage();
  currentPage++;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative border
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.6);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('Gostou deste Conteúdo?', pageWidth / 2, 55, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(203, 213, 225);
  const ctaDesc = doc.splitTextToSize(
    'Este eBook foi preparado para te ajudar a alcançar resultados reais e práticos. Quer se aprofundar ainda mais e transformar seu aprendizado em ação com a equipe Facilitlying?',
    contentWidth - 20
  );
  doc.text(ctaDesc, pageWidth / 2, 70, { align: 'center' });

  doc.setFillColor(14, 165, 233);
  doc.roundedRect(margin + 10, 105, contentWidth - 20, 42, 4, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('FALE CONOSCO NO WHATSAPP / ACESSE O TREINAMENTO', pageWidth / 2, 120, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Tire dúvidas e receba bônus exclusivos diretamente no Direct/WhatsApp', pageWidth / 2, 132, { align: 'center' });

  if (ebook.salesLink) {
    doc.setFontSize(10.5);
    doc.setTextColor(253, 224, 71);
    doc.text(`Link da Página de Vendas: ${ebook.salesLink}`, pageWidth / 2, 175, { align: 'center' });
  }

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8.5);
  doc.text('Facilitlying • Automação de Marketing, Vendas & IA', pageWidth / 2, pageHeight - 20, { align: 'center' });

  return doc;
}

function addFooter(doc: jsPDF, pageNum: number, ebookTitle: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Facilitlying AI Studio • ${ebookTitle.slice(0, 35)}`, margin, pageHeight - 13);
  doc.text(`Página ${pageNum}`, pageWidth - margin, pageHeight - 13, { align: 'right' });
}

export async function downloadEbookPDF(ebook: Ebook) {
  const doc = await generateEbookPDF(ebook);
  const fileName = `${ebook.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_facilitlying.pdf`;
  doc.save(fileName);
}

