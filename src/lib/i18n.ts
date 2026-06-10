export type Language = "en" | "es" | "fr" | "ht" | "pt";

export const LANGUAGES: { code: Language; label: string; nativeName: string }[] = [
  { code: "en", label: "English", nativeName: "English" },
  { code: "es", label: "Spanish", nativeName: "Español" },
  { code: "fr", label: "French", nativeName: "Français" },
  { code: "ht", label: "Haitian Creole", nativeName: "Kreyòl Ayisyen" },
  { code: "pt", label: "Portuguese", nativeName: "Português" },
];

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  ht: "Haitian Creole",
  pt: "Portuguese",
};

type TranslationStrings = {
  heroTitle1: string;
  heroTitle2: string;
  tagline: string;
  homeSubtitle: string;
  textareaPlaceholder: string;
  analyze: string;
  analyzing: string;
  clear: string;
  exampleText: string;
  urlSectionTitle: string;
  urlSectionOptional: string;
  urlPlaceholder: string;
  fetchArticle: string;
  fetching: string;
  urlHelperText: string;
  disclaimer: string;
  newsSource: string;
  newsSourcePlaceholder: string;
  newsSourceHelper: string;
  articleTextLabel: string;

  // Results
  biasScore: string;
  emotionalIntensity: string;
  overallRisk: string;
  highlighted: string;
  claims: string;
  neutralRewrite: string;
  transparency: string;
  emotionallyLoaded: string;
  speculative: string;
  factualNeutral: string;
  topTriggers: string;
  reasoning: string;
  analyzeNewText: string;
  copyResults: string;
  copyFullReport: string;
  resultsCopied: string;
  noResults: string;
  goBack: string;
  consensus: string;
  whatToVerify: string;

  // Credibility scores
  sourceCredibility: string;
  sourceNotFound: string;
  claimVerification: string;
  crossSourceConsensus: string;
  sourcesFound: string;
  biasFraming: string;

  // Score labels
  low: string;
  medium: string;
  high: string;
  unknown: string;

  // Claim types
  verifiable: string;
  opinion: string;
  speculativeType: string;

  // Methodology
  methodology: string;
  howItWorks: string;
  formulaTitle: string;
  sourceCredibilityTitle: string;
  sourceCredibilityDesc: string;
  claimVerificationTitle: string;
  claimVerificationDesc: string;
  crossConsensusTitle: string;
  crossConsensusDesc: string;
  biasFramingTitle: string;
  biasFramingDesc: string;
  importantNote: string;

  // Errors
  pasteTextError: string;
  analysisFailed: string;
  somethingWrong: string;
  invalidUrl: string;
  fetchFailed: string;
  notEnoughContent: string;
  notEnoughContentDesc: string;
  siteBlocked: string;
  articleFetched: string;
  translationUnavailable: string;

  language: string;

  // Pause Before Sharing
  pauseBeforeSharing: string;
  pauseHigh: string;
  pauseMedium: string;
  pauseLow: string;
  reviewKeyClaims: string;
};

