
"use client";

import { AuthForm } from "@/components/auth/auth-form";
import { useAuth, useUser } from "@/firebase";
import { Loader2, LogOut, Mail, RefreshCw, Play, Youtube, Settings2, Download, CheckCircle2 } from "lucide-react";
import { signOut, sendEmailVerification } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Home() {
  const auth = useAuth();
  const { user, loading } = useUser();
  const { toast } = useToast();
  const [refreshing, setRefreshing] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoFilter, setVideoFilter] = useState("none");
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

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

  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYoutubeId(youtubeUrl);

  const handleDownload = () => {
    if (!videoId) return;
    
    setIsDownloading(true);
    setDownloadProgress(0);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsDownloading(false);
            toast({
              title: "Download Concluído",
              description: "O vídeo foi 'processado' e estaria pronto para baixar neste simulador.",
            });
          }, 500);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 400);
  };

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
                Player de Vídeo Profissional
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
                  <div className="flex gap-2">
                    <Select value={videoFilter} onValueChange={setVideoFilter}>
                      <SelectTrigger id="video-filter" className="h-10 flex-grow">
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
                    
                    <Button 
                      onClick={handleDownload} 
                      disabled={!videoId || isDownloading}
                      variant="secondary"
                      className="h-10 px-3"
                      title="Simular Download"
                    >
                      {isDownloading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {isDownloading && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>Processando vídeo...</span>
                    <span>{Math.round(downloadProgress)}%</span>
                  </div>
                  <Progress value={downloadProgress} className="h-2" />
                </div>
              )}

              {videoId ? (
                <div className="space-y-4">
                  <div className={cn(
                    "relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl bg-black transition-all duration-500 ease-in-out",
                    getFilterClass(videoFilter)
                  )}>
                    <iframe
                      src={`https://www.youtube.com/embed/${videoId}`}
                      title="YouTube video player"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full border-none"
                    />
                  </div>
                  <div className="flex justify-center">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Settings2 className="w-3 h-3" />
                      Efeito aplicado: <strong>{videoFilter === 'none' ? 'Nenhum' : videoFilter}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-slate-100 rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-slate-200 text-slate-400">
                  <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                    <Play className="w-8 h-8 opacity-20" />
                  </div>
                  <p className="text-sm font-medium">Insira um link válido para reproduzir</p>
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
