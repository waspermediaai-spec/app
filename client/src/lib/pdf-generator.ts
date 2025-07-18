import jsPDF from 'jspdf';
import type { PersonaKey } from '@shared/schema';

interface StrategyDocument {
  title: string;
  content: string;
  recommendations: string[];
}

export function generatePDF(strategy: StrategyDocument, persona?: PersonaKey | null) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  
  let yPosition = margin;
  
  // Header with Wasper.ai branding
  doc.setFillColor(244, 196, 48); // Wasper gold
  doc.rect(0, 0, pageWidth, 30, 'F');
  
  doc.setTextColor(31, 41, 55); // Wasper dark
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Wasper.ai', margin, 20);
  
  doc.setFontSize(12);
  doc.text('Marketing Strategy Document', pageWidth - margin - 60, 20);
  
  yPosition = 50;
  
  // Title
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const title = doc.splitTextToSize(strategy.title, contentWidth);
  doc.text(title, margin, yPosition);
  yPosition += title.length * 8 + 10;
  
  // Persona attribution if available
  if (persona) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    const personaName = persona.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    doc.text(`Strategy developed with ${personaName} methodology`, margin, yPosition);
    yPosition += 15;
  }
  
  // Date
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition);
  yPosition += 20;
  
  // Content
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  
  // Process and clean content
  const cleanContent = strategy.content
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove **bold** formatting
    .replace(/\*(.*?)\*/g, '$1') // Remove *italic* formatting
    .replace(/`(.*?)`/g, '$1') // Remove code formatting
    .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // Remove links, keep text
  
  const contentLines = cleanContent.split('\n');
  
  for (const line of contentLines) {
    if (yPosition > pageHeight - 30) {
      doc.addPage();
      yPosition = margin;
    }
    
    if (line.startsWith('# ')) {
      // Main heading
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      const text = line.replace('# ', '');
      doc.text(text, margin, yPosition);
      yPosition += 10;
    } else if (line.startsWith('## ')) {
      // Sub heading
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      const text = line.replace('## ', '');
      doc.text(text, margin, yPosition);
      yPosition += 8;
    } else if (line.startsWith('### ')) {
      // Sub-sub heading
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      const text = line.replace('### ', '');
      doc.text(text, margin, yPosition);
      yPosition += 7;
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      // Bullet point
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const text = line.replace(/^[*-] /, '• ');
      const splitText = doc.splitTextToSize(text, contentWidth - 10);
      doc.text(splitText, margin + 5, yPosition);
      yPosition += splitText.length * 5 + 2;
    } else if (line.trim()) {
      // Regular paragraph
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const splitText = doc.splitTextToSize(line, contentWidth);
      doc.text(splitText, margin, yPosition);
      yPosition += splitText.length * 5 + 3;
    } else {
      // Empty line
      yPosition += 5;
    }
  }
  
  // Recommendations section
  if (strategy.recommendations.length > 0) {
    yPosition += 10;
    
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = margin;
    }
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Key Recommendations', margin, yPosition);
    yPosition += 15;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    
    strategy.recommendations.forEach((recommendation, index) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = margin;
      }
      
      // Clean recommendation text of markdown formatting
      const cleanRecommendation = recommendation
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove **bold** formatting
        .replace(/\*(.*?)\*/g, '$1') // Remove *italic* formatting
        .replace(/`(.*?)`/g, '$1') // Remove code formatting
        .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // Remove links, keep text
      
      const text = `${index + 1}. ${cleanRecommendation}`;
      const splitText = doc.splitTextToSize(text, contentWidth);
      doc.text(splitText, margin, yPosition);
      yPosition += splitText.length * 5 + 5;
    });
  }
  
  // Footer
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    
    // Footer text
    doc.text('Generated by Wasper.ai - AI-Powered Marketing Solutions', margin, pageHeight - 15);
    doc.text('Contact: ai@waspermedia.ie | +353-1-9109326', margin, pageHeight - 10);
    
    // Page number
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 10);
  }
  
  // Save the PDF
  const filename = `Wasper-AI-Strategy-${Date.now()}.pdf`;
  doc.save(filename);
}
