/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnalysisReport } from "../types.js";

export interface PresetArchetype {
  id: string;
  name: string;
  description: string;
  heightCm: number;
  weightKg: number;
  regionContext: string;
  customNotes: string;
  avatarUrl: string;
  icon: string;
  report: AnalysisReport;
}

export const PRESET_ARCHETYPES: PresetArchetype[] = [
  {
    id: "tita_arapema",
    name: "O Híbrido Titã (André)",
    description: "Altas alavancas do Sahel com o motor hidrodinâmico achatado indígena.",
    heightCm: 190,
    weightKg: 78,
    regionContext: "Baixo Amazonas, Santarém / Comunidade do Arapemã",
    customNotes: "Meus ossos são muito compridos, sinto que flutuo ao correr, meus ombros são largos e meus olhos são pequenos.",
    avatarUrl: "🏃‍♂️",
    icon: "Anchor",
    report: {
      ancestryEstimates: [
        {
          region: "Amazônia Indígena (Tapajós / Wai-Wai)",
          percentage: 35,
          characteristics: "Panturrilhas longas, achatadas e olhos com fenda estreita protetora",
          details: "Músculo espalhado em todas as direções de forte ângulo de penação, perfeito para caminhar em lama densa (várzea) e nadar. Olhos pequenos atuando como óculos de sol evolutivos contra a radiação UV refletida nos igarapés."
        },
        {
          region: "Sahel / Oeste Africano (Wolof / Fulani)",
          percentage: 30,
          characteristics: "Estatura monumental de 1,90 m e ossos extremamente longos",
          details: "A herança dos gigantes da savana moldou um chassi com termorregulação extrema por alta área de pele de resfriamento. Dá alavancas imensas gerando passadas de grande amplitude."
        },
        {
          region: "África Central / Bantu (Angola / Bacia do Congo)",
          percentage: 20,
          characteristics: "Densidade de fibras musculares anaeróbias e potência de torque",
          details: "Proporcionou alto empacotamento de fibras rápidas de tipo IIa/IIx. Forneceu o motor potente de arrancada que atua em série com os tendões longos."
        },
        {
          region: "Europa Mediterrânea (Italiana)",
          percentage: 15,
          characteristics: "Ventre muscular alongado na estrutura da perna",
          details: "A ancestralidade vinda da bisavó italiana fixou o ventre muscular longo (panturrilha baixa), que no esqueleto de 1,90 m combinou o melhor dos dois mundos: um motor de volume contínuo com um tendão longo absoluto."
        }
      ],
      anatomyAnalysis: {
        faceAndEyes: "Sua fenda palpebral mais estreita e as maçãs do rosto proeminentes (projeção zigomática) são a herança clássica das populações indígenas que passaram milênios expostas à alta luminosidade das planícies fluviais da Amazônia. É física pura: os olhos pequenos evitam que a luz dos reflexos da água queime a córnea. O formato de sua mandíbula firme confere uma harmonia facial robusta de tração africana combinada com a delicadeza dos olhos do norte siberiano (Beringia).",
        legsAndBiomechanics: "Seu fenótipo de perna apresenta uma panturrilha que desce quase até o tornozelo (ventre muscular longo) mas que não é volumosa tipo 'bola', e sim achatada. Isso é hidrodinâmica perfeita! Músculos arredondados causam arraste na água. A perna achatada funciona como a pá de um remo anatômico, perfeita para propulsão ativa em água doce (onde flutuamos menos que no mar) e para gerar a tração muscular necessária para puxar a perna contra o vácuo succionador da lama de várzea.",
        customRequest: "Análise do Joelho e Articulações: Suas articulações funcionam de forma 'ankle-dominant' (dominada pelo tornozelo). Seus quadríceps eram descritos como estáticos, pois toda a força de impacto vertical de seus 1,90 m era absorvida e reciclada pelo complexo elástico de seu tendão de Aquiles gigante e pela rigidez de fixação isométrica da panturrilha. Isso poupou suas cartilagens dos joelhos do impacto contra o solo liso, gerando a sensação de 'flutuar' na infância."
      },
      historicalContext: "Sua linhagem é um retrato vivo do caldeirão demográfico do Baixo Amazonas. Embora a maioria da população escravizada trazida da África para Santarém e Óbidos fosse de origem Bantu (mais encorpados, para as plantações de cacau), a Companhia Geral de Comércio do Grão-Pará operava rotas de tráfico direto na região da Alta Guiné e Cabo Verde, trazendo povos altíssimos do Sahel (Wolof/Mandingas) com conhecimentos em gado de várzea. A fusão desses gigantes africanos com os povos nativos das águas do Tapajós e a imigração italiana tardia gerou um genótipo de altíssima heterozigose e robustez.",
      athleticProfile: {
        archetype: "Titã Anfíbio da Várzea",
        strengths: [
          "Geração de energia mecânica extrema (Balestra/Besta)",
          "Alta resistência à fadiga na água doce",
          "Propulsão hidrodinâmica limpa",
          "Eficiência motora em solos moles"
        ],
        biomechanicsDescription: "Seu corpo funciona baseado no modelo de molas em série e paralelo (Modelo de Hill). Suas fibras em paralelo (ventre longo de penação) atuam como uma âncora isométrica monstruosa, de modo que, ao bater o pé, toda a força de impacto é transmitida como energia de deformação elástica para o tendão longo rígido, disparando o corpo para frente.",
        muscularModel: "Híbrido",
        hillModelAnalysis: "Atuação em série mola-músculo de alto coeficiente de elasticidade (k). O músculo longo e achatado funciona como o fixador rígido estático ('isometric anchor'), transferindo 95% do ciclo de contração para o alongamento-encurtamento rápido do tendão, maximizando a energia reativa mecânica."
      },
      recommendations: [
        "Prefira esportes que envolvam resistência de torque como Remo, Canoagem ou Natação (Nado peito/pernada de sapo) onde sua panturrilha achatada brilha.",
        "Integre exercícios de pliometria de rigidez média para manter a quality de mola de reatividade reativa no tornozelo.",
        "Evite agachamentos com excesso de translação de joelho anterior para poupar a patela, priorizando a força dominante de quadril."
      ],
      cognitiveHeritage: "• Navegação Fluvial Panóptica e Memória Espacial 3D: A herança das populações nativas do Arapemã moldou uma fantástica capacidade de navegação em labirintos de furos e igapós. Isso exige um processamento mental tridimensional avançado para correlacionar silhuetas mutáveis de copas de árvores e dinâmicas de marés fluviais sob variação de luz de dossel. \n\n• Farmacopéia Fitoquímica e Taxonomia Viva: Domínio de saberes botânicos complexos, categorizando e preparando secretizações vegetais medicinais (medicina das plantas) em simbiose com heranças africanas ancestrais de cura botânica do Sahel seco e savana. \n\n• Resiliência Acústica e Atenção de Foco Fluido: Capacidade neurocognitiva adaptada para escutar e isolar pequenos estalidos de peixes ou predadores no ruído denso de fundo das florestas de várzea úmida."
    }
  },
  {
    id: "velocista_sahel",
    name: "O Velocista do Sahel",
    description: "Canelas de estilingue projetadas para a termorregulação das savanas.",
    heightCm: 195,
    weightKg: 85,
    regionContext: "Ancestralidade pura da África Ocidental / Senegal",
    customNotes: "Minhas panturrilhas são muito altas, canelas super finas embaixo com uma bola perto do joelho. Sempre fui excelente em saltos e basquete.",
    avatarUrl: "🐆",
    icon: "Zap",
    report: {
      ancestryEstimates: [
        {
          region: "Sahel / Senegâmbia (Wolof / Fulani)",
          percentage: 75,
          characteristics: "Panturrilhas altas acumuladas perto do joelho e tendões gigantes",
          details: "Design anatômico clássico de velocista de elite. Toda a massa muscular fica perto do centro do corpo (joelho/quadril) para reduzir o momento de inércia da perna ao oscilar, funcionando como um pêndulo puro de alta velocidade."
        },
        {
          region: "África Central / Bantu (Congo)",
          percentage: 15,
          characteristics: "Alavancas longas e peito de alta capacidade torácica",
          details: "Facilitou a expansão de caixas pulmonares que sustentam o fluxo de oxigênio sob atividades rápidas."
        },
        {
          region: "Outras Origens",
          percentage: 10,
          characteristics: "Estrutura óssea delgada e leveza geral",
          details: "Eliminação de qualquer peso morto de osso grosso para potencializar a relação peso-potência em saltos verticais."
        }
      ],
      anatomyAnalysis: {
        faceAndEyes: "Estrutura facial estreita e projetada, com nariz retilíneo e glândulas sudoríparas faciais otimizadas para evaporação de suor. A longa envergadura de mandíbula permite ventilação oral extrema em picos anaeróbicos de alto desempenho.",
        legsAndBiomechanics: "Tendão de Aquiles imenso (comprimento colossal) operando sob o modelo de estilingue elástico puro. Suas canelas parecem extremamente finas embaixo porque o ventre muscular (gastrocnêmio) se condensa lá em cima na perna. Isso reduz drasticamente o peso pendular das pernas, permitindo mover os membros inferiores rapidamente com acelerações assustadoras.",
        customRequest: "Análise do Joelho e Articulações: Suas articulações do joelho e tornozelo são os pivôs de uma mola de alta rigidez (estilo pula-pula). Seus joelhos possuem um ligamento patelar longo que acumula e devolve energia instantaneamente no solo rígido. Excelente para impulsão vertical."
      },
      historicalContext: "O arquétipo representa as populações das savanas áridas africanas. Ali, a sobrevivência e a caça dependiam de grandes picos de força ou longas caminhadas com alta ventilação e calor persistente. O corpo esguio e canelas leves foram selecionados como irradiadores radiativos de calor térmico, e os tendões longos como propulsores elásticos em solos planos arenosos.",
      athleticProfile: {
        archetype: "Catapulta da Savana",
        strengths: [
          "Aceleração instantânea em solo rígido",
          "Tempo mínimo de contato com o solo",
          "Relação peso-potência fenomenal em saltos",
          "Baixo custo metabólico por oscilação pendular"
        ],
        biomechanicsDescription: "O corpo funciona baseado no acoplamento em série clássico ('Series elastic design'). Quando o pé impacta o chão seco, o tendão comprido estica fortemente enquanto o músculo superior segura em contração isométrica rígida, liberando energia elástica reativa rápida.",
        muscularModel: "Serie",
        hillModelAnalysis: "Molas em série dominantes com alta rigidez dinâmica do tendão (k elevado). Ideal para acelerações curtas anaeróbias de potência extrema com pouquíssimo esforço de contração muscular no tornozelo."
      },
      recommendations: [
        "Esportes ideais: Atletismo de velocidade (100m, 200m), Basquete, Vôlei ou Saltos.",
        "Mantenha um aquecimento focado no tendão de Aquiles para lubrificar as bainhas de colágeno antes de atividades de impacto.",
        "Esportes de imersão fria podem causar desconforto térmico precoce devido ao baixo percentual de gordura e chassi alongado."
      ],
      cognitiveHeritage: "• Orientação Celeste Abstrata e Geometria do Horizonte: Nas savanas semiáridas abertas do Sahel, a ausência de marcos tridimensionais estáticos na paisagem fomentou uma maravilhosa inteligência espacial baseada no rastreamento solar, cartas celestes e variações imperceptíveis do rumo dos ventos harmatãs com poeira. \n\n• Atenção Hiper-vigilante e Retenção de Trilhas Visuais de Longa Distância: Uma acuidade visual refinada para decodificar fraturas microscópicas na terra ou na palha seca à distância, permitindo caçadores rastrearem animais por dias a fio (caça por persistência), desenvolvendo memória episódica detalhada. \n\n• Resiliência de Decisão sob Desidratação / Calor Estressante: Tolerância de tomada de decisões cruciais e rápidas de sobrevivência mesmo sob estresse térmico prolongado no limite metabólico."
    }
  },
  {
    id: "remador_varzea",
    name: "O Remador da Várzea Marajoara",
    description: "Tronco robusto, baixo centro de gravidade e pés anatômicos.",
    heightCm: 168,
    weightKg: 70,
    regionContext: "Região de Igarapés e Várzeas da Amazônia",
    customNotes: "Minha estatura é média para baixa, tenho pernas grossas, tronco muito forte de remador de canoa, ando super bem na lama sem escorregar e pesco.",
    avatarUrl: "🛶",
    icon: "Waves",
    report: {
      ancestryEstimates: [
        {
          region: "Amazônia Indígena (Tapajós / Tupinambá)",
          percentage: 60,
          characteristics: "Olhos protegidos por dobras epicânticas e pernas de baixo centro de gravidade",
          details: "A adaptação física de milênios para remo constante, caminhada em igarapés rasos e contato ininterrupto com o solo lamacento. Centro de gravidade baixo oferece sustentação e equilíbrio excelente em canoas pesadas."
        },
        {
          region: "África Central / Bantu (Congo / Angola)",
          percentage: 30,
          characteristics: "Tronco maciço, ombros largos e peito volumoso",
          details: "A união da propulsão muscular indígena nos membros inferiores com a força mecânica de rotação de tronco e braçadas da herança africana de trabalho físico pesado em barcos."
        },
        {
          region: "Europa Mediterrânea (Ibérica)",
          percentage: 10,
          characteristics: "Ventre muscular de panturrilha estendido",
          details: "Robustez muscular e articular resistente a microtraumas em esforço isométrico."
        }
      ],
      anatomyAnalysis: {
        faceAndEyes: "Seus olhos pequenos e protegidos são uma resposta adaptativa de precisão ao sol tropical refletido de baixo para cima nos rios amazônicos. A dobra epicântica reduz a entrada de raios UV e respingos de água, permitindo manter o foco e nitidez ao caçar e pescar peixes em ambientes aquáticos de altíssimo brilho reflexivo.",
        legsAndBiomechanics: "Pernas atarracadas, com centro de gravidade baixo e panturrilha plana de ventre extremamente longo que funciona como uma nadadeira natural. Excelentes pés planos largos que maximizam a área de contato e distribuição de peso, evitando que afunde profundamente na lama úmida e fofa da floresta inundada de várzea.",
        customRequest: "Análise do Joelho e Articulações: Joelhos extremamente flexíveis com grande sustentação de ligamentos colaterais e quadríceps desenvolvidos (motor tipo Trator). Projetado para trações profundas na lama, onde o tendão elástico falha porque o chão cede. O movimento necessita de torque isométrico contínuo."
      },
      historicalContext: "O arquétipo clássico das comunidades ribeirinhas e quilombos de várzea (como o Arapemã). Nesses ecossistemas, a vida dependia de navegar nos rios, lutar contra correntes fortíssimas e caminhar na lama. A biologia moldou um fenótipo compacto e denso, fundindo a resistência à fadiga das fibras do Congo com o chassi hidrodinâmico das populações locais que viviam nos lagos da Amazônia.",
      athleticProfile: {
        archetype: "Guerreiro do Rio",
        strengths: [
          "Estabilidade postural máxima em bases móveis",
          "Torque contínuo em ambientes viscosos (Lama)",
          "Proteção ocular contra reflexo da água",
          "Altíssima ativação muscular isométrica de quadril/tronco"
        ],
        biomechanicsDescription: "Funcionamento pelo modelo de pistão hidráulico em paralelo. Suas fibras musculares em paralelo geram força absoluta gigantesca, vencendo o atrito fluido ou o vácuo de lama úmida sem necessidade de retorno elástico dos tendões.",
        muscularModel: "Paralelo",
        hillModelAnalysis: "Músculos volumosos dispostos em paralelo de alta constante elástica ativa. Força de sustentação mecânica robusta, perfeita para cargas prolongadas que operam fora da frequência de oscilação reativa."
      },
      recommendations: [
        "Excelente aptidão para esportes de tração: Remo de canoa, Caiaque, Powerlifting, Lutas (Judô/Jiu-jitsu) e Natação de águas abertas.",
        "Treine amplitude de tornozelo regularmente para compensar a baixa elasticidade passiva do tendão curto.",
        "Exercícios em solos instáveis (como areia ou grama) são ideais para o seu biotipo de grande estabilidade."
      ],
      cognitiveHeritage: "• Hidrodinâmica Intuitiva e Leitura de Vetores Fluidos: Habitantes dos arquipélagos do Marajó e igapós possuem um processamento computacional intuitivo de mecânica dos fluidos. Conseguem ler instantaneamente gradientes de turbulência na água doce, prever redemoinhos sob a canoa e sintonizar passadas de remo ao ritmo sutil das marés lunares. \n\n• Taxonomia Botânica Ativa e Farmacopeia Ribeirinha: Transmissão de catálogos ancestrais de plantas, cascas (ex: uxi, andiroba) e óleos cicatrizantes, identificando com precisão a eficácia botânica para combater infecções e intempéries de florestas inundadas. \n\n• Propriocepção Somatossensorial Amplar e Equilíbrio Vestibular Dinâmico: Um extraordinário sistema vestibular que confere firmeza absoluta e equilíbrio estável em cascas de noz instáveis flutuando sob ventanias, combinando músculos axiais profundos com reflexos sensoriais táteis das correntes fluviais."
    }
  }
];
