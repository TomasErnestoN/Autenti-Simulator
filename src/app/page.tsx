
"use client";

import { AuthForm } from "@/components/auth/auth-form";
import { useAuth, useUser } from "@/firebase";
import { Loader2, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";

export default function Home() {
  const auth = useAuth();
  const { user, loading } = useUser(auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Se o usuário estiver logado, mostra a tela branca com o texto centralizado
  if (user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <h1 className="text-3xl font-bold text-black mb-4">Página Inicial</h1>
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
