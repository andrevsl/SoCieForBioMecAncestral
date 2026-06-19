/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Zap, 
  Anchor, 
  Upload, 
  Camera, 
  Check, 
  Activity, 
  Compass, 
  BookOpen, 
  Sliders, 
  Map, 
  User, 
  ArrowRight, 
  RotateCw, 
  AlertCircle,
  Brain,
  Layers,
  ChevronDown,
  ChevronUp,
  Share2,
  Copy,
  Printer
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PRESET_ARCHETYPES, PresetArchetype } from "./data/presets.ts";
import { AnalysisReport, AnalysisRequest, BodyPhoto } from "./types.ts";

export default function App() {
  // Input states
  const [heightCm, setHeightCm] = useState<number>(180);
  const [weightKg, setWeightKg] = useState<number>(75);
  const [regionContext, setRegionContext] = useState<string>("Santarém, Pará / Região Norte");
  const [customNotes, setCustomNotes] = useState<string>("Tenho pernas longas e gostaria de analisar se meu joelho é propenso à corrida e qual a origem genética dessa articulação.");
  
  // Custom multi-photo setup supporting physical compartments
  const [photos, setPhotos] = useState<BodyPhoto[]>([]);

  // UI state
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [errorMsg, setErrorError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"phenotype" | "biomechanics" | "history">("phenotype");

  // Share system feedback state
  const [copied, setCopied] = useState<boolean>(false);

  // Biomechanical interactive spring model states
  const [springK, setSpringK] = useState<number>(60); // Rigidez do tendão (k)
  const [muscleArea, setMuscularArea] = useState<number>(50); // Área do músculo (m2)

  // Camera references
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Expandable sections in the report
  const [expandedEstimateIdx, setExpandedEstimateIdx] = useState<number | null>(0);

  // Toggle for educational Anthropological Models helper modal
  const [showEduModal, setShowEduModal] = useState<boolean>(false);

  // Save changes automatically to browser persistent LocalStorage
  const saveActiveProfile = (
    h = heightCm,
    w = weightKg,
    rc = regionContext,
    cn = customNotes,
    pts = photos,
    rep = report,
    sk = springK,
    ma = muscleArea
  ) => {
    const profile = {
      heightCm: h,
      weightKg: w,
      regionContext: rc,
      customNotes: cn,
      photos: pts,
      report: rep,
      springK: sk,
      muscleArea: ma
    };
    try {
      localStorage.setItem("sociefor_my_personal_profile", JSON.stringify(profile));
    } catch (e) {
      console.error("Erro ao salvar perfil pessoal:", e);
    }
  };

  // Initialize and load the custom personal profile from client database
  useEffect(() => {
    const saved = localStorage.getItem("sociefor_my_personal_profile");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHeightCm(parsed.heightCm ?? 180);
        setWeightKg(parsed.weightKg ?? 75);
        setRegionContext(parsed.regionContext ?? "Santarém, Pará / Região Norte");
        setCustomNotes(parsed.customNotes ?? "Tenho pernas longas e gostaria de analisar se meu joelho é propenso à corrida e qual a origem genética dessa articulação.");
        setPhotos(parsed.photos ?? []);
        setReport(parsed.report ?? null);
        setSpringK(parsed.springK ?? 60);
        setMuscularArea(parsed.muscleArea ?? 50);
        setActivePresetId(null);
      } catch (e) {
        console.error("Erro ao carregar perfil pessoal:", e);
        loadPreset(PRESET_ARCHETYPES[0]);
      }
    } else {
      loadPreset(PRESET_ARCHETYPES[0]);
    }
  }, []);

  // Load a preset archetype instantly
  const loadPreset = (preset: PresetArchetype) => {
    setActivePresetId(preset.id);
    setHeightCm(preset.heightCm);
    setWeightKg(preset.weightKg);
    setRegionContext(preset.regionContext);
    setCustomNotes(preset.customNotes);
    
    // Virtual representational photos for presets categorizing the full body
    const initialPhotos: BodyPhoto[] = [
      {
        id: "preset-face-" + preset.id,
        category: "rosto",
        base64Data: `https://api.dicebear.com/7.x/identicon/svg?seed=${preset.id}_rosto&backgroundColor=020617`,
        label: "Segmento Facial (Olhos/Fenda)"
      },
      {
        id: "preset-leg-" + preset.id,
        category: "perna",
        base64Data: `https://api.dicebear.com/7.x/identicon/svg?seed=${preset.id}_perna&backgroundColor=020617`,
        label: "Biomecânica e Alavancas do Joelho/Panturrilha"
      }
    ];
    setPhotos(initialPhotos);
    setReport(preset.report);
    setErrorError(null);
    if (preset.id === "tita_arapema") {
      setSpringK(85);
      setMuscularArea(80);
    } else if (preset.id === "velocista_sahel") {
      setSpringK(95);
      setMuscularArea(30);
    } else {
      setSpringK(40);
      setMuscularArea(95);
    }
  };

  // Convert multiple file selection to Base64 list automatically
  const handleMultipleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Filter preset photos out if user adds real files to offer clean custom flow
    setPhotos(prev => prev.filter(p => !p.id.startsWith("preset-")));

    Array.from(files).forEach((file: any, idx) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        
        setPhotos(prev => {
          // Avoid duplicating same files if loaded somehow
          if (prev.some(p => p.base64Data === base64)) return prev;

          return [
            ...prev,
            {
              id: `usr-upload-${Date.now()}-${idx}-${Math.random()}`,
              category: "outro", // "outro" represents Auto-detection by default
              base64Data: base64,
              label: "Identificação Automática (IA)"
            }
          ];
        });
        setActivePresetId(null);
      };
      reader.readAsDataURL(file);
    });
  };

  // Turn on universal web camera capture
  const startCamera = async () => {
    setCameraActive(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        alert("A câmera não está disponível ou não é suportada neste navegador neste contexto.");
        setCameraActive(false);
      }
    } catch (err) {
      console.error("Erro ao ativar câmera:", err);
      alert("Acesso à câmera negado ou indisponível de momento.");
      setCameraActive(false);
    }
  };

  // Capture Photo from Camera
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current && cameraActive) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        
        // Remove preset photos to focus on actual user camera session
        setPhotos(prev => {
          const filtered = prev.filter(p => !p.id.startsWith("preset-"));
          return [
            ...filtered,
            {
              id: `usr-cam-${Date.now()}`,
              category: "outro", // Default is auto-detect by AI
              base64Data: dataUrl,
              label: "Identificação Automática (IA)"
            }
          ];
        });
        
        stopCamera();
        setActivePresetId(null);
      }
    }
  };

  // Turn off Web camera capture
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  // Dynamically switch photo category label
  const updatePhotoCategory = (id: string, category: "rosto" | "perna" | "tronco" | "outro") => {
    setPhotos(prev => prev.map(p => {
      if (p.id === id) {
        const labels = {
          rosto: "Segmento Facial (Olhos/Fenda)",
          perna: "Alavancas do Joelho/Panturrilha",
          tronco: "Tronco & Ombros (Diáspora de Clavícula)",
          outro: "Identificação Automática (IA)"
        };
        return {
          ...p,
          category,
          label: labels[category]
        };
      }
      return p;
    }));
    setActivePresetId(null);
  };

  // Remove single loaded photo
  const deletePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
    setActivePresetId(null);
  };

  // Execute standard full-stack post call to /api/analyze sending multi-photos
  const handleAnalyzeAnatomy = async () => {
    setLoading(true);
    setErrorError(null);
    try {
      const payload: AnalysisRequest = {
        heightCm,
        weightKg,
        regionContext,
        customNotes,
        photos: photos.map(p => ({
          id: p.id,
          category: p.category,
          base64Data: p.base64Data,
          label: p.label
        }))
      };

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Ocorreu um erro ao invocar a API de análise biomecânica.");
      }

      setReport(data.report);
      
      // Update spring sliders according to model response
      const muscularModel = data.report.athleticProfile.muscularModel;
      let finalK = 75;
      let finalArea = 80;
      if (muscularModel === "Serie") {
        finalK = 90;
        finalArea = 40;
      } else if (muscularModel === "Paralelo") {
        finalK = 45;
        finalArea = 90;
      }
      
      setSpringK(finalK);
      setMuscularArea(finalArea);

      // Save our custom personal profile right after successful run!
      saveActiveProfile(heightCm, weightKg, regionContext, customNotes, photos, data.report, finalK, finalArea);

      // Scroll smoothly to report card
      document.getElementById("report-results")?.scrollIntoView({ behavior: "smooth" });

    } catch (err: any) {
      console.error(err);
      setErrorError(err.message || "Não foi possível realizar a análise. Certifique-se de que a chave do Gemini esteja ativa nas configurações.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to copy the full markdown formatted report to the clipboard
  const copyReportToClipboard = () => {
    if (!report) return;
    
    let text = `🔬 *SOCIEFOR - DIAGNÓSTICO EVOLUTIVO DE BIOTIPOLOGIA FÍSICA*\n`;
    text += `👤 *Parâmetros*: Altura: ${heightCm}cm | Peso: ${weightKg}kg\n`;
    text += `📍 *Origem e Linhagem*: ${regionContext || "Não informada"}\n`;
    text += `🧬 *Biótipo Classificado*: ${report.athleticProfile.archetype}\n`;
    text += `⚙️ *Modelo de Força*: ${report.athleticProfile.muscularModel === 'Híbrido' ? 'Híbrido' : report.athleticProfile.muscularModel === 'Serie' ? 'Em Série (Mola/Estilingue)' : 'Paralelo (Trator)'}\n\n`;
    
    text += `📊 *ESTIMATIVAS DE ANCESTRALIDADE E BIOGEOGRAFIA*:\n`;
    report.ancestryEstimates.forEach((anc) => {
      text += `- ${anc.region} (${anc.percentage}%): ${anc.characteristics}\n  └ ${anc.details}\n`;
    });
    text += `\n👁️ *ANÁLISE DE ROSTO E OLHOS*:\n${report.anatomyAnalysis.faceAndEyes}\n`;
    text += `\n🦵 *ESTRUTURA DE PERNAS E ALAVANCAS*:\n${report.anatomyAnalysis.legsAndBiomechanics}\n`;
    if (report.anatomyAnalysis.customRequest) {
      text += `\n📜 *MIGRAÇÕES, HISTÓRIA FAMILIAR E ANTROPOLOGIA BIOLÓGICA*:\n${report.anatomyAnalysis.customRequest}\n`;
    }
    text += `\n📖 *CONTEXTO REVERSO DOS FLUXOS DE DIÁSPORA*:\n${report.historicalContext}\n`;
    if (report.cognitiveHeritage) {
      text += `\n🧠 *HABILIDADES COGNITIVAS & HERANÇA EVOLUTIVA UNIFICADA*:\n${report.cognitiveHeritage}\n`;
    }
    text += `\n🏃‍♂️ *DIRETRIZES FÍSICAS RECOMENDADAS*:\n`;
    report.recommendations.forEach((rec, i) => {
      text += `${i + 1}. ${rec}\n`;
    });
    
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error("Falha ao copiar laudo:", err);
    });
  };

  // Helper to open pre-filled WhatsApp share window
  const shareOnWhatsApp = () => {
    if (!report) return;
    const brief = `🔬 Meu Diagnóstico Evolutivo no *SocieFor*!\n\n🧬 Biótipo: *${report.athleticProfile.archetype}*\n📏 Altura: ${heightCm}cm / Peso: ${weightKg}kg\n\nConfira meu relatório completo gerado com inteligência biológica!`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(brief)}`;
    window.open(url, "_blank");
  };

  // Math models dynamic calculation derived from Spring Stiffness (k) and muscular volume (Area)
  const calculateBiomechanicsStats = () => {
    const displacementX = 5; // cm (deslocamento isométrico de referência)
    const activeFibers = Math.round(muscleArea * 15.5);
    const stiffnessMetricK = springK; // Constante elástica
    
    // Elastic potential energy stored: E = 1/2 k x^2
    const energyJoules = (0.5 * (stiffnessMetricK / 10) * Math.pow(displacementX / 10, 2)).toFixed(2);
    
    // Absolute force: F = k * x
    const forceNewton = Math.round(stiffnessMetricK * (muscleArea / 50) * displacementX);

    // Dynamic label for Hill Muscle Spring model
    let currentAnatomicalDescription = "";
    if (springK > 75 && muscleArea < 45) {
      currentAnatomicalDescription = "Estilingue Elástico: Acoplamento em Série dominante. Ideal para impulsão, saltos reflexos e corrida veloz (Estratégia de Tornozelo).";
    } else if (springK < 50 && muscleArea > 75) {
      currentAnatomicalDescription = "Pistão Hidráulico: Fibra em Paralelo de alto torque. Ideal para vencer grandes atritos viscosos (lama mole) e remo pesado.";
    } else {
      currentAnatomicalDescription = "Balestra (Besta) de Várzea: Equilíbrio de alta tensão. Alavancas de mola estática resistente combinadas com motor de empuxo longo.";
    }

    return { energyJoules, forceNewton, currentAnatomicalDescription, activeFibers };
  };

  const biomech = calculateBiomechanicsStats();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 text-sm">
      {/* Top Banner decoration */}
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 w-full" id="top-bar"></div>

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 py-8 lg:py-12">
        
        {/* Portal Header */}
        <header className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800" id="app-header">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-3">
              <Activity className="w-3.5 h-3.5 animate-pulse" /> METODOLOGIA SOCIEFOR PRO
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white font-sans">
              SocieFor <span className="font-light text-slate-400">Biomecânica & Ancestralidade</span>
            </h1>
            <p className="text-slate-400 text-base mt-1 max-w-2xl">
              Análise científica de fenótipos do corpo (fenda palpebral, ventre muscular da panturrilha e alavancas ósseas) para estimar origens genéticas, históricas e adaptativas.
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-2.5">
            <span className="text-slate-400 text-xs font-mono">Chave Gemini:</span>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-xs">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              <span className="text-slate-200 text-xs font-mono">Servidor Ativo</span>
            </div>
          </div>
        </header>

        {/* Outer Bento Grid container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT BENTO BLOCK: Control & Inputs (cols: 5) */}
          <section className="lg:col-span-5 space-y-6 flex flex-col" id="inputs-panel">
            
            {/* Quick Presets Row */}
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-4 flex items-center justify-between">
                <span>Arquétipos de Referência do PDF</span>
                <span className="text-[10px] text-slate-500 font-normal">Selecione para ver testes imediatos</span>
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {PRESET_ARCHETYPES.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => loadPreset(preset)}
                    className={`relative p-3 rounded-lg border text-left transition-all duration-200 flex flex-col items-center justify-between text-center gap-1 h-32 ${
                      activePresetId === preset.id
                        ? "bg-slate-800/80 border-emerald-500/80 text-white shadow-lg ring-1 ring-emerald-500/20"
                        : "bg-slate-950/60 border-slate-800 text-slate-350 hover:bg-slate-800/40 hover:border-slate-700"
                    }`}
                    id={`preset-btn-${preset.id}`}
                  >
                    <span className="text-2.5xl mb-1">{preset.avatarUrl}</span>
                    <span className="text-xs font-semibold leading-tight line-clamp-2">{preset.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono leading-none">{preset.heightCm}cm / {preset.weightKg}kg</span>
                    
                    {activePresetId === preset.id && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* My Active Profile - Auto Saved and loaded status */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 p-5 rounded-xl border border-emerald-500/20 shadow-lg shadow-emerald-950/10">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 font-mono">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Seu Perfil Salvo Ativo</span>
                </h2>
                <span className="text-[9px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded font-mono font-bold leading-none uppercase">
                  Auto-Gravação
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                Suas edições em parâmetros físicos, fotos e histórias familiares são salvas de forma instantânea localmente neste navegador.
              </p>
              
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/40 p-3 rounded-lg border border-slate-850/60 font-mono text-slate-300">
                <div>
                  <span className="text-[10px] text-slate-500 block">Altura</span>
                  <span className="text-white font-bold">{heightCm} cm</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Peso</span>
                  <span className="text-white font-bold">{weightKg} kg</span>
                </div>
                <div className="col-span-2 pt-1.5 border-t border-slate-900 leading-snug">
                  <span className="text-[10px] text-slate-400 block mb-0.5 font-sans font-bold">Histórico Familiar Registrado:</span>
                  <p className="text-[10px] text-slate-455 font-sans line-clamp-3 leading-snug">
                    {customNotes || "Nenhum histórico informado. Escreva abaixo para relacionar antropologia e migrações."}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 text-[10px]">
                <span className="text-slate-500 font-mono">Status: Pronto para Análise</span>
                <button
                  onClick={() => {
                    localStorage.removeItem("sociefor_my_personal_profile");
                    loadPreset(PRESET_ARCHETYPES[0]);
                    alert("Seu perfil foi redefinido para o arquétipo original de referência.");
                  }}
                  className="font-mono text-slate-400 hover:text-red-400 hover:underline transition-colors block text-right"
                  title="Redefinir dados para o exemplo original"
                >
                  [ Redefinir Meu Perfil ]
                </button>
              </div>
            </div>

            {/* Manual Form Setup Card */}
            <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-5">
              <h2 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800/80">
                <Sliders className="w-5 h-5 text-emerald-400" />
                <span>Parâmetros Biométricos</span>
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="height-cm" className="block text-xs font-semibold text-slate-300 mb-1.5 font-mono">
                    Altura do Usuário (cm)
                  </label>
                  <input
                    id="height-cm"
                    type="number"
                    value={heightCm}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setHeightCm(val);
                      setActivePresetId(null);
                      saveActiveProfile(val, weightKg, regionContext, customNotes, photos, report, springK, muscleArea);
                    }}
                    min={120}
                    max={250}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3.5 py-2 text-white font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="weight-kg" className="block text-xs font-semibold text-slate-300 mb-1.5 font-mono">
                    Peso de Massa (kg)
                  </label>
                  <input
                    id="weight-kg"
                    type="number"
                    value={weightKg}
                    onChange={(e) => {
                       const val = Number(e.target.value);
                       setWeightKg(val);
                       setActivePresetId(null);
                       saveActiveProfile(heightCm, val, regionContext, customNotes, photos, report, springK, muscleArea);
                    }}
                    min={30}
                    max={200}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3.5 py-2 text-white font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="region-context" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Origem Geográfica ou Étnica Familiar
                </label>
                <input
                  id="region-context"
                  type="text"
                  placeholder="Ex: Família paterna negra de Santarém, descendência italiana materna..."
                  value={regionContext}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegionContext(val);
                    setActivePresetId(null);
                    saveActiveProfile(heightCm, weightKg, val, customNotes, photos, report, springK, muscleArea);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3.5 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Story teller / Custom request context */}
              <div>
                <label htmlFor="custom-notes" className="block text-xs font-bold text-slate-205 mb-1.5 focus:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Conte sua História Familiar (Descendência, Migrações e Origens)</span>
                </label>
                <textarea
                  id="custom-notes"
                  rows={4}
                  value={customNotes}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomNotes(val);
                    setActivePresetId(null);
                    saveActiveProfile(heightCm, weightKg, regionContext, val, photos, report, springK, muscleArea);
                  }}
                  placeholder="Ex: Meus avós são negros de Santarém (várzea) com grande envergadura física; por parte de mãe, há imigração italiana de constituição robusta com membros mais curtos... Conte a herança de sua família para correlacionar biologia, as grandes ondas históricas e a antropologia!"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500 transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Unified Photo Upload Menu with Dynamic Gallery */}
              <div className="space-y-4 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="block text-xs font-semibold text-slate-300 font-mono uppercase tracking-wider">
                      Carregador Unificado de Fotos
                    </span>
                    <p className="text-[10px] text-slate-500 leading-snug">
                      Arraste ou envie quantas fotos tiver. A IA fará o escaneamento autônomo das estruturas.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowEduModal(true)}
                    className="text-[11px] text-emerald-400 font-mono hover:underline flex items-center gap-1 shrink-0"
                    title="Ver referencial teórico"
                  >
                    <BookOpen className="w-3 h-3" /> Base Antropológica?
                  </button>
                </div>

                {/* Central Drag & Drop Zone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="border border-dashed border-slate-800 hover:border-emerald-550/60 bg-slate-900/30 hover:bg-slate-900/50 rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 group min-h-[100px]">
                    <Upload className="w-6 h-6 mb-2 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                    <span className="text-xs font-semibold text-slate-300">Escolher Várias Fotos</span>
                    <span className="text-[10px] text-slate-500 mt-1">Selecione arquivos livres</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultipleFilesChange}
                      className="hidden"
                    />
                  </label>

                  <button
                    onClick={startCamera}
                    type="button"
                    className="border border-dashed border-slate-800 hover:border-emerald-550/60 bg-slate-900/30 hover:bg-slate-900/50 rounded-lg p-4 flex flex-col items-center justify-center text-center transition-all duration-200 group min-h-[100px]"
                  >
                    <Camera className="w-6 h-6 mb-2 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                    <span className="text-xs font-semibold text-slate-300">Ativar Câmera Rápida</span>
                    <span className="text-[10px] text-slate-500 mt-1">Tire fotos em tempo real</span>
                  </button>
                </div>

                {/* Photos List / Gallery */}
                {photos.length > 0 && (
                  <div className="space-y-2 mt-3">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-tight font-mono">
                      Arquivos em Fila para Diagnóstico ({photos.length}) :
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto pr-1 scrollbar-thin">
                      {photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="bg-slate-950 border border-slate-850 rounded-lg p-2 flex items-center gap-3 relative group"
                        >
                          <div className="w-12 h-12 bg-slate-900 rounded overflow-hidden flex-shrink-0 border border-slate-800 relative">
                            <img
                              src={photo.base64Data}
                              alt="Miniatura"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          <div className="flex-1 min-w-0 pr-4">
                            <span className="block text-[10px] font-mono text-slate-400 truncate mb-1">
                              {photo.id.startsWith("preset-") ? "Preset Carregado" : "Foto Própria"}
                            </span>
                            <div className="flex flex-col gap-1">
                              <span className="text-[9px] text-slate-500">Mapeamento Focado em:</span>
                              <select
                                value={photo.category}
                                onChange={(e) => updatePhotoCategory(photo.id, e.target.value as any)}
                                className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded px-1.5 py-0.5 focus:outline-none focus:border-emerald-500 font-mono"
                              >
                                <option value="outro">🤖 Identificação Automática (IA)</option>
                                <option value="rosto">👤 Rosto / Olhos</option>
                                <option value="perna">🦵 Pernas / Joelhos</option>
                                <option value="tronco">🧍 Tronco / Ombros</option>
                              </select>
                            </div>
                          </div>

                          <button
                            onClick={() => deletePhoto(photo.id)}
                            className="absolute top-2 right-2 text-slate-500 hover:text-red-400 text-sm font-bold bg-slate-900/50 hover:bg-slate-905 w-5 h-5 rounded-full flex items-center justify-center transition-all"
                            title="Remover Foto"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Error messages block */}
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-red-300 flex items-start gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold block">Falha na Conexão</span>
                    <span className="leading-snug">{errorMsg}</span>
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleAnalyzeAnatomy}
                disabled={loading}
                className="w-full py-3 px-4 rounded bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold tracking-wide transition-all shadow-lg shadow-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                id="submit-analysis-btn"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>LENDO FENÓTIPO COM GEMINI...</span>
                  </>
                ) : (
                  <>
                    <Brain className="w-4.5 h-4.5 text-slate-950 fill-slate-950" />
                    <span>RODAR DIAGNÓSTICO EVOLUTIVO</span>
                  </>
                )}
              </button>

            </div>

            {/* Live Camera Interface Overlay (within grid column) */}
            <AnimatePresence>
              {cameraActive && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-slate-900 p-4 rounded-xl border border-emerald-500/40 relative overflow-hidden"
                >
                  <span className="block text-xs font-mono font-semibold text-emerald-400 mb-2">
                    CÂMERA ATIVA: ALAVANCAS E ENQUADRAMENTO DO CORPO
                  </span>
                  <div className="bg-black rounded aspect-video overflow-hidden relative border border-slate-800">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>

                  <div className="flex gap-3 mt-3">
                    <button
                      onClick={capturePhoto}
                      className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded transition-colors text-xs flex items-center justify-center gap-1"
                    >
                      <Camera className="w-4 h-4 text-slate-950" /> Capturar Foto
                    </button>
                    <button
                      onClick={stopCamera}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition-colors text-xs"
                    >
                      Cancelar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </section>

          {/* RIGHT BENTO BLOCK: Interactive Reports & Maps (cols: 7) */}
          <main className="lg:col-span-7" id="report-results">
            
            {/* If loading state */}
            {loading && (
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[500px] space-y-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500/10 border-t-emerald-500 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                  </div>
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-lg font-bold text-white font-mono">Processando Traços Biométricos...</h3>
                  <p className="text-slate-400 leading-relaxed text-xs">
                    Invocando o modelo <code className="text-emerald-400 font-mono text-[11px] bg-slate-950 px-1.5 py-0.5 rounded">gemini-3.5-flash</code> para correlacionar sua estatura de {heightCm}cm com as regras de Allen/Bergmann, analisar o reflexo luminoso de igarapés em sua fenda palpebral e calibrar seu tendão elástico de força.
                  </p>
                </div>
                <div className="w-full max-w-xs bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "95%" }}
                    transition={{ duration: 12, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-mono italic">"A biologia é uma rede geográfica, não um marcador estático"</span>
              </div>
            )}

            {/* If no report loaded */}
            {!loading && !report && (
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[500px]" id="empty-state">
                <Compass className="w-12 h-12 text-slate-700 mb-4 animate-spin" style={{ animationDuration: "15s" }} />
                <h3 className="text-lg font-bold text-slate-300">Nenhum Diagnóstico Ativo</h3>
                <p className="text-slate-500 max-w-lg mt-2 mb-6 leading-relaxed text-xs">
                  Para ver um mapeamento genético-biomecânico de alta fidelidade, clique em um dos arquétipos rápidos do SocieFor no topo ou preencha seus parâmetros corporais e envie fotos para análise do Gemini.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => loadPreset(PRESET_ARCHETYPES[0])}
                    className="px-4 py-2 border border-slate-800 hover:border-slate-700 rounded bg-slate-950 text-slate-300 text-xs transition-colors"
                  >
                    Carregar André Lages (PDF)
                  </button>
                </div>
              </div>
            )}

            {/* Complete premium report rendering */}
            {!loading && report && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                
                {/* Result Top Badge/Shield Card */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
                  
                  <div className="flex flex-col md:flex-row gap-5 items-start justify-between relative z-10">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-slate-800 text-emerald-400 font-mono text-[11px] border border-slate-750 font-bold uppercase tracking-wider">
                          Biótipo Classificado
                        </div>
                        {activePresetId ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-sky-500/10 text-sky-400 font-mono text-[10px] border border-sky-500/20">
                            👤 Referência Exemplo: {PRESET_ARCHETYPES.find(p => p.id === activePresetId)?.name}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[10px] border border-emerald-500/30">
                            👤 Seu Perfil Salvo Ativo
                          </div>
                        )}
                      </div>
                      <h2 className="text-2xl font-black text-white">{report.athleticProfile.archetype}</h2>
                      <p className="text-slate-350 text-xs leading-relaxed max-w-xl">
                        {report.athleticProfile.biomechanicsDescription}
                      </p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 shrink-0 text-center md:text-right min-w-[140px] space-y-1.5">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono block">Modelo Muscular</span>
                      <span className="text-base font-extrabold text-white block">
                        {report.athleticProfile.muscularModel === "Híbrido" ? "Híbrido (Balestra)" : report.athleticProfile.muscularModel === "Serie" ? "Em Série (Estilingue)" : "Paralelo (Trator)"}
                      </span>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-400"
                          style={{ 
                            width: report.athleticProfile.muscularModel === "Híbrido" ? "80%" : report.athleticProfile.muscularModel === "Serie" ? "100%" : "40%" 
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bullet strengths Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6 pt-5 border-t border-slate-850 text-slate-200">
                    {report.athleticProfile.strengths.slice(0, 4).map((str, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></div>
                        <span className="line-clamp-2 leading-tight text-slate-300">{str}</span>
                      </div>
                    ))}
                  </div>
                  
                </div>

                {/* Highly interactive Share / Export Options Block */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/20 text-emerald-400">
                      <Share2 className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">Compartilhar Diagnóstico da História Familiar</span>
                      <span className="text-[10px] text-slate-400 block font-sans">Compartilhe no WhatsApp ou imprima um PDF estruturado de suas origens</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    {/* Copy full formatted text card to Clipboard */}
                    <button
                      onClick={copyReportToClipboard}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-white transition-colors text-xs font-medium font-mono"
                      title="Copiar relatório estruturado em texto para blocos de notas"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Laudo TXT</span>
                        </>
                      )}
                    </button>

                    {/* WhatsApp share */}
                    <button
                      onClick={shareOnWhatsApp}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 transition-colors text-xs font-bold font-sans"
                      title="Compartilhar resumo e classificação no WhatsApp"
                    >
                      <svg className="w-3.5 h-3.5 fill-current text-slate-950" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8.15 1.7 1.45.6 4.3 1.1 5.9.1 1.7.3 3.6.4 5.3l.1.5c.1.5.3.8.7.8 1 .1 1.9-.3 2.9-.8 1-.5 1.8-1.2 2.6-1.9 1.4-1.3 2.5-3 3-4.9.5-1.9.4-4-.4-5.8-.8-1.8-2.2-3.2-3.9-4.1-1.7-.9-3.7-1.2-5.6-1-1.9.2-3.7.9-5.1 2.1-1.4 1.2-2.3 2.9-2.7 4.7-.4 1.8-.2 3.8.6 5.5l.4.8-.4 1.4-.4 1.6z"/>
                      </svg>
                      <span>No WhatsApp</span>
                    </button>

                    {/* PDF/Print trigger */}
                    <button
                      onClick={() => window.print()}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-405 text-slate-100 hover:text-white transition-colors text-xs font-bold font-sans"
                      title="Salvar ou Imprimir como PDF profissional"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Salvar PDF / Imagem</span>
                    </button>
                  </div>
                </div>

                {/* Switch Tabs Row */}
                <div className="flex border-b border-slate-850 gap-2">
                  <button 
                    onClick={() => setActiveTab("phenotype")}
                    className={`py-3 px-5 text-sm font-semibold tracking-wide border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "phenotype" 
                        ? "border-emerald-500 text-white bg-slate-900/30" 
                        : "border-transparent text-slate-450 hover:text-slate-100"
                    }`}
                  >
                    <Layers className="w-4 h-4 text-emerald-400" />
                    <span>Mapeamento & Fenótipo</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab("biomechanics")}
                    className={`py-3 px-5 text-sm font-semibold tracking-wide border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "biomechanics" 
                        ? "border-emerald-500 text-white bg-slate-900/30" 
                        : "border-transparent text-slate-450 hover:text-slate-100"
                    }`}
                  >
                    <Sliders className="w-4 h-4 text-teal-400" />
                    <span>Física de Molas (Hill Model)</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab("history")}
                    className={`py-3 px-5 text-sm font-semibold tracking-wide border-b-2 transition-all flex items-center gap-2 ${
                      activeTab === "history" 
                        ? "border-emerald-500 text-white bg-slate-900/30" 
                        : "border-transparent text-slate-450 hover:text-slate-100"
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-sky-400" />
                    <span>História & Diáspora</span>
                  </button>
                </div>

                {/* TAB CONTENT: PHENOTYPE MAPPING */}
                {activeTab === "phenotype" && (
                  <div className="space-y-6" id="phenotype-tab">
                    
                    {/* Ancestry Estimate Percentages Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Left: Interactive list of genes */}
                      <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-850 space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
                          CONTRIBUIÇÕES ANCESTRAIS FENOTÍPICAS
                        </h3>
                        
                        <div className="space-y-3">
                          {report.ancestryEstimates.map((estimate, idx) => (
                            <div 
                              key={idx} 
                              onClick={() => setExpandedEstimateIdx(expandedEstimateIdx === idx ? null : idx)}
                              className={`p-3 rounded-lg border transition-all cursor-pointer ${
                                expandedEstimateIdx === idx 
                                  ? "bg-slate-950 border-slate-700 shadow-md" 
                                  : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                              }`}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-slate-200 text-xs">{estimate.region}</span>
                                <span className="font-mono text-xs font-bold text-emerald-400">{estimate.percentage}%</span>
                              </div>

                              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                  style={{ width: `${estimate.percentage}%` }}
                                />
                              </div>

                              {expandedEstimateIdx === idx ? (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  className="mt-3 text-slate-400 text-xs border-t border-slate-850 pt-2.5 space-y-1 leading-relaxed"
                                >
                                  <span className="block font-medium text-slate-300">Anisotropia Adaptativa:</span>
                                  <p>{estimate.details}</p>
                                  <span className="block text-[10px] text-slate-500 font-mono italic mt-1.5">
                                    Traço visível: {estimate.characteristics}
                                  </span>
                                </motion.div>
                              ) : (
                                <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
                                  <span>{estimate.characteristics}</span>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right: Interactive Flow Arrows Map Rendering strictly in SVG matching PDF colors */}
                      <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono mb-2 flex items-center justify-between">
                            <span>MIGRAÇÕES PLANETÁRIAS DO SEU DNA</span>
                            <span className="text-[10px] text-slate-500 font-normal">Fluxos de Biomecânica</span>
                          </h3>
                          <p className="text-slate-400 text-[11px] leading-relaxed mb-4">
                            Mapa vetorial estilizado baseado no registro técnico da diáspora do <strong>Arapemã (Baixo Amazonas)</strong> e rotas eurasianas/africanas continentais.
                          </p>
                        </div>

                        {/* Interactive World Map SVG with pulsing flows */}
                        <div className="bg-slate-950 p-2 rounded-lg border border-slate-850 flex-1 flex items-center justify-center relative overflow-hidden h-72">
                          <svg viewBox="0 0 800 450" className="w-full h-full text-slate-850 opacity-90">
                            {/* Blue Oceans */}
                            <rect width="100%" height="100%" fill="#020617" />
                            
                            {/* Simple World Outline */}
                            {/* North America */}
                            <path d="M100 80 L180 60 L240 100 L300 120 L270 180 L220 190 L180 160 L140 160 L120 130 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                            {/* South America */}
                            <path d="M220 200 L240 200 L280 230 L320 280 L280 380 L250 420 L230 420 L220 320 L210 240 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                            {/* Europe & Asia Outline */}
                            <path d="M380 60 L450 40 L520 20 L680 40 L740 60 L780 120 L760 180 L700 220 L620 180 L580 170 L540 150 L460 170 L400 120 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                            {/* Africa Outline */}
                            <path d="M400 160 L450 150 L500 180 L520 220 L480 320 L450 350 L430 350 L400 240 L380 200 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                            {/* Italy Outline */}
                            <path d="M440 110 L445 118 L440 122 L437 115 Z" fill="#334155" stroke="#3b82f6" strokeWidth="1" />

                            {/* Rivers Layer: Amazon / Tapajós Basin */}
                            <path d="M225 240 Q250 245 285 242 T320 248" fill="none" stroke="#0ea5e9" strokeWidth="2.5" className="animate-pulse" />
                            <circle cx="260" cy="243" r="3.5" fill="#facc15" />
                            <text x="250" y="235" className="fill-slate-400 font-mono text-[9px] font-bold">Arapemã/Santarém</text>

                            {/* Flow Paths with animations */}
                            
                            {/* 1. Sahel Yellow Route (Guinea/Senegal to Grão-Pará Belém) */}
                            <path d="M385 180 Q300 200 260 243" fill="none" stroke="#eab308" strokeWidth="2" strokeDasharray="5,5" />
                            <path d="M385 180 Q300 200 260 243" fill="none" stroke="#eab308" strokeWidth="3" strokeLinecap="round" className="stroke-dash-animated" style={{ strokeDasharray: "15, 150" }} />
                            
                            {/* 2. Bantu Blue Route (Congo/Angola to Belém) */}
                            <path d="M430 260 Q340 280 260 243" fill="none" stroke="#06b6d4" strokeWidth="2" strokeDasharray="5,5" />
                            <path d="M430 260 Q340 280 260 243" fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" className="stroke-dash-animated" style={{ strokeDasharray: "15, 120" }} />

                            {/* 3. Mediterranean Red Route (Italy to Belém) */}
                            <path d="M440 115 Q350 150 260 243" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="4,4" />
                            
                            {/* 4. Beringia Green Route (Siberia down the Americas) */}
                            <path d="M720 70 Q600 60 220 80 T260 243" fill="none" stroke="#10b981" strokeWidth="1.2" strokeDasharray="5,5" />

                            {/* Anchors/Pinpoints */}
                            <circle cx="385" cy="180" r="4.5" fill="#eab308" />
                            <circle cx="430" cy="260" r="4.5" fill="#06b6d4" />
                            <circle cx="440" cy="115" r="4" fill="#f43f5e" />

                            {/* Legends layout */}
                            <g transform="translate(15, 330)">
                              <rect width="180" height="110" rx="4" fill="#020617" stroke="#1e293b" opacity="0.9" />
                              <text x="10" y="20" className="fill-slate-300 font-mono text-[10px] font-bold">ROTAS METABÓLICAS</text>
                              <circle cx="15" cy="38" r="3.5" fill="#eab308" />
                              <text x="25" y="41" className="fill-slate-400 font-mono text-[9px]">Linhagem Sahel (Mola/Altura)</text>
                              
                              <circle cx="15" cy="58" r="3.5" fill="#06b6d4" />
                              <text x="25" y="61" className="fill-slate-400 font-mono text-[9px]">Linhagem Bantu (Torque/Potência)</text>

                              <circle cx="15" cy="78" r="3.5" fill="#10b981" />
                              <text x="25" y="81" className="fill-slate-400 font-mono text-[9px]">Linhagem Indígena (Nadadeira)</text>

                              <circle cx="15" cy="98" r="3.5" fill="#f43f5e" />
                              <text x="25" y="101" className="fill-slate-400 font-mono text-[9px]">Mediterrânea (Ventre Muscular)</text>
                            </g>
                          </svg>
                        </div>
                      </div>

                    </div>

                    {/* Explanatory Cards by Sector */}
                    <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-850 space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
                        ANÁLISE DETALHADA POR SEGMENTO FENOTÍPICO
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Segment 1: Rosto e Olhar */}
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-850/80">
                          <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2.5">
                            <span className="text-lg">👁️</span>
                            <span className="font-bold text-white text-xs font-mono">O Olhar Adaptativo ("Óculos de Sol")</span>
                          </div>
                          <p className="text-slate-400 text-xs leading-relaxed">
                            {report.anatomyAnalysis.faceAndEyes}
                          </p>
                        </div>

                        {/* Segment 2: Pernas e Biomecânica */}
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-850/80">
                          <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2.5">
                            <span className="text-lg">🦵</span>
                            <span className="font-bold text-white text-xs font-mono">O Chassi do Motor ("Mola vs Remo")</span>
                          </div>
                          <p className="text-slate-400 text-xs leading-relaxed">
                            {report.anatomyAnalysis.legsAndBiomechanics}
                          </p>
                        </div>

                        {/* Segment 3: Tronco, Ombros & Clavícula */}
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-850/80">
                          <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2.5">
                            <span className="text-lg">🧍</span>
                            <span className="font-bold text-white text-xs font-mono">Tronco, Ombros & Clavícula</span>
                          </div>
                          <p className="text-slate-400 text-xs leading-relaxed">
                            {report.anatomyAnalysis.trunkAndShoulders || "Análise de envergadura de clavícula indicando largura de ombros proporcional aos torques do tronco superior, estabilizando e otimizando movimentos terrestres e hidrodinâmicos históricos."}
                          </p>
                        </div>
                      </div>

                      {/* Customized Specific request answer slot */}
                      {report.anatomyAnalysis.customRequest && (
                        <div className="p-4 bg-emerald-950/20 border border-emerald-500/10 rounded-lg text-slate-300">
                          <div className="flex items-center gap-2 mb-2">
                            <Brain className="w-4 h-4 text-emerald-400" />
                            <strong className="text-emerald-300 text-xs font-mono uppercase tracking-wider">
                              Análise Focada do Seu Pedido Especial (Knee/Custom)
                            </strong>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-450 italic">
                            "{report.anatomyAnalysis.customRequest}"
                          </p>
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* TAB CONTENT: SPRING BIOMECHANICS SIMULATOR (Based on Hill Model) */}
                {activeTab === "biomechanics" && (
                  <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-850 space-y-6" id="biomechanics-tab">
                    
                    <div className="border-b border-slate-850 pb-4 mb-4">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Sliders className="w-5 h-5 text-teal-400" />
                        <span>Simulador do Modelo Muscular de Hill (Elasticidade Isométrica)</span>
                      </h3>
                      <p className="text-slate-400 text-xs leading-relaxed mt-1">
                        Estudos da cinesiologia moderna explicam a musculatura e tendões como sistemas acústicos de amortecedores e molas. Mude os seletores abaixo com base em sua panturrilha e tendão absolutos para ver a física mecânica resultante do seu salto e passada.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                      
                      {/* Spring Tuning Controllers */}
                      <div className="space-y-4">
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-slate-200">Constante Elástica do Tendão (Rigidez k)</span>
                            <span className="font-mono text-emerald-400">{springK} N/cm</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={springK}
                            onChange={(e) => {
                              setSpringK(Number(e.target.value));
                              setActivePresetId(null);
                            }}
                            className="w-full accent-emerald-500 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
                          />
                          <p className="text-[10px] text-slate-500 leading-normal">
                            Valores altos indicam um tendão rígido e resistente (catapulta do Sahel africano). Valores baixos indicam tendão mais flexível.
                          </p>
                        </div>

                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-slate-200">Área de Secção Transversal do Músculo (Km)</span>
                            <span className="font-mono text-emerald-400">{muscleArea} cm²</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={muscleArea}
                            onChange={(e) => {
                              setMuscularArea(Number(e.target.value));
                              setActivePresetId(null);
                            }}
                            className="w-full accent-teal-500 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
                          />
                          <p className="text-[10px] text-slate-500 leading-normal">
                            Representa a área muscular disponível para fixação (Ventre muscular longo indígena/italiano). Cria uma âncora isométrica inquebrável.
                          </p>
                        </div>
                      </div>

                      {/* Dynamic Visual Spring Demonstration */}
                      <div className="bg-slate-950 p-4 rounded-lg border border-slate-850 flex flex-col items-center justify-center min-h-[180px] relative overflow-hidden">
                        
                        {/* Muscle and Tendon representation in SVG */}
                        <svg viewBox="0 0 400 160" className="w-full max-w-sm h-36">
                          {/* Top Anchor */}
                          <line x1="10" y1="30" x2="390" y2="30" stroke="#334155" strokeWidth="4" />
                          
                          {/* Parallel Muscle spring (flat paddle) style */}
                          <g transform="translate(100, 30)">
                            {/* Width representing muscleArea */}
                            <path 
                              d={`M-${muscleArea/2} 0 Q-${muscleArea/2 + 20} 25 0 50 Q${muscleArea/2 + 20} 25 ${muscleArea/2} 0 Z`} 
                              fill="#0ea5e9" 
                              opacity="0.3" 
                            />
                            <rect x={`-${muscleArea/2}`} y="0" width={muscleArea} height="50" fill="#0d9488" rx="8" className="animate-pulse" />
                            <text x="0" y="30" textAnchor="middle" fill="#ffffff" className="font-mono text-[9px]">MÚSCULO (Ventre)</text>
                          </g>

                          {/* Series Tendon spring */}
                          <g transform="translate(100, 80)">
                            {/* Draw a zigzag coil spring represent matching k */}
                            <path 
                              d={`M0 0 L15 5 L-15 15 L15 25 L-15 35 L15 45 L0 50`} 
                              fill="none" 
                              stroke="#10b981" 
                              strokeWidth={springK / 15} 
                              className="transition-all"
                            />
                            <text x="50" y="30" fill="#10b981" className="font-mono text-[9px]">TENDÃO</text>
                          </g>

                          {/* Force Direction Indicator of the joint */}
                          <g transform="translate(260, 20)">
                            <rect width="120" height="110" rx="4" fill="#020617" stroke="#1e293b" />
                            <text x="10" y="20" className="fill-slate-500 font-mono text-[9px]">FÍSICA DA ARTICULAÇÃO</text>
                            
                            <text x="10" y="45" className="fill-slate-200 font-bold text-xs">Força Bruta: <tspan className="fill-emerald-400 font-mono">{biomech.forceNewton} N</tspan></text>
                            <text x="10" y="65" className="fill-slate-200 text-[10px]">Energia elástica:</text>
                            <text x="10" y="80" className="fill-teal-400 font-mono font-bold text-sm">{biomech.energyJoules} J</text>
                            <text x="10" y="100" className="fill-slate-500 text-[9px] italic">k = {springK} N/cm</text>
                          </g>
                        </svg>

                        <div className="w-full text-center mt-3 pt-2.5 border-t border-slate-900/60">
                          <span className="text-xs font-mono text-emerald-400 block mb-1">Diagnóstico Dinâmico de Hill:</span>
                          <span className="text-[11px] text-slate-300 block">{biomech.currentAnatomicalDescription}</span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-1">Fibras ativas excitáveis motoramente: {biomech.activeFibers}</span>
                        </div>
                      </div>

                    </div>

                    {/* Hill Model Detailed Analysis */}
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-850/80">
                      <span className="block text-xs font-mono font-bold text-emerald-400 uppercase mb-2">
                        RELATÓRIO DO MODELO MATEMÁTICO DE HILL
                      </span>
                      <p className="text-slate-350 text-xs leading-relaxed">
                        {report.athleticProfile.hillModelAnalysis}
                      </p>
                    </div>

                  </div>
                )}

                {/* TAB CONTENT: HISTORY & DIASPORA */}
                {activeTab === "history" && (
                  <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-850 space-y-6" id="history-tab">
                    
                    <div className="border-b border-slate-850 pb-4">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-sky-400" />
                        <span>A Diáspora do Arapemã & A Companhia do Grão-Pará</span>
                      </h3>
                      <p className="text-slate-400 text-xs leading-relaxed mt-1">
                        Sua herança fenotípica não é um acaso aleatório; ela é a marca biológica e física deixada pelas correntes de rios, climas áridos africanos e as complexas rotas de escravização e resistência na Amazônia.
                      </p>
                    </div>

                    <div className="prose prose-invert prose-xs max-w-none text-slate-300 space-y-4">
                      <p className="leading-relaxed text-xs">
                        {report.historicalContext}
                      </p>
                      
                      <div className="p-4 bg-slate-950 rounded-lg border border-slate-850 space-y-3">
                        <h4 className="font-mono text-xs text-white font-bold uppercase tracking-wider">
                          CRONOLOGIA E HISTÓRIA DO ARAPEMÃ
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div>
                            <span className="text-emerald-400 font-mono font-bold block">Século XVIII (1755 - 1778)</span>
                            <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                              O Marquês de Pombal cria o monopólio da Companhia do Grão-Pará e Maranhão, trazendo navios diretamente de Bissau e Cacheu para o porto de Belém. Introdução da genética Saheliana.
                            </p>
                          </div>
                          <div>
                            <span className="text-teal-400 font-mono font-bold block">Século XIX / XX</span>
                            <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                              Quilombolas fogem e fundam pontos de resistência como o Arapemã na região de várzea de Santarém. Ocorre o cruzamento intenso com os indígenas Tapajós e imigrantes mediterrâneos.
                            </p>
                          </div>
                          <div>
                            <span className="text-red-400 font-mono font-bold block">Fevereiro de 2026</span>
                            <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                              A erosão das "Terras Caídas" leva ao colapso do território físico de várzea. A comunidade é realocada, mas a rede biológica e identidade social de resistência quilombola permanece em você.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Practical Recommendations card */}
                <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-850 space-y-4">
                  <div className="border-b border-slate-850 pb-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-2">
                      <Brain className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span>Habilidades Cognitivas & Herança Evolutiva</span>
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">CIÊNCIA COGNITIVA E ARQUEOLOGIA DA MENTE</p>
                  </div>
                  
                  {report.cognitiveHeritage ? (
                    <div className="bg-emerald-950/20 border border-emerald-500/10 p-4 rounded-lg text-slate-300 text-xs leading-relaxed space-y-2">
                      <p className="font-sans">
                        {report.cognitiveHeritage}
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-950/40 rounded border border-slate-900 italic text-slate-500 text-xs text-center">
                      Carregando estimativas cognitivas adaptativas dos povos originários...
                    </div>
                  )}

                  <div className="border-b border-slate-850 pb-2.5 pt-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400 font-mono flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-teal-400" />
                      <span>Prescrições de Atividade Física & Prática Corporal esportiva</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {report.recommendations.map((rec, idx) => (
                      <div key={idx} className="bg-slate-950 p-4 rounded-lg border border-slate-850 flex gap-2.5">
                        <span className="text-base text-emerald-400 font-mono font-bold">0{idx + 1}.</span>
                        <p className="text-slate-400 text-xs leading-relaxed">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

          </main>

        </div>

      </div>

      {/* Educational Scientific Reference Modal explaining Anthropological Models */}
      <AnimatePresence>
        {showEduModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl w-full text-slate-300 relative space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-white font-sans flex items-center gap-2">
                    <BookOpen className="text-emerald-400 w-5 h-5" />
                    <span>Embasamento Científico & Modelos Antropológicos</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">FUNDAMENTAÇÃO METODOLÓGICA SOCIEFOR-PRO</p>
                </div>
                <button
                  onClick={() => setShowEduModal(false)}
                  className="text-slate-400 hover:text-white text-xl font-mono leading-none border border-slate-800 rounded p-1 hover:bg-slate-800 transition-colors"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-4 text-xs leading-relaxed overflow-y-auto max-h-[60vh] pr-1 scrollbar-thin">
                <div>
                  <h4 className="text-emerald-400 font-bold uppercase tracking-wider text-[10px] mb-1 font-mono">1. Modelo Adaptativo de Alavancas (Hill-Cinesiologia)</h4>
                  <p>
                    Utilizado para correlacionar a mecânica bípede com musculatura in situ. O modelo de <strong>Hill (Elemento Elástico em Série - CC / SEC / PEC)</strong> classifica a estrutura muscular do indivíduo (especialmente de articulações do joelho e calcanhar de Aquiles) quanto ao torque contra solo macio (várzeas) ou de reação rápida (solo rígido).
                  </p>
                </div>

                <div>
                  <h4 className="text-emerald-400 font-bold uppercase tracking-wider text-[10px] mb-1 font-mono">2. Regras Biogeográficas de Allen e Bergmann</h4>
                  <p>
                    A regra de <strong>Allen</strong> postula que indivíduos de regiões tropicais desenvolvem apêndices proporcionalmente mais longos para dissipação térmica térmica eficiente. Já a regra de <strong>Bergmann</strong> dita o tamanho corporal corporativo relativo à conservação calórica. Analisamos a envergadura de ombros, clavícula e comprimento tibial sob esta ótica de biogenética evolutiva.
                  </p>
                </div>

                <div>
                  <h4 className="text-emerald-400 font-bold uppercase tracking-wider text-[10px] mb-1 font-mono">3. A Diáspora de Clavícula de Vicente Salles</h4>
                  <p>
                    Assentado na tese historiográfica de <strong>Vicente Salles</strong> (autor referencial do Negro no Pará/Grão-Pará), compreende o isolamento e engenhosidade técnica das populações de mocambos e quilombos do Baixo Amazonas (como Santarém e Arapemã). A envergadura de ombros larga reflete a seleção adaptativa em atividades de navegação em águas volumosas em canoas a remo cruzadas com traços indígenas Tapajós de nado e resistência à umidade severa.
                  </p>
                </div>

                <div>
                  <h4 className="text-emerald-400 font-bold uppercase tracking-wider text-[10px] mb-1 font-mono">4. Fenotipagem Ocular e Fenda Palpebral</h4>
                  <p>
                    A fenda palpebral com prega epicântica vestigial de origem eurasiana-beringiana (comum nas populações nativas das Américas) funciona biologicamente como barreira adaptativa de luz ultravioleta e ventos de areia/ripários, protegendo a integridade macular.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 flex justify-end">
                <button
                  onClick={() => setShowEduModal(false)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded transition-all"
                >
                  Entendi e Concordo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Styled inline animation css to satisfy spring maps */}
      <style>{`
        .stroke-dash-animated {
          animation: flowDash 3s linear infinite;
        }
        @keyframes flowDash {
          to {
            stroke-dashoffset: -120;
          }
        }
      `}</style>
    </div>
  );
}
