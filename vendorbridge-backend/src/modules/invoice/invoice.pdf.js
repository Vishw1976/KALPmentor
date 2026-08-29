import PDFDocument from 'pdfkit';

/**
 * Generates a styled Invoice PDF buffer
 * @param {Object} invoice - populated Invoice doc
 * @returns {Promise<Buffer>}
 */
export const generateInvoicePDFBuffer = (invoice) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Top Header Banner
      doc
        .rect(0, 0, doc.page.width, 90)
        .fill('#1E1B4B'); // Ink Indigo

      doc
        .fillColor('#FFFFFF')
        .fontSize(22)
        .font('Helvetica-Bold')
        .text('VENDORBRIDGE ERP', 40, 25)
        .fontSize(12)
        .font('Helvetica')
        .text('TAX INVOICE', 40, 52);

      doc
        .fillColor('#7C3AED') // Aurora Violet
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(invoice.invoiceNumber, doc.page.width - 220, 35, { align: 'right', width: 180 });

      doc.moveDown(3);

      // Meta Details Section
      const topY = 110;
      doc
        .fillColor('#1E1B4B')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('BILLED TO / VENDOR:', 40, topY)
        .font('Helvetica')
        .text(invoice.vendorRef?.companyName || 'Vendor Company', 40, topY + 15)
        .text(`Contact: ${invoice.vendorRef?.contactPerson || 'N/A'}`, 40, topY + 30)
        .text(`GSTIN: ${invoice.vendorRef?.gstNumber || 'N/A'}`, 40, topY + 45)
        .text(`Email: ${invoice.vendorRef?.email || 'N/A'}`, 40, topY + 60);

      doc
        .font('Helvetica-Bold')
        .text('INVOICE METRICS:', doc.page.width - 220, topY)
        .font('Helvetica')
        .text(`Invoice Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, doc.page.width - 220, topY + 15)
        .text(`PO Reference: ${invoice.poRef?.poNumber || 'N/A'}`, doc.page.width - 220, topY + 30)
        .text(`Status: ${invoice.status.toUpperCase()}`, doc.page.width - 220, topY + 45);

      // Line Items Table
      const tableTop = 200;
      doc
        .rect(40, tableTop, doc.page.width - 80, 24)
        .fill('#4338CA'); // Bridge Indigo

      doc
        .fillColor('#FFFFFF')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Description', 50, tableTop + 7)
        .text('Qty', 300, tableTop + 7)
        .text('Unit Price', 380, tableTop + 7)
        .text('Amount', 470, tableTop + 7);

      let currentY = tableTop + 28;

      invoice.items.forEach((item, index) => {
        const rowBg = index % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
        doc.rect(40, currentY - 4, doc.page.width - 80, 20).fill(rowBg);

        doc
          .fillColor('#334155')
          .fontSize(9)
          .font('Helvetica')
          .text(item.itemName, 50, currentY)
          .text(String(item.quantity), 300, currentY)
          .text(`$${Number(item.unitPrice).toFixed(2)}`, 380, currentY)
          .text(`$${Number(item.lineTotal).toFixed(2)}`, 470, currentY);

        currentY += 22;
      });

      // Subtotal, Tax & Grand Total Summary Box
      const summaryY = currentY + 20;
      const boxWidth = 240;
      const boxX = doc.page.width - boxWidth - 40;

      doc
        .rect(boxX, summaryY, boxWidth, 80)
        .fill('#F8FAFC');

      doc
        .fillColor('#475569')
        .fontSize(9)
        .font('Helvetica')
        .text('Subtotal:', boxX + 15, summaryY + 12)
        .text(`$${Number(invoice.subtotal).toFixed(2)}`, boxX + 130, summaryY + 12, { align: 'right', width: 95 })
        .text(`GST (${invoice.taxRate}%):`, boxX + 15, summaryY + 30)
        .text(`$${Number(invoice.taxAmount).toFixed(2)}`, boxX + 130, summaryY + 30, { align: 'right', width: 95 });

      doc
        .rect(boxX, summaryY + 48, boxWidth, 1)
        .fill('#CBD5E1');

      doc
        .fillColor('#1E1B4B')
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Grand Total:', boxX + 15, summaryY + 56)
        .fillColor('#059669')
        .fontSize(12)
        .text(`$${Number(invoice.grandTotal).toFixed(2)}`, boxX + 130, summaryY + 55, {
          align: 'right',
          width: 95,
        });

      // Footer
      doc
        .fillColor('#94A3B8')
        .fontSize(8)
        .font('Helvetica')
        .text(
          'Thank you for your business. For any invoice queries, contact procurement@vendorbridge.local',
          40,
          doc.page.height - 50,
          { align: 'center', width: doc.page.width - 80 }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
