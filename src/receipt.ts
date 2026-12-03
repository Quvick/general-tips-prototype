/** A fake tip receipt as a one-page PDF. No library: the PDF holds only text and lines. */

type Receipt = { restaurant: string; amount: number; date: Date; paymentId: string };

/** PDF strings need escaped brackets. Standard fonts know only Latin-1, so other characters become "?". */
const pdfText = (text: string) => text.replace(/[\\()]/g, (c) => `\\${c}`).replace(/[^\x20-\x7e]/g, '?');

const text = (font: 'F1' | 'F2', size: number, x: number, y: number, value: string) =>
	`BT /${font} ${size} Tf ${x} ${y} Td (${pdfText(value)}) Tj ET`;

const formatDate = (date: Date) =>
	date.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const newPaymentId = () => `TIP-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

const buildPdf = ({ restaurant, amount, date, paymentId }: Receipt) => {
	const rows = [
		['Restaurant', restaurant],
		['Paid to', 'The team'],
		['Date', formatDate(date)],
		['Payment ID', paymentId],
		['Payment method', 'Card'],
	];
	const content = [
		text('F2', 22, 56, 770, restaurant),
		text('F1', 13, 56, 748, 'Tip receipt'),
		'0.9 G 1 w 56 728 m 539 728 l S',
		...rows.flatMap(([label, value], i) => [text('F1', 11, 56, 700 - i * 24, label), text('F1', 11, 220, 700 - i * 24, value)]),
		'56 570 m 539 570 l S',
		text('F2', 14, 56, 545, 'Total'),
		text('F2', 14, 220, 545, `EUR ${amount.toFixed(2)}`),
		text('F1', 8, 56, 60, 'Prototype receipt. Not a real payment document.'),
	].join('\n');

	const objects = [
		'<< /Type /Catalog /Pages 2 0 R >>',
		'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
		'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
		'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
		'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
		`<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
	];

	// The cross-reference table needs the byte offset of each object. All text is ASCII, so length = bytes.
	let pdf = '%PDF-1.4\n';
	const offsets = objects.map((body, i) => {
		const offset = pdf.length;
		pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
		return offset;
	});
	const xref = pdf.length;
	pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
	pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
	return new Blob([pdf], { type: 'application/pdf' });
};

export const downloadReceipt = (receipt: Receipt) => {
	const url = URL.createObjectURL(buildPdf(receipt));
	const link = document.createElement('a');
	link.href = url;
	link.download = `${receipt.paymentId}.pdf`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	// Safari reads the file after the click returns, so the URL lives a little longer.
	window.setTimeout(() => URL.revokeObjectURL(url), 10000);
};
