"use client";

import { useState } from "react";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Wrench, FileText, Calculator, Download, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toolbox() {
  const [notes, setNotes] = useState("");
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [calcFormula, setCalcFormula] = useState("");

  const handleExportNotes = () => {
    const blob = new Blob([notes], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "notas.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCalcClick = (val: string) => {
    if (val === "C") {
      setCalcDisplay("0");
      setCalcFormula("");
      return;
    }

    if (val === "=") {
      try {
        // Simple eval-like behavior for simulation
        const result = Function(`"use strict"; return (${calcFormula})`)();
        setCalcDisplay(String(result));
        setCalcFormula(String(result));
      } catch (e) {
        setCalcDisplay("Erro");
        setCalcFormula("");
      }
      return;
    }

    const lastChar = calcFormula.slice(-1);
    const isOperator = ["+", "-", "*", "/"].includes(val);
    const lastIsOperator = ["+", "-", "*", "/"].includes(lastChar);

    if (isOperator && lastIsOperator) {
      setCalcFormula(calcFormula.slice(0, -1) + val);
    } else {
      const newFormula = calcFormula === "0" && !isOperator ? val : calcFormula + val;
      setCalcFormula(newFormula);
      setCalcDisplay(newFormula);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Wrench className="w-4 h-4" />
          Ferramentas
        </Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-md w-full">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            Caixa de Ferramentas
          </SheetTitle>
          <SheetDescription>
            Acesse utilitários rápidos para o seu dia a dia.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="notepad" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="notepad" className="gap-2">
              <FileText className="w-4 h-4" />
              Bloco de Notas
            </TabsTrigger>
            <TabsTrigger value="calculator" className="gap-2">
              <Calculator className="w-4 h-4" />
              Calculadora
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notepad" className="space-y-4">
            <Textarea
              placeholder="Digite suas notas aqui..."
              className="min-h-[300px] resize-none focus:ring-primary"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleExportNotes} className="flex-1 gap-2">
                <Download className="w-4 h-4" />
                Exportar .txt
              </Button>
              <Button variant="outline" onClick={() => setNotes("")} className="text-red-500 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="calculator" className="space-y-4">
            <div className="bg-slate-900 p-6 rounded-xl text-right mb-4">
              <div className="text-slate-500 text-xs h-4 overflow-hidden">{calcFormula || " "}</div>
              <div className="text-white text-3xl font-mono truncate">{calcDisplay}</div>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", "=", "+"].map((btn) => (
                <Button
                  key={btn}
                  variant={isNaN(Number(btn)) && btn !== "0" ? (btn === "C" ? "destructive" : "secondary") : "outline"}
                  className={cn(
                    "h-12 text-lg font-bold",
                    btn === "=" && "bg-primary text-white hover:bg-primary/90"
                  )}
                  onClick={() => handleCalcClick(btn)}
                >
                  {btn}
                </Button>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}