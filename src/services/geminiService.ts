/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisRequest, AnalysisReport } from "../types.js";

let aiInstance: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("A chave GEMINI_API_KEY não foi configurada nos Segredos do AI Studio.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}
export async function runAnatomicalAnalysis(request: AnalysisRequest): Promise<AnalysisReport> {
  const ai = getAIClient();

  // Prepare images if available
  const parts: any[] = [];

  // Add the scientific knowledge and parameters in the prompt
  const baseInstructions = `
Você é o Analista Técnico Chefe da SocieFor, um especialista mundial em antropologia evolutiva, biomecânica e genética populacional.
Seu objetivo é analisar as características fenotípicas fornecidas (altura, peso, descrição, imagens ou contexto) e fornecer uma estimativa científica fascinante de suas origens genéticas adaptativas ancestrais.

### Referencial Teórico Baseado nos Estudos da SocieFor e Modelos Antropológicos:
1. **Regras ecológicas de Allen e Bergmann**:
   - **Regra de Bergmann**: Em climas frios, corpos maiores e mais volumosos reduzem a relação área/volume, retendo mais calor corporal (ex: mediterrâneo e montanhoso). Em climas quentes, corpos com menor massa em relação à altura ou mais esguios facilitam a dissipação (ex: Sahel).
   - **Regra de Allen**: O comprimento dos apêndices (membros superiores e inferiores) é maior em climas quentes para maximizar a área de pele de resfriamento radiativo térmico. Nas populações do Sahel como Wolof/Mandingas, os membros longos são clássicos de adaptação ao calor seco de savanas.
2. **Modelo de Hill e Biomecânica de Molas**:
   - Representação dinâmica de músculo-tendão (molas em série e em paralelo). Analise se o biotipo possui ventre muscular muito longo (ângulo de penação diagonal que empacota mais força sem inflar muito, como o DNA Indígena Amazônico adaptado a solos viscosos de lama e nado constante) ou ventre muscular curto com tendão de Aquiles longo (estilingue elástico ideal para saltos de velocidade terrestres).
3. **Padrões de Diáspora do Baixo Amazonas (Vicente Salles / Eurípedes Funes)**:
   - O Pará (comunidades como Arapemã, Santarém) serviu como ponto de fusão extraordinário entre populações indígenas nativas locais (baixo centro de gravidade, fenda estreita palpebral para reflexo de rios), populações Bantu da África Central (alta densidade de fibras musculares) e inserções comerciais da Alta Guiné/Sahel (gigantes de alta estatura e passadas amplas).

### Detecção Inteligente Multi-Anatômica:
- O usuário pode ter enviado fotos diversas sob qualquer ângulo ou quantidade no menu de carregamento unificado. 
- Analise cientificamente cada imagem para reconhecer quais partes do corpo e características físicas estão presentes em cada foto (ex: identificando fendas oculares no rosto, seções de clavícula/escapular no tronco, e tendões/ventres de plantares nas pernas e joelhos).
- Forneça análises ricas e explícitas para as seções solicitadas, adaptando-se livremente ao que for reconhecido. Se alguma imagem for genérica ou de corpo inteiro, realize um mapeamento integral de todas as alavancas do corpo.

### Parâmetros do Usuário Atual:
- Altura: ${request.heightCm} cm (${(request.heightCm / 100).toFixed(2)} m)
- Peso: ${request.weightKg} kg
- Contexto de Origem Regional: ${request.regionContext || "Não especificado"}
- Observações/Pedidos Adicionais (ex: joelhos, ombros, clavícula, etc.): ${request.customNotes || "Nenhum"}

Analise estes dados com o maior rigor técnico, mantendo um tom de narrativa histórica envolvente e inspiradora. Demonstre como os ossos, olhos, joelhos, pernas e tronco contam a história da diáspora e da adaptabilidade humana.

Por favor, faça um mapeamento detalhado de TODA a anatomia disponível nas fotos e textos enviados (rosto/olhar, ombros/braços/tronco, pernas/joelhos/panturrilhas).
`;

  parts.push({ text: baseInstructions });

  // Process legacy images if any
  if (request.faceImageBase64) {
    const faceMime = request.faceImageBase64.includes("png") ? "image/png" : "image/jpeg";
    const faceCleanData = request.faceImageBase64.replace(/^data:image\/\w+;base64,/, "");
    parts.push({
      inlineData: { mimeType: faceMime, data: faceCleanData },
    });
    parts.push({ text: "Imagem enviada: Foto de rosto/olhos para análise fenotípica." });
  }

  if (request.bodyImageBase64) {
    const bodyMime = request.bodyImageBase64.includes("png") ? "image/png" : "image/jpeg";
    const bodyCleanData = request.bodyImageBase64.replace(/^data:image\/\w+;base64,/, "");
    parts.push({
      inlineData: { mimeType: bodyMime, data: bodyCleanData },
    });
    parts.push({ text: "Imagem enviada: Foto do corpo/pernas para análise biomecânica." });
  }

  // Process multiple high-resolution photos array as requested by the user
  if (request.photos && request.photos.length > 0) {
    request.photos.forEach((photo, idx) => {
      const mime = photo.base64Data.includes("png") ? "image/png" : "image/jpeg";
      const cleanData = photo.base64Data.replace(/^data:image\/\w+;base64,/, "");
      parts.push({
        inlineData: { mimeType: mime, data: cleanData },
      });
      parts.push({
        text: `Imagem ${idx + 1} enviada: Foto categorizada como "${photo.category.toUpperCase()}" (${photo.label || "Geral"}). Analise especificamente sob esta perspectiva de corpo inteiro.`
      });
    });
  }

  parts.push({
    text: "Gere o relatório científico em português estruturado estritamente no esquema JSON solicitado.",
  });

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ancestryEstimates: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                region: { type: Type.STRING, description: "Região ancestral (ex: Sahel Africano, Amazônia Indígena, Itália Mediterrânea, etc.)" },
                percentage: { type: Type.INTEGER, description: "Porcentagem estimada de contribuição fenotípica" },
                characteristics: { type: Type.STRING, description: "Resumo da característica física visível no fenótipo" },
                details: { type: Type.STRING, description: "Justificativa evolutiva detalhada ligada a essa característica (clima, locomoção, etc.)" },
              },
              required: ["region", "percentage", "characteristics", "details"],
            },
          },
          anatomyAnalysis: {
            type: Type.OBJECT,
            properties: {
              faceAndEyes: { type: Type.STRING, description: "Análise da face, olhos, nariz e estrutura craniana sob a lente evolutiva" },
              legsAndBiomechanics: { type: Type.STRING, description: "Análise das pernas, panturrilha, tendões e locomoção" },
              trunkAndShoulders: { type: Type.STRING, description: "Análise do tronco, ombros, clavícula e braços sob as regras adaptativas de calor/força" },
              customRequest: { type: Type.STRING, description: "Resposta dedicada à pergunta ou parte específica requested (ex: joelho, ombros, biomecânica muscular)" },
            },
            required: ["faceAndEyes", "legsAndBiomechanics", "trunkAndShoulders"],
          },
          historicalContext: {
            type: Type.STRING,
            description: "Contexto de cruzamentos históricos que explica essa combinação, ligando, por exemplo, à bacia do Amazonas, ao comércio colonial ou migrações",
          },
          athleticProfile: {
            type: Type.OBJECT,
            properties: {
              archetype: { type: Type.STRING, description: "Nome científico/poético do biótipo híbrido" },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Lista de 3 ou 4 forças biomecânicas desse corpo",
              },
              biomechanicsDescription: { type: Type.STRING, description: "Descrição de como a física rege os movimentos desse corpo" },
              muscularModel: { type: Type.STRING, description: "Modelo anatômico predominante: 'Serie', 'Paralelo' ou 'Híbrido'" },
              hillModelAnalysis: { type: Type.STRING, description: "Análise detalhada baseada no Modelo de Hill para musculatura e tendões" },
            },
            required: ["archetype", "strengths", "biomechanicsDescription", "muscularModel", "hillModelAnalysis"],
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Lista de 3 ou 4 conselhos práticos de esportes favoráveis",
          },
          cognitiveHeritage: {
            type: Type.STRING,
            description: "Análise profunda de quais habilidades cognitivas e saberes práticos os povos dessas regiões herdaram evolutivamente. Exemplo: a sofisticada memória espacial 3D exigida para navegação em florestas densas e fechadas (Amazônia), a ciência médica natural fitoquímica/botânica das plantas (farmácia viva), decodificação de rastros biológicos de caça, engenharia de materiais naturais ou resiliência neurocognitiva adaptativa. Seja profundo, poético e cientificamente rico, correlacionando-os com as regiões ancestrais detectadas e o contexto do usuário.",
          },
        },
        required: ["ancestryEstimates", "anatomyAnalysis", "historicalContext", "athleticProfile", "recommendations", "cognitiveHeritage"],
      },
    },
  });

  if (!response.text) {
    throw new Error("Nenhum resultado foi gerado pelo modelo de inteligência artificial.");
  }

  try {
    const report: AnalysisReport = JSON.parse(response.text.trim());
    return report;
  } catch (err) {
    console.error("Falha ao analisar JSON retornado:", response.text);
    throw new Error("Erro de formatação na resposta da IA. Por favor, tente novamente.");
  }
}