const translations: Record<Language, TranslationStrings> = {
  en: {
    heroTitle1: "See the Bias.",
    heroTitle2: "Think Clearly.",
    tagline: "AI-Powered Media Credibility Analysis",
    homeSubtitle: "Paste any article, post, or statement to analyze its credibility, bias, and claim structure.",
    textareaPlaceholder: "Paste the full article, social media post, or news excerpt here...",
    analyze: "Analyze",
    analyzing: "Analyzing…",
    clear: "Clear",
    exampleText: "Try Example",
    urlSectionTitle: "Analyze by Article Link",
    urlSectionOptional: "(Optional)",
    urlPlaceholder: "Paste article URL",
    fetchArticle: "Fetch Article",
    fetching: "Fetching…",
    urlHelperText: "If the article is accessible, we'll extract the main content automatically. If it's blocked or paywalled, you can paste the text instead.",
    disclaimer: "TruthLens scores credibility — it does not declare absolute truth. Always cross-check important claims.",
    newsSource: "News Source",
    newsSourcePlaceholder: "e.g. CNN, Breitbart, BBC, Fox News, local blog URL...",
    newsSourceHelper: "We'll look up this source's credibility track record",
    articleTextLabel: "Paste Article or Post",
    biasScore: "Bias Score",
    emotionalIntensity: "Emotional Intensity",
    overallRisk: "Overall Risk",
    highlighted: "Highlighted",
    claims: "Claims",
    neutralRewrite: "Neutral Rewrite",
    transparency: "Transparency",
    emotionallyLoaded: "Emotionally loaded",
    speculative: "Speculative",
    factualNeutral: "Factual / Neutral",
    topTriggers: "Top Triggers",
    reasoning: "Reasoning",
    analyzeNewText: "Analyze New Text",
    copyResults: "Copy Results",
    copyFullReport: "Copy Full Report",
    resultsCopied: "Results copied to clipboard",
    noResults: "No analysis results found.",
    goBack: "Go Back",
    consensus: "Consensus",
    whatToVerify: "What to verify",
    sourceCredibility: "Source Credibility",
    sourceNotFound: "Source not in database",
    claimVerification: "Claim Verification",
    crossSourceConsensus: "Cross-Source Consensus",
    sourcesFound: "sources found",
    biasFraming: "Bias & Framing",
    low: "Low",
    medium: "Medium",
    high: "High",
    unknown: "Unknown",
    verifiable: "Verifiable",
    opinion: "Opinion",
    speculativeType: "Speculative",
    methodology: "Methodology",
    howItWorks: "How TruthLens Works",
    formulaTitle: "TruthLens Credibility Score Formula",
    sourceCredibilityTitle: "Source Credibility (35%)",
    sourceCredibilityDesc: "Looks up the news source against the Media Bias/Fact Check database. Sources are rated from Very High to Very Low factual reporting. If the source isn't found, a neutral default score is used.",
    claimVerificationTitle: "Claim Verification (25%)",
    claimVerificationDesc: "Extracts key claims from the article and checks them against the Google Fact Check Tools API. The score reflects how many claims have been independently verified as accurate.",
    crossConsensusTitle: "Cross-Source Consensus (25%)",
    crossConsensusDesc: "Searches for the same story across multiple news outlets using NewsAPI. More reputable sources covering the story = higher consensus score.",
    biasFramingTitle: "Bias & Framing (15%)",
    biasFramingDesc: "Uses AI to analyze language framing, loaded words, and emotional manipulation. Lower bias means a higher contribution to the credibility score.",
    importantNote: "The TruthLens Credibility Score is a weighted formula, not a definitive truth label. It combines multiple signals to help you evaluate media critically. Always check multiple sources.",
    pasteTextError: "Please paste some text to analyze",
    analysisFailed: "Analysis failed",
    somethingWrong: "Something went wrong. Please try again.",
    invalidUrl: "Please enter a valid article link.",
    fetchFailed: "Fetch failed",
    notEnoughContent: "Not enough content",
    notEnoughContentDesc: "We couldn't extract enough readable content. The article may be paywalled.",
    siteBlocked: "This site prevents automatic reading. Please copy and paste the article text instead.",
    articleFetched: "Article fetched successfully",
    translationUnavailable: "Translation temporarily unavailable. Displaying in English.",
    language: "Language",
    pauseBeforeSharing: "Pause Before Sharing",
    pauseHigh: "⚠ This content is highly emotionally charged and may contain strong framing. Consider verifying key claims before sharing.",
    pauseMedium: "Some persuasive or emotionally framed language detected. Review extracted claims before sharing.",
    pauseLow: "Language appears relatively neutral. Still review key claims before sharing.",
    reviewKeyClaims: "Review Key Claims",
  },
  es: {
    heroTitle1: "Ve el Sesgo.",
    heroTitle2: "Piensa con Claridad.",
    tagline: "Análisis de Credibilidad de Medios con IA",
    homeSubtitle: "Pega cualquier artículo, publicación o declaración para analizar su credibilidad, sesgo y estructura de afirmaciones.",
    textareaPlaceholder: "Pega el artículo completo, publicación de redes sociales o extracto de noticias aquí...",
    analyze: "Analizar",
    analyzing: "Analizando…",
    clear: "Limpiar",
    exampleText: "Probar Ejemplo",
    urlSectionTitle: "Analizar por Enlace",
    urlSectionOptional: "(Opcional)",
    urlPlaceholder: "Pega la URL del artículo",
    fetchArticle: "Obtener Artículo",
    fetching: "Obteniendo…",
    urlHelperText: "Si el artículo es accesible, extraeremos el contenido automáticamente.",
    disclaimer: "TruthLens evalúa la credibilidad — no declara verdad absoluta. Siempre verifica las afirmaciones importantes.",
    newsSource: "Fuente de Noticias",
    newsSourcePlaceholder: "ej. CNN, BBC, Fox News...",
    newsSourceHelper: "Buscaremos el historial de credibilidad de esta fuente",
    articleTextLabel: "Pegar Artículo o Publicación",
    biasScore: "Puntuación de Sesgo",
    emotionalIntensity: "Intensidad Emocional",
    overallRisk: "Riesgo General",
    highlighted: "Resaltado",
    claims: "Afirmaciones",
    neutralRewrite: "Reescritura Neutral",
    transparency: "Transparencia",
    emotionallyLoaded: "Carga emocional",
    speculative: "Especulativo",
    factualNeutral: "Factual / Neutral",
    topTriggers: "Principales Detonantes",
    reasoning: "Razonamiento",
    analyzeNewText: "Analizar Nuevo Texto",
    copyResults: "Copiar Resultados",
    copyFullReport: "Copiar Informe Completo",
    resultsCopied: "Resultados copiados al portapapeles",
    noResults: "No se encontraron resultados.",
    goBack: "Volver",
    consensus: "Consenso",
    whatToVerify: "Qué verificar",
    sourceCredibility: "Credibilidad de la Fuente",
    sourceNotFound: "Fuente no encontrada",
    claimVerification: "Verificación de Afirmaciones",
    crossSourceConsensus: "Consenso entre Fuentes",
    sourcesFound: "fuentes encontradas",
    biasFraming: "Sesgo y Encuadre",
    low: "Bajo",
    medium: "Medio",
    high: "Alto",
    unknown: "Desconocido",
    verifiable: "Verificable",
    opinion: "Opinión",
    speculativeType: "Especulativo",
    methodology: "Metodología",
    howItWorks: "Cómo Funciona TruthLens",
    formulaTitle: "Fórmula de Puntuación de Credibilidad",
    sourceCredibilityTitle: "Credibilidad de la Fuente (35%)",
    sourceCredibilityDesc: "Busca la fuente en la base de datos Media Bias/Fact Check. Las fuentes se califican de muy alto a muy bajo en reportaje factual.",
    claimVerificationTitle: "Verificación de Afirmaciones (25%)",
    claimVerificationDesc: "Extrae afirmaciones clave y las verifica con Google Fact Check Tools API.",
    crossConsensusTitle: "Consenso entre Fuentes (25%)",
    crossConsensusDesc: "Busca la misma historia en múltiples medios usando NewsAPI. Más fuentes = mayor consenso.",
    biasFramingTitle: "Sesgo y Encuadre (15%)",
    biasFramingDesc: "Usa IA para analizar el encuadre del lenguaje, palabras cargadas y manipulación emocional.",
    importantNote: "La puntuación de credibilidad es una fórmula ponderada, no una etiqueta definitiva. Siempre verifica múltiples fuentes.",
    pasteTextError: "Por favor pega texto para analizar",
    analysisFailed: "Análisis fallido",
    somethingWrong: "Algo salió mal. Intenta de nuevo.",
    invalidUrl: "Ingresa un enlace válido.",
    fetchFailed: "Error al obtener",
    notEnoughContent: "Contenido insuficiente",
    notEnoughContentDesc: "No se extrajo suficiente contenido. El artículo puede tener muro de pago.",
    siteBlocked: "Este sitio previene la lectura automática. Copia y pega el texto.",
    articleFetched: "Artículo obtenido",
    translationUnavailable: "Traducción no disponible. Mostrando en inglés.",
    language: "Idioma",
    pauseBeforeSharing: "Pausa Antes de Compartir",
    pauseHigh: "⚠ Este contenido tiene alta carga emocional. Verifica las afirmaciones antes de compartir.",
    pauseMedium: "Se detectó lenguaje persuasivo. Revisa las afirmaciones antes de compartir.",
    pauseLow: "El lenguaje parece neutral. Revisa las afirmaciones antes de compartir.",
    reviewKeyClaims: "Revisar Afirmaciones Clave",
  },
  fr: {
    heroTitle1: "Voyez le Biais.",
    heroTitle2: "Pensez Clairement.",
    tagline: "Analyse de Crédibilité des Médias par IA",
    homeSubtitle: "Collez un article, une publication ou une déclaration pour analyser sa crédibilité, son biais et ses affirmations.",
    textareaPlaceholder: "Collez l'article complet, la publication ou l'extrait ici...",
    analyze: "Analyser",
    analyzing: "Analyse en cours…",
    clear: "Effacer",
    exampleText: "Essayer un Exemple",
    urlSectionTitle: "Analyser par Lien",
    urlSectionOptional: "(Optionnel)",
    urlPlaceholder: "Collez l'URL de l'article",
    fetchArticle: "Récupérer l'Article",
    fetching: "Récupération…",
    urlHelperText: "Si l'article est accessible, nous extrairons le contenu automatiquement.",
    disclaimer: "TruthLens évalue la crédibilité — il ne déclare pas la vérité absolue. Vérifiez toujours les affirmations importantes.",
    newsSource: "Source d'Information",
    newsSourcePlaceholder: "ex. CNN, BBC, Fox News...",
    newsSourceHelper: "Nous vérifierons l'historique de crédibilité de cette source",
    articleTextLabel: "Coller l'Article ou la Publication",
    biasScore: "Score de Biais",
    emotionalIntensity: "Intensité Émotionnelle",
    overallRisk: "Risque Global",
    highlighted: "Surligné",
    claims: "Affirmations",
    neutralRewrite: "Réécriture Neutre",
    transparency: "Transparence",
    emotionallyLoaded: "Charge émotionnelle",
    speculative: "Spéculatif",
    factualNeutral: "Factuel / Neutre",
    topTriggers: "Principaux Déclencheurs",
    reasoning: "Raisonnement",
    analyzeNewText: "Analyser un Nouveau Texte",
    copyResults: "Copier les Résultats",
    copyFullReport: "Copier le Rapport Complet",
    resultsCopied: "Résultats copiés",
    noResults: "Aucun résultat trouvé.",
    goBack: "Retour",
    consensus: "Consensus",
    whatToVerify: "Quoi vérifier",
    sourceCredibility: "Crédibilité de la Source",
    sourceNotFound: "Source non trouvée",
    claimVerification: "Vérification des Affirmations",
    crossSourceConsensus: "Consensus Multi-Sources",
    sourcesFound: "sources trouvées",
    biasFraming: "Biais et Cadrage",
    low: "Faible",
    medium: "Moyen",
    high: "Élevé",
    unknown: "Inconnu",
    verifiable: "Vérifiable",
    opinion: "Opinion",
    speculativeType: "Spéculatif",
    methodology: "Méthodologie",
    howItWorks: "Comment Fonctionne TruthLens",
    formulaTitle: "Formule du Score de Crédibilité",
    sourceCredibilityTitle: "Crédibilité de la Source (35%)",
    sourceCredibilityDesc: "Vérifie la source dans la base Media Bias/Fact Check.",
    claimVerificationTitle: "Vérification des Affirmations (25%)",
    claimVerificationDesc: "Extrait et vérifie les affirmations via Google Fact Check Tools API.",
    crossConsensusTitle: "Consensus Multi-Sources (25%)",
    crossConsensusDesc: "Recherche la même histoire dans plusieurs médias via NewsAPI.",
    biasFramingTitle: "Biais et Cadrage (15%)",
    biasFramingDesc: "Utilise l'IA pour analyser le cadrage, les mots chargés et la manipulation émotionnelle.",
    importantNote: "Le score de crédibilité est une formule pondérée, pas un label définitif. Vérifiez toujours plusieurs sources.",
    pasteTextError: "Veuillez coller du texte",
    analysisFailed: "Analyse échouée",
    somethingWrong: "Quelque chose s'est mal passé. Réessayez.",
    invalidUrl: "Entrez un lien valide.",
    fetchFailed: "Échec de la récupération",
    notEnoughContent: "Contenu insuffisant",
    notEnoughContentDesc: "Contenu insuffisant extrait. L'article est peut-être payant.",
    siteBlocked: "Ce site empêche la lecture automatique. Copiez et collez le texte.",
    articleFetched: "Article récupéré",
    translationUnavailable: "Traduction indisponible. Affichage en anglais.",
    language: "Langue",
    pauseBeforeSharing: "Pause Avant de Partager",
    pauseHigh: "⚠ Ce contenu est fortement chargé émotionnellement. Vérifiez les affirmations avant de partager.",
    pauseMedium: "Langage persuasif détecté. Examinez les affirmations avant de partager.",
    pauseLow: "Le langage semble neutre. Examinez les affirmations avant de partager.",
    reviewKeyClaims: "Examiner les Affirmations",
  },
  ht: {
    heroTitle1: "Wè Patipri a.",
    heroTitle2: "Panse Klèman.",
    tagline: "Analiz Kredibilite Medya ak IA",
    homeSubtitle: "Kole nenpòt atik, pòs oswa deklarasyon pou analize kredibilite, patipri ak estrikti reklamasyon li.",
    textareaPlaceholder: "Kole atik konplè a, pòs medya sosyal oswa ekstrè nouvèl isit la...",
    analyze: "Analize",
    analyzing: "Ap analize…",
    clear: "Efase",
    exampleText: "Eseye Egzanp",
    urlSectionTitle: "Analize pa Lyen",
    urlSectionOptional: "(Opsyonèl)",
    urlPlaceholder: "Kole URL atik la",
    fetchArticle: "Chèche Atik",
    fetching: "Ap chèche…",
    urlHelperText: "Si atik la aksesib, n ap ekstrè kontni an otomatikman.",
    disclaimer: "TruthLens evalye kredibilite — li pa deklare verite absoli. Toujou verifye reklamasyon enpòtan yo.",
    newsSource: "Sous Nouvèl",
    newsSourcePlaceholder: "egz. CNN, BBC, Fox News...",
    newsSourceHelper: "N ap chèche dosye kredibilite sous sa a",
    articleTextLabel: "Kole Atik oswa Pòs",
    biasScore: "Nòt Patipri",
    emotionalIntensity: "Entansite Emosyonèl",
    overallRisk: "Risk Jeneral",
    highlighted: "Soulinye",
    claims: "Reklamasyon",
    neutralRewrite: "Reekri Nèt",
    transparency: "Transparans",
    emotionallyLoaded: "Chaj emosyonèl",
    speculative: "Spekilatif",
    factualNeutral: "Faktyèl / Nèt",
    topTriggers: "Prensipal Deklanché",
    reasoning: "Rezonman",
    analyzeNewText: "Analize Nouvo Tèks",
    copyResults: "Kopye Rezilta",
    copyFullReport: "Kopye Rapò Konplè",
    resultsCopied: "Rezilta kopye",
    noResults: "Pa gen rezilta.",
    goBack: "Retounen",
    consensus: "Konsansis",
    whatToVerify: "Kisa pou verifye",
    sourceCredibility: "Kredibilite Sous",
    sourceNotFound: "Sous pa nan baz done",
    claimVerification: "Verifikasyon Reklamasyon",
    crossSourceConsensus: "Konsansis Plizyè Sous",
    sourcesFound: "sous jwenn",
    biasFraming: "Patipri ak Kadraj",
    low: "Ba",
    medium: "Mwayen",
    high: "Wo",
    unknown: "Enkoni",
    verifiable: "Verifyab",
    opinion: "Opinyon",
    speculativeType: "Spekilatif",
    methodology: "Metodoloji",
    howItWorks: "Kijan TruthLens Travay",
    formulaTitle: "Fòmil Nòt Kredibilite",
    sourceCredibilityTitle: "Kredibilite Sous (35%)",
    sourceCredibilityDesc: "Chèche sous la nan baz done Media Bias/Fact Check.",
    claimVerificationTitle: "Verifikasyon Reklamasyon (25%)",
    claimVerificationDesc: "Ekstrè reklamasyon kle epi verifye yo ak Google Fact Check Tools API.",
    crossConsensusTitle: "Konsansis Plizyè Sous (25%)",
    crossConsensusDesc: "Chèche menm istwa a nan plizyè medya ak NewsAPI.",
    biasFramingTitle: "Patipri ak Kadraj (15%)",
    biasFramingDesc: "Itilize IA pou analize kadraj lang, mo chaje ak manipilasyon emosyonèl.",
    importantNote: "Nòt kredibilite a se yon fòmil pondre, pa yon etikèt definitif. Toujou verifye plizyè sous.",
    pasteTextError: "Tanpri kole tèks pou analize",
    analysisFailed: "Analiz echwe",
    somethingWrong: "Yon bagay mal pase. Eseye ankò.",
    invalidUrl: "Antre yon lyen valab.",
    fetchFailed: "Echèk chèchman",
    notEnoughContent: "Pa ase kontni",
    notEnoughContentDesc: "Nou pa t kapab ekstrè ase kontni.",
    siteBlocked: "Sit sa a anpeche lekti otomatik. Kopye epi kole tèks la.",
    articleFetched: "Atik jwenn",
    translationUnavailable: "Tradiksyon pa disponib. Ap montre an anglè.",
    language: "Lang",
    pauseBeforeSharing: "Fè yon Poz Anvan ou Pataje",
    pauseHigh: "⚠ Kontni sa a gen anpil chaj emosyonèl. Verifye reklamasyon yo anvan ou pataje.",
    pauseMedium: "Gen langaj pèswazif detekte. Revize reklamasyon yo anvan ou pataje.",
    pauseLow: "Langaj la parèt nèt. Toujou revize reklamasyon yo anvan ou pataje.",
    reviewKeyClaims: "Revize Reklamasyon Kle",
  },
  pt: {
    heroTitle1: "Veja o Viés.",
    heroTitle2: "Pense com Clareza.",
    tagline: "Análise de Credibilidade de Mídia com IA",
    homeSubtitle: "Cole qualquer artigo, publicação ou declaração para analisar credibilidade, viés e estrutura de alegações.",
    textareaPlaceholder: "Cole o artigo completo, publicação de mídia social ou trecho de notícias aqui...",
    analyze: "Analisar",
    analyzing: "Analisando…",
    clear: "Limpar",
    exampleText: "Testar Exemplo",
    urlSectionTitle: "Analisar por Link",
    urlSectionOptional: "(Opcional)",
    urlPlaceholder: "Cole a URL do artigo",
    fetchArticle: "Buscar Artigo",
    fetching: "Buscando…",
    urlHelperText: "Se o artigo for acessível, extrairemos o conteúdo automaticamente.",
    disclaimer: "TruthLens avalia credibilidade — não declara verdade absoluta. Sempre verifique alegações importantes.",
    newsSource: "Fonte de Notícias",
    newsSourcePlaceholder: "ex. CNN, BBC, Fox News...",
    newsSourceHelper: "Verificaremos o histórico de credibilidade desta fonte",
    articleTextLabel: "Colar Artigo ou Publicação",
    biasScore: "Pontuação de Viés",
    emotionalIntensity: "Intensidade Emocional",
    overallRisk: "Risco Geral",
    highlighted: "Destacado",
    claims: "Alegações",
    neutralRewrite: "Reescrita Neutra",
    transparency: "Transparência",
    emotionallyLoaded: "Carga emocional",
    speculative: "Especulativo",
    factualNeutral: "Factual / Neutro",
    topTriggers: "Principais Gatilhos",
    reasoning: "Raciocínio",
    analyzeNewText: "Analisar Novo Texto",
    copyResults: "Copiar Resultados",
    copyFullReport: "Copiar Relatório Completo",
    resultsCopied: "Resultados copiados",
    noResults: "Nenhum resultado encontrado.",
    goBack: "Voltar",
    consensus: "Consenso",
    whatToVerify: "O que verificar",
    sourceCredibility: "Credibilidade da Fonte",
    sourceNotFound: "Fonte não encontrada",
    claimVerification: "Verificação de Alegações",
    crossSourceConsensus: "Consenso entre Fontes",
    sourcesFound: "fontes encontradas",
    biasFraming: "Viés e Enquadramento",
    low: "Baixo",
    medium: "Médio",
    high: "Alto",
    unknown: "Desconhecido",
    verifiable: "Verificável",
    opinion: "Opinião",
    speculativeType: "Especulativo",
    methodology: "Metodologia",
    howItWorks: "Como o TruthLens Funciona",
    formulaTitle: "Fórmula do Score de Credibilidade",
    sourceCredibilityTitle: "Credibilidade da Fonte (35%)",
    sourceCredibilityDesc: "Verifica a fonte na base Media Bias/Fact Check.",
    claimVerificationTitle: "Verificação de Alegações (25%)",
    claimVerificationDesc: "Extrai e verifica alegações com Google Fact Check Tools API.",
    crossConsensusTitle: "Consenso entre Fontes (25%)",
    crossConsensusDesc: "Busca a mesma história em vários veículos via NewsAPI.",
    biasFramingTitle: "Viés e Enquadramento (15%)",
    biasFramingDesc: "Usa IA para analisar enquadramento, palavras carregadas e manipulação emocional.",
    importantNote: "O score de credibilidade é uma fórmula ponderada, não um rótulo definitivo. Sempre verifique múltiplas fontes.",
    pasteTextError: "Cole texto para analisar",
    analysisFailed: "Análise falhou",
    somethingWrong: "Algo deu errado. Tente novamente.",
    invalidUrl: "Insira um link válido.",
    fetchFailed: "Falha na busca",
    notEnoughContent: "Conteúdo insuficiente",
    notEnoughContentDesc: "Não extraímos conteúdo suficiente. O artigo pode ter paywall.",
    siteBlocked: "Este site impede leitura automática. Copie e cole o texto.",
    articleFetched: "Artigo obtido",
    translationUnavailable: "Tradução indisponível. Exibindo em inglês.",
    language: "Idioma",
    pauseBeforeSharing: "Pause Antes de Compartilhar",
    pauseHigh: "⚠ Este conteúdo tem alta carga emocional. Verifique as alegações antes de compartilhar.",
    pauseMedium: "Linguagem persuasiva detectada. Revise as alegações antes de compartilhar.",
    pauseLow: "A linguagem parece neutra. Revise as alegações antes de compartilhar.",
    reviewKeyClaims: "Revisar Alegações-Chave",
  },
};

export function t(lang: Language, key: keyof TranslationStrings): string {
  return translations[lang]?.[key] ?? translations.en[key];
}

export function getScoreLabel(lang: Language, score: number): string {
  if (score <= 33) return t(lang, "low");
  if (score <= 66) return t(lang, "medium");
  return t(lang, "high");
}
