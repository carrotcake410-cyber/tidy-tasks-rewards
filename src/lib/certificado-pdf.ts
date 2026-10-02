/** Enlace a la tienda externa donde se vende el curso con certificación en PDF. Vacío = aún no disponible. */
export const TIENDA_CURSO_URL = "";

type Cert = { display_name: string; specialty: string; verification_code: string; issued_at: string; learned_techniques: string[] };

export async function descargarCertificadoPDF(cert: Cert) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297, H = 210;
  const azul: [number, number, number] = [29, 99, 196];
  const verde: [number, number, number] = [22, 163, 110];
  const rojo: [number, number, number] = [214, 40, 57];

  doc.setDrawColor(...azul); doc.setLineWidth(3); doc.rect(8, 8, W - 16, H - 16);
  doc.setDrawColor(...verde); doc.setLineWidth(0.8); doc.rect(13, 13, W - 26, H - 26);

  doc.setTextColor(...azul); doc.setFont("helvetica", "bold"); doc.setFontSize(16);
  doc.text("Superlimpi.app", W / 2, 32, { align: "center" });
  doc.setTextColor(90); doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  doc.text("Limpieza con Superpoderes", W / 2, 38, { align: "center" });

  doc.setTextColor(...azul); doc.setFont("helvetica", "bold"); doc.setFontSize(30);
  doc.text("CERTIFICACIÓN OFICIAL", W / 2, 58, { align: "center" });
  doc.setFontSize(14); doc.setTextColor(...verde);
  doc.text(cert.specialty, W / 2, 68, { align: "center" });

  doc.setTextColor(60); doc.setFont("helvetica", "normal"); doc.setFontSize(12);
  doc.text("Se otorga a", W / 2, 84, { align: "center" });
  doc.setTextColor(20); doc.setFont("helvetica", "bold"); doc.setFontSize(26);
  doc.text(cert.display_name, W / 2, 98, { align: "center" });

  doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(50);
  const frase = "Quien obtiene esta certificación está calificado para aplicar técnicas de limpieza profesional en hogares, oficinas, comercios y establecimientos de todo tipo.";
  doc.text(doc.splitTextToSize(frase, 200), W / 2, 112, { align: "center" });

  const fecha = new Date(cert.issued_at).toLocaleDateString("es", { dateStyle: "long" });
  doc.setFontSize(11);
  doc.text(`Fecha de emisión: ${fecha}`, 40, 160);
  doc.text(`Código de verificación: ${cert.verification_code}`, 40, 168);
  doc.setFontSize(9); doc.setTextColor(110);
  doc.text(`Verifica en ${typeof window !== "undefined" ? window.location.origin : ""}/verificar`, 40, 175);
  doc.text(`${cert.learned_techniques.length} técnicas acreditadas`, 40, 181);

  // Sello oficial
  const cx = W - 62, cy = 162;
  doc.setDrawColor(...rojo); doc.setLineWidth(1.5); doc.circle(cx, cy, 20);
  doc.setLineWidth(0.5); doc.circle(cx, cy, 17);
  doc.setTextColor(...rojo); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
  doc.text("SELLO OFICIAL", cx, cy - 5, { align: "center" });
  doc.setFontSize(10); doc.text("Superlimpi.app", cx, cy + 1, { align: "center" });
  doc.setFontSize(14); doc.text("★", cx, cy + 9, { align: "center" });

  doc.save(`Certificado-Superlimpi-${cert.verification_code}.pdf`);
}
