
"use client";

import { AuthForm } from "@/components/auth/auth-form";
import { useAuth, useUser } from "@/firebase";
import { Loader2, LogOut, Mail, RefreshCw } from "lucide-react";
import { signOut, sendEmailVerification } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const auth = useAuth();
  const { user, loading } = useUser();
  const { toast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      await user.reload();
      // O hook useUser deve reagir à mudança, mas forçamos uma pequena espera para a UI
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Se o usuário estiver logado
  if (user) {
    // Verificação de duas etapas: Checa se o e-mail foi verificado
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

    // Se estiver verificado, mostra a página inicial
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <h1 className="text-3xl font-bold text-black mb-4">Página Inicial</h1>
        <p className="text-muted-foreground mb-6">Acesso autorizado e verificado.</p>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => signOut(auth)}
          className="text-xs text-muted-foreground border-none hover:bg-neutral-100"
        >
          <LogOut className="w-3 h-3 mr-1" />
          Sair
        </Button>
      </div>
    );
  }

  // Tela de login se não estiver autenticado
  return (
    <main className="min-h-screen flex flex-col items-center justify-start bg-background p-4 sm:p-8">
      {/* Header */}
      <header className="w-full max-w-4xl py-12 text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-headline font-black tracking-tighter text-primary uppercase">
          Autenticação Simulator
        </h1>
        <div className="mt-4 h-1 w-24 bg-accent mx-auto rounded-full" />
      </header>

      {/* Content */}
      <section className="w-full flex-grow flex items-center justify-center -mt-12 md:-mt-24">
        <AuthForm />
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} AuthFlow. Segurança e Simplicidade.</p>
      </footer>
    </main>
  );
}
