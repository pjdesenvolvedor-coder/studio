
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Save, Trash2, Loader2, AlertTriangle, ShieldAlert, KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useCollection, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking, deleteCollectionByQueryNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc, query, where, getDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


type Service = {
  id: string;
  name: string;
  profit?: number;
};

type AppSettings = {
  withdrawMessageTemplate?: string;
  password?: string;
};

export default function Configuracoes() {
  const [newServiceName, setNewServiceName] = useState("");
  const [withdrawTemplate, setWithdrawTemplate] = useState("");
  const [serviceProfits, setServiceProfits] = useState<Record<string, string>>({});
  const [savingStates, setSavingStates] = useState<Record<string, boolean>>({});
  const [serviceToClear, setServiceToClear] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');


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
  
  const handleChangePassword = async () => {
     if (!settingsRef) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Erro de conexão com o banco de dados.' });
      return;
    }

    try {
        const docSnap = await getDoc(settingsRef);
        const storedSettings = docSnap.data() as AppSettings;
        const storedPassword = storedSettings?.password || 'sabioselvagem';

        if (currentPassword !== storedPassword) {
            toast({ variant: 'destructive', title: 'Erro', description: 'A senha atual está incorreta.' });
            return;
        }
        if (!newPassword || newPassword.length < 6) {
            toast({ variant: 'destructive', title: 'Erro', description: 'A nova senha precisa ter pelo menos 6 caracteres.' });
            return;
        }
        if (newPassword !== confirmNewPassword) {
            toast({ variant: 'destructive', title: 'Erro', description: 'As novas senhas não coincidem.' });
            return;
        }
        
        await updateDocumentNonBlocking(settingsRef, { password: newPassword });

        toast({
            title: 'Sucesso!',
            description: 'Sua senha foi alterada com sucesso.',
        });

        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');

    } catch (error) {
        toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível alterar a senha. Tente novamente.' });
    }
  };

  const handleClearStock = async (serviceId?: string) => {
    if (!firestore) return;

    const accountsRef = collection(firestore, 'accounts');
    let queryToDelete;
    let toastMessage;

    if (serviceId) {
        const serviceName = services?.find(s => s.id === serviceId)?.name || "selecionado";
        queryToDelete = query(accountsRef, where('serviceId', '==', serviceId));
        toastMessage = `Estoque do serviço ${serviceName} foi limpo.`;
    } else {
        queryToDelete = query(accountsRef);
        toastMessage = 'O estoque completo foi limpo com sucesso.';
    }

    try {
        await deleteCollectionByQueryNonBlocking(queryToDelete);
        toast({
            title: "Operação Concluída",
            description: toastMessage,
        });
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Erro ao Limpar Estoque",
            description: "Não foi possível remover as contas. Tente novamente.",
        });
    }
     setServiceToClear(null);
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>Configurações Gerais</CardTitle>
        <CardDescription>
          Gerencie os serviços, lucros e templates do seu aplicativo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="services" className="w-full">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="services">Serviços e Lucros</TabsTrigger>
            <TabsTrigger value="template">Template de Mensagem</TabsTrigger>
            <TabsTrigger value="security">Segurança</TabsTrigger>
            <TabsTrigger value="danger" className="data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive">Ações de Risco</TabsTrigger>
          </TabsList>
          <TabsContent value="services" className="mt-6">
            <Card className="min-h-[480px]">
                <CardHeader>
                    <CardTitle>Gerenciar Serviços</CardTitle>
                    <CardDescription>Adicione ou remova serviços e defina o lucro líquido para cada um.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="new-service-name">Adicionar Novo Serviço</Label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Input 
                          id="new-service-name" 
                          placeholder="Ex: Netflix" 
                          value={newServiceName}
                          onChange={(e) => setNewServiceName(e.target.value)}
                        />
                        <Button className="w-full sm:w-auto flex-shrink-0" onClick={handleAddService}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Adicionar
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <Label>Serviços Existentes</Label>
                      {isLoading && <p>Carregando serviços...</p>}
                      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                          {services?.map(service => (
                              <div key={service.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 border rounded-md">
                                  <span className="font-medium flex-1 mb-2 sm:mb-0">{service.name}</span>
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
                              </div>
                          ))}
                          {!isLoading && services?.length === 0 && (
                              <p className="text-sm text-muted-foreground text-center py-4">Nenhum serviço cadastrado.</p>
                          )}
                      </div>
                    </div>
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="template" className="mt-6">
             <Card className="min-h-[480px]">
                <CardHeader>
                    <CardTitle>Template da Mensagem de Retirada</CardTitle>
                    <CardDescription>
                      Personalize a mensagem que será copiada ao retirar uma conta. Use as tags{' '}
                      <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">&lt;PRODUTO&gt;</code>,{' '}
                      <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">&lt;EMAIL&gt;</code>, e{' '}
                      <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">&lt;SENHA&gt;</code>.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea 
                      placeholder="Digite seu template aqui..."
                      className="min-h-[200px] font-mono text-xs"
                      value={withdrawTemplate}
                      onChange={(e) => setWithdrawTemplate(e.target.value)}
                      disabled={isLoadingSettings}
                  />
                  <Button onClick={handleSaveSettings}>
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Template
                  </Button>
                </CardContent>
             </Card>
          </TabsContent>
           <TabsContent value="security" className="mt-6">
            <Card className="min-h-[480px]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <KeyRound />
                  Alterar Senha de Acesso
                </CardTitle>
                <CardDescription>
                  Altere a senha única usada para acessar este painel.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Senha Atual</Label>
                  <Input 
                    id="current-password" 
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">Nova Senha</Label>
                  <Input 
                    id="new-password" 
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-new-password">Confirme a Nova Senha</Label>
                  <Input 
                    id="confirm-new-password" 
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                  />
                </div>
                <Button onClick={handleChangePassword}>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Nova Senha
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="danger" className="mt-6">
             <Card className="min-h-[480px] border-destructive/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                      <ShieldAlert />
                      Ações de Risco
                    </CardTitle>
                    <CardDescription>
                      Use estas ações com extrema cautela. Elas não podem ser desfeitas.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  
                  {/* Clear stock by service */}
                  <div className="p-4 border border-dashed rounded-lg space-y-3">
                    <h3 className="font-medium">Limpar Estoque por Serviço</h3>
                    <p className="text-sm text-muted-foreground">Remove todas as contas de um serviço específico.</p>
                     <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <Select onValueChange={setServiceToClear} value={serviceToClear ?? undefined}>
                          <SelectTrigger className="w-full sm:w-[250px] flex-shrink-0">
                            <SelectValue placeholder="Selecione um serviço..." />
                          </SelectTrigger>
                          <SelectContent>
                            {services?.map(service => (
                              <SelectItem key={service.id} value={service.id}>
                                {service.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" className="w-full sm:w-auto flex-grow" disabled={!serviceToClear}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Limpar Estoque do Serviço
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="flex items-center gap-2">
                                <AlertTriangle />
                                Você tem certeza?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação irá remover permanentemente <strong>TODAS</strong> as contas do serviço selecionado. Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction 
                                className="bg-destructive hover:bg-destructive/90"
                                onClick={() => handleClearStock(serviceToClear!)}
                              >
                                Sim, apagar contas
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                     </div>
                  </div>

                  {/* Clear all stock */}
                  <div className="p-4 border border-destructive/80 bg-destructive/5 rounded-lg space-y-3">
                    <h3 className="font-medium text-destructive">Limpar Estoque Total</h3>
                    <p className="text-sm text-muted-foreground">Remove permanentemente <strong>TODAS</strong> as contas de <strong>TODOS</strong> os serviços do estoque.</p>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" className="w-full sm:w-auto">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Apagar Todo o Estoque
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2">
                              <AlertTriangle className="text-destructive h-6 w-6"/>
                              Você tem certeza absoluta?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta é a ação mais perigosa. Ela irá remover permanentemente <strong>ABSOLUTAMENTE TODO</strong> o seu estoque. Isso não poderá ser desfeito sob nenhuma circunstância.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive hover:bg-destructive/90"
                              onClick={() => handleClearStock()}
                            >
                              Sim, entendo os riscos, apagar tudo
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                  </div>
                </CardContent>
             </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
