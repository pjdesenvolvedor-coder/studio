"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Save, Trash2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useCollection, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

type Service = {
  id: string;
  name: string;
  profit?: number;
};

type AppSettings = {
  withdrawMessageTemplate?: string;
};

export default function Configuracoes() {
  const [newServiceName, setNewServiceName] = useState("");
  const [withdrawTemplate, setWithdrawTemplate] = useState("");
  const [serviceProfits, setServiceProfits] = useState<Record<string, string>>({});
  const [savingStates, setSavingStates] = useState<Record<string, boolean>>({});

  const firestore = useFirestore();
  const { toast } = useToast();

  const servicesRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "services");
  }, [firestore]);

  const { data: services, isLoading } = useCollection<Service>(servicesRef);

  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, "settings", "app-config");
  }, [firestore]);
  const { data: appSettings, isLoading: isLoadingSettings } = useDoc<AppSettings>(settingsRef);

  useEffect(() => {
    if (appSettings?.withdrawMessageTemplate) {
      setWithdrawTemplate(appSettings.withdrawMessageTemplate);
    } else if (!isLoadingSettings) {
      setWithdrawTemplate(`🔴 <PRODUTO> Acesso🔴\n\n> ✉️ Email: <EMAIL>\n> 🔑 Senha: <SENHA>\n\n🚨 *Proibido altera senha da conta ou dos perfis* 🚨`);
    }
  }, [appSettings, isLoadingSettings]);

  useEffect(() => {
    if (services) {
      const initialProfits = services.reduce((acc, service) => {
        acc[service.id] = service.profit?.toString() || "";
        return acc;
      }, {} as Record<string, string>);
      setServiceProfits(initialProfits);
    }
  }, [services]);

  const handleAddService = () => {
    if (!newServiceName.trim()) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "O nome do serviço não pode estar vazio.",
      });
      return;
    }
    if (servicesRef) {
      addDocumentNonBlocking(servicesRef, { name: newServiceName, profit: 0 });
      setNewServiceName("");
      toast({
        title: "Sucesso!",
        description: "Serviço adicionado.",
      });
    }
  };

  const handleDeleteService = (serviceId: string) => {
    if (firestore) {
      const serviceDocRef = doc(firestore, "services", serviceId);
      deleteDocumentNonBlocking(serviceDocRef);
      toast({
        title: "Sucesso!",
        description: "Serviço removido.",
      });
    }
  };

  const handleProfitChange = (serviceId: string, value: string) => {
    setServiceProfits(prev => ({ ...prev, [serviceId]: value }));
  };

  const handleSaveProfit = (serviceId: string) => {
    if (!firestore) return;
    setSavingStates(prev => ({...prev, [serviceId]: true}));

    const profitValue = parseFloat(serviceProfits[serviceId] || "0");
    const serviceDocRef = doc(firestore, "services", serviceId);
    
    updateDocumentNonBlocking(serviceDocRef, { profit: profitValue })
      .then(() => {
        toast({
          title: "Sucesso!",
          description: "Lucro do serviço atualizado.",
        });
      })
      .catch(() => {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível salvar o lucro.",
        });
      })
      .finally(() => {
        setSavingStates(prev => ({...prev, [serviceId]: false}));
      });
  };
  
  const handleSaveSettings = () => {
    if (settingsRef) {
      setDocumentNonBlocking(settingsRef, { withdrawMessageTemplate: withdrawTemplate }, { merge: true });
      toast({
        title: "Sucesso!",
        description: "Configurações salvas.",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configurações Gerais</CardTitle>
        <CardDescription>
          Gerencie os serviços, lucros e templates do seu aplicativo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">

        {/* Gerenciar Serviços */}
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Gerenciar Serviços e Lucros</h3>
            <CardDescription>
              Adicione novos serviços e defina o lucro líquido para cada um.
            </CardDescription>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end pt-2">
              <div className="space-y-2">
                <Label htmlFor="new-service-name">Nome do Novo Serviço</Label>
                <Input 
                  id="new-service-name" 
                  placeholder="Ex: Netflix" 
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                />
              </div>
              <Button className="md:w-fit" onClick={handleAddService}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar Serviço
              </Button>
            </div>
       
            <h3 className="text-md font-medium pt-4">Serviços Existentes</h3>
            {isLoading && <p>Carregando serviços...</p>}
            <ul className="space-y-3">
                {services?.map(service => (
                    <li key={service.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 border rounded-md">
                        <span className="font-semibold flex-1">{service.name}</span>
                        <div className="flex w-full sm:w-auto items-center gap-2">
                            <div className="relative flex-grow">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">R$</span>
                               <Input
                                  type="number"
                                  placeholder="0.00"
                                  className="pl-8 w-full"
                                  value={serviceProfits[service.id] || ""}
                                  onChange={(e) => handleProfitChange(service.id, e.target.value)}
                                />
                            </div>
                           
                            <Button size="icon" onClick={() => handleSaveProfit(service.id)} disabled={savingStates[service.id]}>
                              {savingStates[service.id] ? <Loader2 className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>}
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteService(service.id)}>
                                <Trash2 className="h-4 w-4 text-destructive"/>
                            </Button>
                        </div>
                    </li>
                ))}
                 {!isLoading && services?.length === 0 && (
                    <p className="text-sm text-muted-foreground">Nenhum serviço cadastrado.</p>
                 )}
            </ul>
        </div>

        <Separator />

        {/* Template da Mensagem */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Template da Mensagem de Retirada</h3>
           <CardDescription>
              Personalize a mensagem que será copiada ao retirar uma conta. Use as tags{' '}
              <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">&lt;PRODUTO&gt;</code>,{' '}
              <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">&lt;EMAIL&gt;</code>, e{' '}
              <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">&lt;SENHA&gt;</code>{' '}
              para inserir os dados da conta automaticamente.
            </CardDescription>
          <div className="space-y-2 pt-2">
             <Textarea 
                placeholder="Digite seu template aqui..."
                className="min-h-[150px] font-mono text-xs"
                value={withdrawTemplate}
                onChange={(e) => setWithdrawTemplate(e.target.value)}
                disabled={isLoadingSettings}
             />
          </div>
          <Button onClick={handleSaveSettings}>
            <Save className="mr-2 h-4 w-4" />
            Salvar Template
          </Button>
        </div>

      </CardContent>
    </Card>
  );
}
