import PDFDocument from 'pdfkit';

/**
 * Generates a styled Purchase Order PDF buffer
 * @param {Object} po - populated Purchase Order doc
 * @returns {Promise<Buffer>}
 */
export const generatePOPDFBuffer = (po) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Header Banner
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
        .text('PURCHASE ORDER', 40, 52);

      doc
        .fillColor('#06B6D4') // Signal Cyan
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(po.poNumber, doc.page.width - 200, 35, { align: 'right', width: 160 });

      doc.moveDown(3);

      // Meta Information Box
      const topY = 110;
      doc
        .fillColor('#1E1B4B')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('ISSUED TO:', 40, topY)
        .font('Helvetica')
        .text(po.vendorRef?.companyName || 'Vendor Company', 40, topY + 15)
        .text(`Contact: ${po.vendorRef?.contactPerson || 'N/A'}`, 40, topY + 30)
        .text(`GST: ${po.vendorRef?.gstNumber || 'N/A'}`, 40, topY + 45)
        .text(`Email: ${po.vendorRef?.email || 'N/A'}`, 40, topY + 60);

      doc
        .font('Helvetica-Bold')
        .text('ORDER DETAILS:', doc.page.width - 220, topY)
        .font('Helvetica')
        .text(`Date: ${new Date(po.createdAt).toLocaleDateString()}`, doc.page.width - 220, topY + 15)
        .text(`RFQ: ${po.rfqRef?.title || 'N/A'}`, doc.page.width - 220, topY + 30)
        .text(`Status: ${po.status.toUpperCase()}`, doc.page.width - 220, topY + 45);

      // Line items table
      const tableTop = 200;
      doc
        .rect(40, tableTop, doc.page.width - 80, 24)
        .fill('#4338CA'); // Bridge Indigo

      doc
        .fillColor('#FFFFFF')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Item Description', 50, tableTop + 7)
        .text('Qty', 300, tableTop + 7)
        .text('Unit Price', 380, tableTop + 7)
        .text('Total', 470, tableTop + 7);

      let currentY = tableTop + 28;

      po.items.forEach((item, index) => {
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

      // Total summary box
      doc.moveDown(2);
      const summaryY = currentY + 20;

      doc
        .rect(doc.page.width - 240, summaryY, 200, 35)
        .fill('#F1F5F9');

      doc
        .fillColor('#1E1B4B')
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Grand Total:', doc.page.width - 230, summaryY + 10)
        .fillColor('#059669')
        .fontSize(12)
        .text(`$${Number(po.totalAmount).toFixed(2)}`, doc.page.width - 120, summaryY + 10, {
          align: 'right',
          width: 70,
        });

      // Footer
      doc
        .fillColor('#94A3B8')
        .fontSize(8)
        .font('Helvetica')
        .text(
          'This is a system-generated Purchase Order by VendorBridge ERP. Authorized digitally.',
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
