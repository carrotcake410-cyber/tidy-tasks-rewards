import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props { nombre?: string; tarea?: string; ambiente?: string }

function TareaCompletada({ nombre = "", tarea = "una tarea", ambiente = "" }: Props) {
  return (
    <Html lang="es">
      <Head />
      <Preview>Tarea completada: {tarea}</Preview>
      <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ padding: "24px", maxWidth: "520px" }}>
          <Text style={{ color: "#1d63c4", fontWeight: "bold", fontSize: "16px", margin: 0 }}>Superlimpi.app</Text>
          <Heading style={{ color: "#16a36e", fontSize: "22px" }}>✅ Tarea completada</Heading>
          <Text style={{ fontSize: "15px", color: "#222" }}>
            {nombre ? `Hola, ${nombre}. ` : ""}Se completó la tarea <strong>{tarea}</strong>{ambiente ? ` en ${ambiente}` : ""}.
          </Text>
          <Text style={{ fontSize: "13px", color: "#666" }}>Limpieza con Superpoderes · Superlimpi.app</Text>
        </Container>
      </Body>
    </Html>
  );
}

export const template = {
  component: TareaCompletada,
  subject: (d) => `Tarea completada: ${d["tarea"] ?? "Superlimpi.app"}`,
  displayName: "Tarea completada",
  previewData: { nombre: "María", tarea: "Limpiar la cocina", ambiente: "Hogar · Cocina" },
} satisfies TemplateEntry;
