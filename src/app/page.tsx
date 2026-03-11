
"use client";

import { AuthForm } from "@/components/auth/auth-form";
import { useAuth, useUser } from "@/firebase";
import { 
  Loader2, 
  LogOut, 
  Mail, 
  RefreshCw, 
  Play, 
  Youtube, 
  Settings2, 
  Scissors, 
  Undo2, 
  Redo2,
  Clock,
  Timer
} from "lucide-react";
import { signOut, sendEmailVerification } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface VideoState {
  start: number;
  end: number;
}

export default function Home() {
  const auth = useAuth();
  const { user, loading } = useUser();
  const { toast } = useToast();
  
  const [refreshing, setRefreshing] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoFilter, setVideoFilter] = useState("none");
  const [videoDuration, setVideoDuration] = useState(300); // Padrão 5 min
  
  // Histórico de Cortes Temporais
  const [history, setHistory] = useState<VideoState[]>([{ start: 0, end: 300 }]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentState = history[historyIndex];

  const handleRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      await user.reload();
      setTimeout(() => setRefreshing(false), 500);
    } catch (error) {
      setRefreshing(false);
    }
  };

  const handleResendEmail = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      toast({
        title: "E-mail enviado",
        description: "Um novo link de verificação foi enviado para o seu e-mail.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao enviar",
        description: "Não foi possível enviar o e-mail no momento. Tente novamente mais tarde.",
      });
    }
  };

  const updateVideoState = (newStart: number, newEnd: number) => {
    if (newStart >= newEnd) {
      toast({
        variant: "destructive",
        title: "Corte inválido",
        description: "O início não pode ser maior ou igual ao fim.",
      });
      return;
    }
    const newState = { start: newStart, end: newEnd };
    const newHistory = [...history.slice(0, historyIndex + 1), newState];
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const trimEnd = () => {
    updateVideoState(currentState.start, Math.max(currentState.start + 1, currentState.end - 10));
  };

  const trimStart = () => {
    updateVideoState(Math.min(currentState.end - 1, currentState.start + 10), currentState.end);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYoutubeId(youtubeUrl);

  const getFilterClass = (filter: string) => {
    switch (filter) {
      case "invert": return "invert";
      case "grayscale": return "grayscale";
      case "sepia": return "sepia";
      case "blur": return "blur-sm";
      case "hue-rotate": return "hue-rotate-90";
      default: return "";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    if (!user.emailVerified) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
          <div className="bg-primary/10 p-4 rounded-full mb-6">
            <Mail className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-black mb-2">Verifique seu e-mail</h1>
          <p className="text-muted-foreground max-w-sm mb-8">
            Enviamos um link de confirmação para <strong>{user.email}</strong>. 
            Você precisa verificar sua conta para acessar a página inicial.
          </p>
          
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <Button 
              onClick={handleRefresh} 
              disabled={refreshing}
              className="w-full gap-2"
            >
              {refreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Já verifiquei meu e-mail
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleResendEmail}
              className="w-full"
            >
              Reenviar link de confirmação
            </Button>

            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => signOut(auth)}
              className="text-xs text-muted-foreground mt-4"
            >
              <LogOut className="w-3 h-3 mr-1" />
              Voltar para o login
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-start bg-slate-50 p-4 md:p-8">
        <div className="w-full max-w-4xl space-y-8">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Editor de Vídeo</h1>
              <p className="text-sm text-slate-500">Logado como: {user.email}</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => signOut(auth)}
              className="text-slate-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>

          <Card className="border-none shadow-lg overflow-hidden bg-white">
            <CardHeader className="border-b bg-slate-50/50">
              <CardTitle className="flex items-center gap-2 text-slate-800 text-xl">
                <Youtube className="w-6 h-6 text-red-600" />
                Recorte Temporal do Vídeo
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="youtube-url">Link do YouTube</Label>
                  <Input 
                    id="youtube-url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="video-duration">Duração do Vídeo (segundos)</Label>
                  <Input 
                    id="video-duration"
                    type="number"
                    value={videoDuration}
                    onChange={(e) => {
                      const d = parseInt(e.target.value) || 0;
                      setVideoDuration(d);
                      setHistory([{ start: 0, end: d }]);
                      setHistoryIndex(0);
                    }}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="video-filter">Efeito Visual</Label>
                  <Select value={videoFilter} onValueChange={setVideoFilter}>
                    <SelectTrigger id="video-filter" className="h-10">
                      <Settings2 className="w-4 h-4 mr-2 opacity-50" />
                      <SelectValue placeholder="Escolha um efeito" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Normal</SelectItem>
                      <SelectItem value="invert">Inverter Cores</SelectItem>
                      <SelectItem value="grayscale">Monocromático</SelectItem>
                      <SelectItem value="sepia">Sépia</SelectItem>
                      <SelectItem value="blur">Desfoque</SelectItem>
                      <SelectItem value="hue-rotate">Matiz</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-end gap-2">
                   <div className="flex-1 p-2 bg-slate-100 rounded border text-center text-sm font-mono">
                      {currentState.start}s — {currentState.end}s
                   </div>
                </div>
              </div>

              {/* Controles de Corte Temporal */}
              <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={trimStart}
                  className="gap-2"
                >
                  <Scissors className="w-4 h-4" />
                  -10s Início
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={trimEnd}
                  className="gap-2"
                >
                  <Scissors className="w-4 h-4" />
                  -10s Final
                </Button>
                
                <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />
                
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  title="Desfazer"
                >
                  <Undo2 className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  title="Avançar"
                >
                  <Redo2 className="w-4 h-4" />
                </Button>
                
                <div className="ml-auto flex gap-4 text-xs font-medium text-slate-500">
                   <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> Início: {currentState.start}s</span>
                   <span className="flex items-center gap-1"><Timer className="w-3 h-3"/> Fim: {currentState.end}s</span>
                </div>
              </div>

              {videoId ? (
                <div className="space-y-4">
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl bg-black">
                    <div className={cn(
                      "absolute inset-0 w-full h-full transition-all duration-500",
                      getFilterClass(videoFilter)
                    )}>
                      <iframe
                        key={`${videoId}-${currentState.start}-${currentState.end}`}
                        src={`https://www.youtube.com/embed/${videoId}?start=${currentState.start}&end=${currentState.end}&autoplay=1`}
                        title="YouTube video player"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-none"
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">
                      O player iniciará em <strong>{currentState.start}s</strong> e terminará em <strong>{currentState.end}s</strong>.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-slate-100 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-slate-200 text-slate-400">
                  <Play className="w-12 h-12 opacity-20 mb-2" />
                  <p className="text-sm font-medium">Insira um link do YouTube para começar</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-start bg-background p-4 sm:p-8">
      <header className="w-full max-w-4xl py-12 text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-headline font-black tracking-tighter text-primary uppercase">
          Autenticação Simulator
        </h1>
        <div className="mt-4 h-1 w-24 bg-accent mx-auto rounded-full" />
      </header>

      <section className="w-full flex-grow flex items-center justify-center -mt-12 md:-mt-24">
        <AuthForm />
      </section>

      <footer className="mt-auto py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} AuthFlow. Segurança e Simplicidade.</p>
      </footer>
    </main>
  );
}
