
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
  Redo2 
} from "lucide-react";
import { signOut, sendEmailVerification } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Home() {
  const auth = useAuth();
  const { user, loading } = useUser();
  const { toast } = useToast();
  
  const [refreshing, setRefreshing] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoFilter, setVideoFilter] = useState("none");
  
  // Estado para o sistema de corte (Crop) e histórico
  const [cropHistory, setCropHistory] = useState<number[]>([0]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentCrop = cropHistory[historyIndex];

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

  const handleApplyCrop = () => {
    if (currentCrop >= 40) {
      toast({
        title: "Limite atingido",
        description: "O vídeo já está no corte máximo permitido.",
      });
      return;
    }
    const newCrop = currentCrop + 10;
    const newHistory = [...cropHistory.slice(0, historyIndex + 1), newCrop];
    setCropHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < cropHistory.length - 1) {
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
              <h1 className="text-2xl font-bold text-slate-900">Página Inicial</h1>
              <p className="text-sm text-slate-500">Bem-vindo, {user.email}</p>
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
                Editor de Vídeo Profissional
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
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
                  <Label htmlFor="video-filter">Efeito Visual</Label>
                  <Select value={videoFilter} onValueChange={setVideoFilter}>
                    <SelectTrigger id="video-filter" className="h-10">
                      <Settings2 className="w-4 h-4 mr-2 opacity-50" />
                      <SelectValue placeholder="Escolha um efeito" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Normal (Sem efeito)</SelectItem>
                      <SelectItem value="invert">Inverter Cores</SelectItem>
                      <SelectItem value="grayscale">Monocromático (P&B)</SelectItem>
                      <SelectItem value="sepia">Sépia (Retrô)</SelectItem>
                      <SelectItem value="blur">Desfoque Suave</SelectItem>
                      <SelectItem value="hue-rotate">Rotação de Matiz</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Controles de Corte */}
              <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={handleApplyCrop}
                  className="gap-2"
                >
                  <Scissors className="w-4 h-4" />
                  Cortar Vídeo (10%)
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
                  disabled={historyIndex >= cropHistory.length - 1}
                  title="Avançar"
                >
                  <Redo2 className="w-4 h-4" />
                </Button>
                <span className="ml-auto text-xs font-medium text-slate-500 px-2 py-1 bg-white rounded border">
                  Nível de Corte: {currentCrop}%
                </span>
              </div>

              {videoId ? (
                <div className="space-y-4">
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl bg-black transition-all duration-500 ease-in-out">
                    <div 
                      className={cn(
                        "absolute inset-0 w-full h-full transition-all duration-500 ease-in-out",
                        getFilterClass(videoFilter)
                      )}
                      style={{
                        clipPath: `inset(${currentCrop / 2}%)`,
                        transform: `scale(${1 - currentCrop / 100})`,
                      }}
                    >
                      <iframe
                        src={`https://www.youtube.com/embed/${videoId}`}
                        title="YouTube video player"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Scissors className="w-3 h-3" />
                      Visualização aplicada com <strong>{currentCrop}%</strong> de redução.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-slate-100 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-slate-200 text-slate-400">
                  <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                    <Play className="w-8 h-8 opacity-20" />
                  </div>
                  <p className="text-sm font-medium">Insira um link válido para editar</p>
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
