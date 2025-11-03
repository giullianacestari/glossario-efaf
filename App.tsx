
import React, { useState, useCallback } from 'react';
import { generateGlossaryFromTranscript } from './services/geminiService';
import type { GlossaryEntry } from './types';
import { SparklesIcon, ClipboardIcon, CheckIcon, WarningIcon } from './components/Icons';

const GLOSSARY_TEMPLATE_HEADER = "Durante a aula, fomos apresentados a alguns conceitos novos e importantes. Para facilitar o entendimento, vamos relembrar os principais termos aprendidos?";
const GLOSSARY_TEMPLATE_FOOTER = "Se ainda ficar alguma dúvida, lembre-se de que estamos à disposição para te ajudar no fórum!";

const App: React.FC = () => {
  const [transcript, setTranscript] = useState<string>('');
  const [glossary, setGlossary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const formatGlossary = (entries: GlossaryEntry[]): string => {
    if (!entries || entries.length === 0) {
      return "Nenhum termo técnico foi encontrado na transcrição fornecida.";
    }
    const termsBody = entries.map(entry => `**${entry.term}**\n${entry.explanation}`).join('\n\n');
    return `${GLOSSARY_TEMPLATE_HEADER}\n\n${termsBody}\n\n${GLOSSARY_TEMPLATE_FOOTER}`;
  };
  
  const handleGenerateGlossary = useCallback(async () => {
    if (!transcript.trim()) {
      setError("Por favor, insira uma transcrição.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGlossary('');
    setIsCopied(false);

    try {
      const entries = await generateGlossaryFromTranscript(transcript);
      const formatted = formatGlossary(entries);
      setGlossary(formatted);
    } catch (err) {
      console.error(err);
      setError("Ocorreu um erro ao gerar o glossário. Verifique sua chave de API e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }, [transcript]);

  const handleCopyToClipboard = () => {
    if (glossary) {
      navigator.clipboard.writeText(glossary);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
            Gerador de Glossário
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Cole a transcrição de um vídeo e gere um glossário de termos técnicos instantaneamente.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold text-gray-100">Transcrição do Vídeo</h2>
            <div className="bg-gray-800 rounded-lg p-1 shadow-lg h-full flex flex-col">
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Cole a transcrição aqui..."
                className="w-full h-full flex-grow bg-gray-800 text-gray-300 p-4 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary placeholder-gray-500"
                rows={15}
              />
            </div>
            <button
              onClick={handleGenerateGlossary}
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Gerando...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  Gerar Glossário
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold text-gray-100">Glossário Gerado</h2>
            <div className="bg-gray-800 rounded-lg shadow-lg h-full relative p-1">
              {error && (
                <div className="absolute inset-0 bg-gray-800 bg-opacity-90 flex flex-col justify-center items-center rounded-lg animate-fade-in p-4">
                   <WarningIcon />
                  <p className="mt-4 text-lg font-semibold text-red-400 text-center">{error}</p>
                </div>
              )}
               {isLoading && (
                 <div className="absolute inset-0 bg-gray-800 bg-opacity-90 flex flex-col justify-center items-center rounded-lg animate-fade-in">
                    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand-primary"></div>
                    <p className="mt-4 text-lg font-semibold text-brand-light">Analisando a transcrição...</p>
                 </div>
               )}
              <div className="relative w-full h-full">
                <textarea
                  value={glossary}
                  readOnly
                  placeholder="Seu glossário aparecerá aqui..."
                  className="w-full h-full bg-gray-800 text-gray-300 p-4 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary placeholder-gray-500"
                  rows={15}
                />
                {glossary && !isLoading && (
                   <button
                   onClick={handleCopyToClipboard}
                   className="absolute top-3 right-3 p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                   aria-label="Copiar para área de transferência"
                 >
                   {isCopied ? <CheckIcon /> : <ClipboardIcon />}
                 </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
