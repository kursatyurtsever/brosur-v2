import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { LayoutBounds } from '../types';

export const exportToPdf = async (elementId: string, layout: LayoutBounds) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [layout.openWidth, layout.openHeight]
  });

  pdf.addImage(imgData, 'PNG', 0, 0, layout.openWidth, layout.openHeight);
  pdf.save('brosur-tasarim.pdf');
};