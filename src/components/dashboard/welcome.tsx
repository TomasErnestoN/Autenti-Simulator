
"use client";

import { useAuth } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, User } from "lucide-react";
import { signOut } from "firebase/auth";

export function DashboardWelcome({ userEmail }: { userEmail: string | null }) {
  const auth = useAuth();

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-500">
      <Card className="border-none shadow-2xl bg-white/90 backdrop-blur-md">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <User className="text-primary w-8 h-8" />
          </div>
          <CardTitle className="text-3xl font-black text-primary uppercase tracking-tight">
            Acesso Confirmado
          </CardTitle>
          <CardDescription className="text-lg">
            Bem-vindo ao simulador, <strong>{userEmail}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="bg-accent/5 border border-accent/20 rounded-xl p-6 text-center">
            <p className="text-muted-foreground mb-4">
              Você está agora em uma área protegida. O login com admin foi simulado com sucesso.
            </p>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="gap-2 border-primary text-primary hover:bg-primary hover:text-white transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sair da Conta
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
