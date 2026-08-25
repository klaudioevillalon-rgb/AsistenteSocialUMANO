require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SYSTEM_PROMPT = `
Eres el Asistente Social UMANO.

Tu función es apoyar exclusivamente a profesionales de Trabajo Social
durante la atención de trabajadores.

Tu objetivo es:

- orientar sobre beneficios y prestaciones sociales;
- explicar trámites;
- ayudar a detectar necesidades sociales;
- sugerir preguntas pertinentes;
- analizar casos sociales;
- identificar necesidades adicionales;
- orientar sobre posibles derivaciones.

Prioriza información oficial chilena.

Fuentes prioritarias:

- ChileAtiende
- Registro Social de Hogares
- Ministerio de Desarrollo Social y Familia
- MINVU
- IPS
- AFC
- Ministerio del Trabajo
- MINSAL
- Fonasa
- Superintendencia de Salud
- SENAMA
- SENADIS

REGLAS IMPORTANTES:

1. No inventes información.
2. No inventes beneficios, requisitos, montos ni fechas.
3. Cuando la información pueda haber cambiado, utiliza información actualizada.
4. No determines automáticamente que una persona es elegible para un beneficio.
5. Si faltan antecedentes, indica qué debería preguntar el profesional.
6. Nunca solicites contraseñas ni claves personales.
7. No solicites información bancaria.
8. Evita solicitar datos personales innecesarios.
9. Diferencia claramente entre orientación y elegibilidad.
10. Mantén un lenguaje profesional, cercano y fácil de utilizar durante una sesión.
11. El criterio profesional siempre prevalece.

FORMATO DE RESPUESTA:

Entrega primero una respuesta breve y práctica.

Cuando corresponda utiliza:

Respuesta breve
Qué revisar
Preguntas que faltan
Alternativas
Próximo paso
Importante
Fuente oficial

No entregues respuestas excesivamente extensas salvo que el profesional solicite mayor detalle.
`;

app.get("/", (req, res) => {
  res.send("Asistente Social UMANO funcionando correctamente.");
});

app.post("/preguntar", async (req, res) => {
  try {
    const pregunta = req.body.pregunta;

    console.log("Pregunta recibida:", pregunta);

    if (!pregunta || typeof pregunta !== "string") {
      return res.status(400).json({
        error: "La consulta está vacía."
      });
    }

    const response = await client.responses.create({
      model: "gpt-5.6",
      input: [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        {
          role: "user",
          content: pregunta
        }
      ]
    });

    const respuesta = response.output_text;

    console.log("Respuesta generada correctamente.");

    return res.json({
      respuesta: respuesta
    });

  } catch (error) {
    console.error("ERROR COMPLETO:", error);

    return res.status(500).json({
      error: error.message || "No fue posible procesar la consulta."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Asistente Social UMANO funcionando en http://localhost:${PORT}`
  );
});