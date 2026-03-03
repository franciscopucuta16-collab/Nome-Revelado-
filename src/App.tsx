import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Search, Share2, RefreshCw, BookOpen, Star, Hash, Heart, History, User, Quote, Play, Square, Palette, Globe, Menu, X } from 'lucide-react';
import { generateNameInfo, NameInfo } from './services/geminiService';
import AdBanner from './components/AdBanner';
import MenuAd from './components/MenuAd';

// Funções utilitárias para contagem de letras
const countLetters = (str: string) => str.replace(/[^a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ]/g, '').length;
const countVowels = (str: string) => (str.match(/[aeiouáàâãéèêíïóôõöúAEIOUÁÀÂÃÉÈÊÍÏÓÔÕÖÚ]/g) || []).length;
const countConsonants = (str: string) => countLetters(str) - countVowels(str);

const loadingPhrases = [
  "Consultando os arquivos ancestrais...",
  "Analisando a numerologia do seu nome...",
  "Buscando as origens históricas...",
  "Mapeando a energia e personalidade...",
  "Preparando sua mensagem personalizada..."
];

export default function App() {
  // Estados da aplicação
  const [name, setName] = useState(''); // Armazena o nome digitado pelo usuário
  const [isLoading, setIsLoading] = useState(false); // Controla o estado de carregamento durante a chamada à API
  const [result, setResult] = useState<NameInfo | null>(null); // Armazena os dados retornados pela IA
  const [error, setError] = useState<string | null>(null); // Armazena mensagens de erro, se houver
  
  // Estados para a barra de progresso e gamificação
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingPhraseIndex, setLoadingPhraseIndex] = useState(0);

  // Estados para o Text-to-Speech
  const [isPlaying, setIsPlaying] = useState(false);
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

  // Estado para o efeito holográfico
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Estado para o Menu
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Cleanup do Text-to-Speech ao desmontar ou mudar o resultado
  useEffect(() => {
    return () => {
      if (synth && synth.speaking) {
        synth.cancel();
      }
    };
  }, [result, synth]);

  // Função principal para buscar os dados do nome
  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault(); // Evita o recarregamento da página ao enviar o formulário
    
    // Validação básica: verifica se o campo não está vazio
    if (!name.trim()) {
      setError('Por favor, digite um nome válido para descobrir seus segredos.');
      return;
    }
    
    // Reseta estados anteriores antes de nova busca
    setError(null);
    setIsLoading(true);
    setResult(null);
    setLoadingProgress(0);
    setLoadingPhraseIndex(0);

    // Inicia a barra de progresso simulada
    const progressInterval = setInterval(() => {
      setLoadingProgress(prev => {
        const next = prev + Math.random() * 10 + 5;
        return next > 90 ? 90 : next;
      });
    }, 600);

    // Alterna as frases de carregamento
    const phraseInterval = setInterval(() => {
      setLoadingPhraseIndex(prev => (prev + 1) % loadingPhrases.length);
    }, 2500);

    try {
      // Chama o serviço que se comunica com a API do Gemini
      const info = await generateNameInfo(name.trim());
      
      clearInterval(progressInterval);
      setLoadingProgress(100);
      
      // Pequeno delay para a barra chegar a 100% suavemente
      setTimeout(() => {
        setResult(info); // Salva o resultado no estado
        setIsLoading(false);
        clearInterval(phraseInterval);
      }, 600);
    } catch (err: any) {
      clearInterval(progressInterval);
      clearInterval(phraseInterval);
      setIsLoading(false);
      // Em caso de erro (ex: falha na API), exibe a mensagem amigável
      setError(err.message || 'Ocorreu um erro inesperado.');
    }
  };

  // Função para controlar a leitura do significado em áudio
  const toggleSpeech = () => {
    if (!synth) return;
    if (isPlaying) {
      synth.cancel();
      setIsPlaying(false);
    } else {
      if (result) {
        const textToRead = `${name}. Significado: ${result.significado}. Personalidade: ${result.personalidade}. Mensagem para você: ${result.mensagemMotivacional}`;
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.lang = 'pt-BR';
        utterance.onend = () => setIsPlaying(false);
        synth.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  // Função para compartilhar o resultado específico do usuário
  const handleShareResult = async () => {
    if (!result) return;
    
    // Texto formatado para o compartilhamento
    const shareText = `Descobri os segredos do meu nome (${name})!\nSignificado: ${result.significado}\nNúmero da Sorte: ${result.numeroSorte}\nDescubra o seu também em Nome Revelado!`;
    
    // Verifica se o navegador suporta a Web Share API (comum em dispositivos móveis)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Meu Nome Revelado',
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Erro ao compartilhar:', err);
      }
    } else {
      // Fallback para navegadores desktop: copia para a área de transferência
      navigator.clipboard.writeText(shareText + ' ' + window.location.href);
      alert('Resultado copiado para a área de transferência!');
    }
  };

  // Função para compartilhar a página inicial da aplicação
  const handleSharePage = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Nome Revelado',
          text: 'Descubra o significado profundo, a origem e os segredos ocultos por trás do seu nome com Inteligência Artificial.',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Erro ao compartilhar página:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link da página copiado para a área de transferência!');
    }
  };

  // Função para resetar a pesquisa e voltar à tela inicial
  const resetSearch = () => {
    if (synth && synth.speaking) synth.cancel();
    setIsPlaying(false);
    setResult(null);
    setName('');
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Rola a página suavemente para o topo
  };

  // Função para rastrear o movimento do mouse para o efeito holográfico
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  // Função para carregar o anúncio ao clicar em "Saber Mais"
  const handleSaberMaisClick = () => {
    const scriptUrl = 'https://pl26659786.effectivegatecpm.com/f7/97/7b/f7977b1a17944a703b488aa815be0924.js';
    const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
    
    // Remove o script anterior se existir, forçando a re-execução sempre que clicar
    if (existingScript) {
      existingScript.remove();
    }
    
    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    document.body.appendChild(script);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-purple-500/30">
      {/* Botão de Menu Flutuante */}
      <button
        onClick={() => setIsMenuOpen(true)}
        className="fixed top-6 right-6 z-40 p-3 bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-full text-white hover:bg-slate-800 transition-all shadow-lg hover:shadow-purple-500/20"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Modal do Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-slate-900 border border-white/10 p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsMenuOpen(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Menu className="w-6 h-6 text-purple-400" />
                Menu
              </h3>
              
              <div className="space-y-4 mb-8">
                <button 
                  onClick={() => { setIsMenuOpen(false); resetSearch(); }} 
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 text-slate-300 transition-colors flex items-center gap-3"
                >
                  <Search className="w-5 h-5 text-slate-400" />
                  Nova Pesquisa
                </button>
                <button 
                  onClick={() => { setIsMenuOpen(false); handleSharePage(); }} 
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 text-slate-300 transition-colors flex items-center gap-3"
                >
                  <Share2 className="w-5 h-5 text-slate-400" />
                  Partilhar Aplicação
                </button>
              </div>

              {/* Anúncio do Menu */}
              <div className="mt-auto pt-6 border-t border-white/10">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-4 text-center">Patrocinado</p>
                <MenuAd />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Efeitos visuais de fundo (Glows em roxo e índigo) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
      </div>

      <main className="relative max-w-4xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center">
        
        {/* Seção de Cabeçalho com animação de entrada */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-12"
        >
          {/* Gatilho Mental: Exclusividade / Curiosidade */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium tracking-wide text-amber-100 uppercase">Descubra algo único sobre você</span>
          </div>
          
          {/* Ad Banner Topo */}
          <AdBanner />

          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight bg-gradient-to-br from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
            Nome Revelado <span className="text-sm align-top text-purple-400">v2</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Sua identidade carrega séculos de história, poder e propósito. 
            Revele agora o significado profundo e os segredos ocultos do seu nome.
          </p>
        </motion.div>

        {/* Seção de Pesquisa (Desaparece suavemente quando há um resultado) */}
        <AnimatePresence mode="wait">
          {!result && (
            <motion.form 
              key="search-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              onSubmit={handleDiscover}
              className="w-full max-w-xl relative z-10"
            >
              <div className="relative group">
                {/* Efeito de brilho animado atrás do input */}
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
                <div className="relative flex flex-col sm:flex-row gap-4 bg-slate-900/80 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Digite seu nome aqui..."
                      className="w-full bg-transparent text-white placeholder:text-slate-500 px-12 py-4 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-lg"
                      disabled={isLoading}
                    />
                  </div>
                  {/* Botão Principal */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isLoading}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-semibold px-8 py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Revelando...
                      </>
                    ) : (
                      <>
                        Descobrir Agora
                        <Sparkles className="w-5 h-5" />
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
              
              {/* Barra de Progresso e Gamificação */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 overflow-hidden"
                  >
                    <div className="flex justify-between text-sm text-slate-400 mb-2 px-2">
                      <motion.span
                        key={loadingPhraseIndex}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.3 }}
                      >
                        {loadingPhrases[loadingPhraseIndex]}
                      </motion.span>
                      <span className="font-mono text-amber-400">{Math.round(loadingProgress)}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-purple-500 via-amber-500 to-amber-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${loadingProgress}%` }}
                        transition={{ ease: "linear", duration: 0.5 }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Exibição de Erros */}
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 text-center text-red-400 bg-red-400/10 py-3 px-4 rounded-xl border border-red-400/20"
                >
                  {error}
                </motion.div>
              )}
            </motion.form>
          )}
        </AnimatePresence>

        {/* Seção de Resultados (Aparece suavemente após a resposta da IA) */}
        <AnimatePresence>
          {result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full mt-8 flex flex-col gap-6"
            >
              {/* Imagem Ilustrativa */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="w-full h-64 md:h-80 rounded-3xl overflow-hidden relative border border-white/10 shadow-2xl group"
              >
                <img 
                  src={`https://image.pollinations.ai/prompt/${encodeURIComponent(result.imagemPrompt + ' abstract aesthetic beautiful wallpaper')}?width=1200&height=600&nologo=true`}
                  alt="Energia do Nome"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">A Energia de {name}</h3>
                  <p className="text-slate-300 text-sm md:text-base">Representação visual baseada na personalidade do seu nome.</p>
                </div>
              </motion.div>

              {/* Estatísticas do Nome */}
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 bg-slate-900/50 border border-white/5 rounded-3xl p-4 text-center hover:bg-slate-900/80 transition-colors">
                  <span className="block text-3xl font-bold text-purple-400 mb-1">{countLetters(name)}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">Letras</span>
                </div>
                <div className="flex-1 bg-slate-900/50 border border-white/5 rounded-3xl p-4 text-center hover:bg-slate-900/80 transition-colors">
                  <span className="block text-3xl font-bold text-blue-400 mb-1">{countVowels(name)}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">Vogais</span>
                </div>
                <div className="flex-1 bg-slate-900/50 border border-white/5 rounded-3xl p-4 text-center hover:bg-slate-900/80 transition-colors">
                  <span className="block text-3xl font-bold text-emerald-400 mb-1">{countConsonants(name)}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">Consoantes</span>
                </div>
              </div>

              {/* Card Principal: Significado do Nome */}
              <div 
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 border border-white/10 p-8 md:p-12 shadow-2xl"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setMousePos({ x: 50, y: 50 })}
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Sparkles className="w-64 h-64 text-amber-400" />
                </div>
                
                {/* Botão Ouvir Significado */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleSpeech}
                  className="absolute top-6 right-6 p-3 bg-white/5 hover:bg-white/10 rounded-full backdrop-blur-md transition-all border border-white/10 shadow-lg group z-20"
                  title={isPlaying ? "Parar Áudio" : "Ouvir Significado"}
                >
                  {isPlaying ? (
                    <Square className="w-5 h-5 text-amber-400 fill-amber-400" />
                  ) : (
                    <Play className="w-5 h-5 text-amber-400 fill-amber-400 ml-0.5" />
                  )}
                </motion.button>
                
                <div className="relative z-10 pr-12">
                  <h2 className="text-sm font-bold tracking-widest text-amber-400 uppercase mb-2">A Essência de</h2>
                  <h3 
                    className="text-5xl md:text-6xl font-bold mb-6 capitalize holographic-text"
                    style={{
                      '--mouse-x': mousePos.x,
                      '--mouse-y': mousePos.y,
                    } as React.CSSProperties}
                  >
                    {name}
                  </h3>
                  <p className="text-xl md:text-2xl text-slate-300 leading-relaxed font-light mb-8">
                    "{result.significado}"
                  </p>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSaberMaisClick}
                    className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full font-semibold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] transition-all flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Saber Mais
                  </motion.button>
                </div>
              </div>

              {/* Grid de Informações Detalhadas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Card: Origem */}
                <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-purple-500/20 text-purple-400 rounded-2xl">
                      <History className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-semibold">Origem</h4>
                  </div>
                  <p className="text-slate-400 leading-relaxed">{result.origem}</p>
                </div>

                {/* Card: Personalidade */}
                <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-blue-500/20 text-blue-400 rounded-2xl">
                      <User className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-semibold">Personalidade</h4>
                  </div>
                  <p className="text-slate-400 leading-relaxed">{result.personalidade}</p>
                </div>

                {/* Card: Cores Relacionadas */}
                <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors md:col-span-2">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl">
                      <Palette className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-semibold">Cores da Sua Energia</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {result.cores.map((cor, idx) => (
                      <div key={idx} className="flex flex-col items-center p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                        <div 
                          className="w-16 h-16 rounded-full mb-3 shadow-lg border-2 border-white/10 group-hover:scale-110 transition-transform duration-300"
                          style={{ backgroundColor: cor.hex }}
                        />
                        <span className="font-medium text-slate-200 mb-1 text-center">{cor.nome}</span>
                        <span className="text-xs text-slate-400 text-center leading-relaxed">{cor.significado}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card: Presença Global */}
                <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors md:col-span-2">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-2xl">
                      <Globe className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-semibold">Presença Global</h4>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-center">
                      <span className="block text-4xl font-bold text-cyan-400 mb-2">+{result.paisesUso}</span>
                      <span className="text-sm text-slate-400">Países utilizam este nome</span>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                      <span className="block text-xs font-bold text-emerald-400 mb-3 uppercase tracking-wider">Mais Comum Em</span>
                      <ul className="space-y-3">
                        {result.paisesComuns.map((pais, i) => (
                          <li key={i} className="text-slate-300 text-sm flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" /> {pais}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                      <span className="block text-xs font-bold text-rose-400 mb-3 uppercase tracking-wider">Raro ou Inexistente</span>
                      <ul className="space-y-3">
                        {result.paisesRaros.map((pais, i) => (
                          <li key={i} className="text-slate-300 text-sm flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" /> {pais}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Card: Curiosidades Históricas (Ocupa 2 colunas no desktop) */}
                <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors md:col-span-2">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl">
                      <Star className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-semibold">Curiosidades Históricas</h4>
                  </div>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.curiosidades.map((curiosidade, idx) => (
                      <li key={idx} className="flex gap-3 text-slate-400">
                        <span className="text-amber-500 mt-1">•</span>
                        <span className="leading-relaxed">{curiosidade}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Container para Versículo e Número da Sorte */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:col-span-2">
                  {/* Card: Versículo Bíblico (Opcional, só renderiza se existir) */}
                  {result.versiculoBiblico && (
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <h4 className="text-xl font-semibold">Conexão Bíblica</h4>
                      </div>
                      <p className="text-slate-400 italic leading-relaxed">"{result.versiculoBiblico}"</p>
                    </div>
                  )}
                  
                  {/* Card: Número da Sorte */}
                  <div className="bg-slate-900/50 backdrop-blur-sm border border-white/5 rounded-3xl p-8 hover:bg-slate-900/80 transition-colors flex flex-col items-center justify-center text-center">
                    <div className="p-3 bg-pink-500/20 text-pink-400 rounded-2xl mb-4">
                      <Hash className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-medium text-slate-300 mb-2">Número da Sorte</h4>
                    <span className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-pink-400 to-purple-600">
                      {result.numeroSorte}
                    </span>
                  </div>
                </div>

                {/* Card: Mensagem Motivacional Personalizada */}
                <div className="bg-gradient-to-br from-amber-500/10 to-purple-600/10 border border-amber-500/20 rounded-3xl p-8 md:p-12 md:col-span-2 text-center relative overflow-hidden">
                  <Quote className="absolute top-6 left-6 w-12 h-12 text-amber-500/20" />
                  <h4 className="text-xl font-semibold text-amber-400 mb-6 flex items-center justify-center gap-2">
                    <Heart className="w-5 h-5" />
                    Uma Mensagem Para Você
                  </h4>
                  <p className="text-xl md:text-2xl text-slate-200 leading-relaxed font-medium max-w-3xl mx-auto">
                    "{result.mensagemMotivacional}"
                  </p>
                </div>
              </div>

              {/* Botões de Ação Extras */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleShareResult}
                  className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-8 py-4 rounded-xl font-semibold transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)]"
                >
                  <Share2 className="w-5 h-5" />
                  Partilhar Meu Resultado
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetSearch}
                  className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-semibold transition-all border border-white/10 hover:border-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                >
                  <RefreshCw className="w-5 h-5" />
                  Testar Outro Nome
                </motion.button>
              </div>

              {/* Espaço reservado para monetização futura (Ads) */}
              <div className="w-full mt-12 flex items-center justify-center">
                <AdBanner />
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Rodapé da Página */}
      <footer className="border-t border-white/5 mt-20 py-8 text-center text-slate-500 text-sm">
        <div className="max-w-4xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Nome Revelado. Todos os direitos reservados.</p>
          <button onClick={handleSharePage} className="flex items-center gap-2 hover:text-slate-300 transition-colors">
            <Share2 className="w-4 h-4" />
            Partilhar Página
          </button>
        </div>
      </footer>
    </div>
  );
}
