"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Wrench, 
  FileText, 
  Calculator, 
  Download, 
  Trash2, 
  X,
  Minus
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Toolbox() {
  const [showNotepad, setShowNotepad] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  
  const [notes, setNotes] = useState("");
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [calcFormula, setCalcFormula] = useState("");

  const handleExportNotes = () => {
    const blob = new Blob([notes], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.body.appendChild(document.createElement("a"));
    link.href = url;
    link.download = "notas.txt";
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
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2 shadow-sm border-slate-200">
            <Wrench className="w-4 h-4 text-primary" />
            Ferramentas
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => setShowNotepad(true)} className="gap-2 cursor-pointer">
            <FileText className="w-4 h-4" />
            Bloco de Notas
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowCalculator(true)} className="gap-2 cursor-pointer">
            <Calculator className="w-4 h-4" />
            Calculadora
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Floating Notepad */}
      {showNotepad && (
        <Card className="fixed bottom-6 right-6 w-80 md:w-96 shadow-2xl z-50 animate-in slide-in-from-bottom-4 border-slate-200">
          <CardHeader className="p-3 border-b bg-slate-50 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Bloco de Notas
            </CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowNotepad(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-3">
            <Textarea
              placeholder="Digite suas notas aqui..."
              className="min-h-[200px] resize-none focus:ring-primary border-slate-200"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleExportNotes} className="flex-1 gap-2 text-xs">
                <Download className="w-3 h-3" />
                Exportar
              </Button>
              <Button size="sm" variant="outline" onClick={() => setNotes("")} className="text-red-500 hover:text-red-600 border-slate-200">
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Floating Calculator */}
      {showCalculator && (
        <Card className="fixed bottom-6 right-6 md:right-[410px] w-64 shadow-2xl z-50 animate-in slide-in-from-bottom-4 border-slate-200">
          <CardHeader className="p-3 border-b bg-slate-50 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Calculator className="w-4 h-4 text-primary" />
              Calculadora
            </CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowCalculator(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3">
            <div className="bg-slate-900 p-3 rounded-lg text-right mb-3">
              <div className="text-slate-500 text-[10px] h-4 overflow-hidden truncate">{calcFormula || " "}</div>
              <div className="text-white text-xl font-mono truncate">{calcDisplay}</div>
            </div>
            
            <div className="grid grid-cols-4 gap-1.5">
              {["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", "=", "+"].map((btn) => (
                <Button
                  key={btn}
                  variant={isNaN(Number(btn)) && btn !== "0" ? (btn === "C" ? "destructive" : "secondary") : "outline"}
                  className={cn(
                    "h-10 text-sm font-bold border-slate-200",
                    btn === "=" && "bg-primary text-white hover:bg-primary/90"
                  )}
                  onClick={() => handleCalcClick(btn)}
                >
                  {btn}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
