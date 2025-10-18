"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2, ArrowDownCircle, ClipboardCopy, Layers, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, Timestamp, query, where, orderBy, limit, getDocs, doc, addDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Terminal } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';

type AccountEntry = {
  id: number;
  serviceId: string;
  email: string;
  password: string;
};

type Service = {
  id: string;
  name: string;
};

type StockAccount = {
  id: string;
  serviceId: string;
  serviceName: string;
  email: string;
  password: string;
  createdAt: Timestamp;
}

type AppSettings = {
  withdrawMessageTemplate?: string;
};


export default function Estoque() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkAddDialogOpen, setIsBulkAddDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [accounts, setAccounts] = useState<AccountEntry[]>([
    { id: Date.now(), serviceId: '', email: '', password: '' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState('all');
  const [serviceToWithdraw, setServiceToWithdraw] = useState("");
  const [remover, setRemover] = useState("");
  const [withdrawnAccount, setWithdrawnAccount] = useState<StockAccount | null>(null);
  const [isPostWithdrawDialogOpen, setIsPostWithdrawDialogOpen] = useState(false);
  const [isSupportAccount, setIsSupportAccount] = useState(false);
  const [bulkServiceId, setBulkServiceId] = useState('');
  const [bulkAccountsText, setBulkAccountsText] = useState('');

  
  const firestore = useFirestore();
  const { toast } = useToast();

  const servicesRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "services");
  }, [firestore]);
  const { data: services } = useCollection<Service>(servicesRef);

  const accountsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "accounts");
  }, [firestore]);
  const { data: stockAccounts, isLoading: isLoadingAccounts } = useCollection<StockAccount>(accountsRef);
  
  const activityLogsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "activityLogs");
  }, [firestore]);

  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, "settings", "app-config");
  }, [firestore]);
  const { data: appSettings } = useDoc<AppSettings>(settingsRef);

  const filteredAccounts = stockAccounts?.filter(account => {
    const matchesService = selectedService === 'all' || account.serviceId === selectedService;
    const matchesSearch = 
      account.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesService && matchesSearch;
  });

  const addAccountRow = () => {
    setAccounts([...accounts, { id: Date.now(), serviceId: '', email: '', password: '' }]);
  };

  const removeAccountRow = (id: number) => {
    setAccounts(accounts.filter(account => account.id !== id));
  };

  const handleAccountChange = (id: number, field: keyof Omit<AccountEntry, 'id'>, value: string) => {
    setAccounts(accounts.map(acc => acc.id === id ? { ...acc, [field]: value } : acc));
  }
  
  const handleOpenAddDialog = (open: boolean) => {
    if (!open) {
      setAccounts([{ id: Date.now(), serviceId: '', email: '', password: '' }]);
    }
    setIsAddDialogOpen(open);
  }

  const handleOpenBulkAddDialog = (open: boolean) => {
    if (!open) {
      setBulkServiceId('');
      setBulkAccountsText('');
    }
    setIsBulkAddDialogOpen(open);
  }


  const handleOpenWithdrawDialog = (open: boolean) => {
    if (!open) {
      setServiceToWithdraw("");
      setRemover("");
      setIsSupportAccount(false);
    }
    setIsWithdrawDialogOpen(open);
  }

  const handleAddAccounts = () => {
    if (!accountsRef) return;
    
    let hasError = false;
    accounts.forEach(account => {
      if (!account.serviceId || !account.email || !account.password) {
        hasError = true;
      }
    });

    if (hasError) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, preencha todos os campos para cada conta.",
      });
      return;
    }

    accounts.forEach(account => {
      const selectedService = services?.find(s => s.id === account.serviceId);
      addDocumentNonBlocking(accountsRef, {
        serviceId: account.serviceId,
        serviceName: selectedService?.name || 'Desconhecido',
        email: account.email,
        password: account.password,
        createdAt: serverTimestamp(),
      });
    });

    toast({
      title: "Sucesso!",
      description: `${accounts.length} conta(s) adicionada(s) ao estoque.`,
    });

    handleOpenAddDialog(false);
  };

  const handleAddBulkAccounts = async () => {
    if (!firestore) return;
    if (!bulkServiceId) {
      toast({ variant: "destructive", title: "Erro", description: "Por favor, selecione um serviço." });
      return;
    }
    if (!bulkAccountsText.trim()) {
      toast({ variant: "destructive", title: "Erro", description: "A lista de contas não pode estar vazia." });
      return;
    }

    const selectedService = services?.find(s => s.id === bulkServiceId);
    if (!selectedService) {
      toast({ variant: "destructive", title: "Erro", description: "Serviço selecionado não é válido." });
      return;
    }

    const lines = bulkAccountsText.trim().split('\n');
    const accountsToAdd = [];
    let lineError = false;

    for (const line of lines) {
      const parts = line.split(':');
      if (parts.length < 2) {
        lineError = true;
        break;
      }
      const email = parts[0].trim();
      const password = parts.slice(1).join(':').trim();
      if (email && password) {
        accountsToAdd.push({ email, password });
      } else {
        lineError = true;
        break;
      }
    }

    if (lineError || accountsToAdd.length === 0) {
      toast({
        variant: "destructive",
        title: "Erro de Formato",
        description: "Verifique a lista. Cada linha deve ser no formato 'email:senha' e não pode estar vazia.",
      });
      return;
    }

    try {
      const batch = writeBatch(firestore);
      const accountsCollectionRef = collection(firestore, "accounts");

      accountsToAdd.forEach(account => {
        const newDocRef = doc(accountsCollectionRef);
        batch.set(newDocRef, {
          serviceId: bulkServiceId,
          serviceName: selectedService.name,
          email: account.email,
          password: account.password,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();

      toast({
        title: "Sucesso!",
        description: `${accountsToAdd.length} conta(s) adicionadas em massa ao estoque.`,
      });
      handleOpenBulkAddDialog(false);

    } catch (error) {
      console.error("Error adding bulk accounts: ", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Ocorreu um erro ao adicionar as contas em massa. Tente novamente.",
      });
    }
  };
  
  const handleFastWithdraw = async () => {
    if (!firestore || !serviceToWithdraw || !remover || !activityLogsRef || isWithdrawing) {
      if (!serviceToWithdraw || !remover) {
         toast({
          variant: "destructive",
          title: "Erro",
          description: "Por favor, selecione o serviço e quem está removendo.",
        });
      }
      return;
    }

    setIsWithdrawing(true);

    const q = query(
      collection(firestore, "accounts"),
      where("serviceId", "==", serviceToWithdraw)
    );

    try {
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Estoque Vazio",
          description: "Não há contas deste serviço no estoque.",
        });
        setIsWithdrawing(false);
        return;
      }
      
      const allAccounts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StockAccount));
      allAccounts.sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis());
      const accountToWithdrawData = allAccounts[0];

      await addDoc(activityLogsRef, {
        remover: remover,
        accountEmail: accountToWithdrawData.email,
        accountService: accountToWithdrawData.serviceName,
        timestamp: serverTimestamp(),
        isSupport: isSupportAccount,
      });
      
      const docRef = doc(firestore, 'accounts', accountToWithdrawData.id);
      await deleteDoc(docRef);
      
      toast({
        title: 'Sucesso!',
        description: `Conta de ${accountToWithdrawData.serviceName} retirada do estoque por ${remover}.`,
      });

      setWithdrawnAccount(accountToWithdrawData);
      handleOpenWithdrawDialog(false);
      setIsPostWithdrawDialogOpen(true);

    } catch (error) {
       console.error("Error during fast withdraw:", error);
       toast({
        variant: "destructive",
        title: "Erro ao Retirar",
        description: "Não foi possível completar a retirada. Tente novamente.",
      });
    } finally {
        setIsWithdrawing(false);
    }
  }

  const getWithdrawMessage = (account: StockAccount | null) => {
    if (!account) return "";
    const defaultTemplate = `🔴 <PRODUTO> Acesso🔴\n\n> ✉️ Email: <EMAIL>\n> 🔑 Senha: <SENHA>\n\n🚨 *Proibido altera senha da conta ou dos perfis* 🚨`;
    const template = appSettings?.withdrawMessageTemplate || defaultTemplate;
    return template
      .replace(/<PRODUTO>/g, account.serviceName.toUpperCase())
      .replace(/<EMAIL>/g, account.email)
      .replace(/<SENHA>/g, account.password);
  }

  const handleCopyToClipboard = () => {
    const message = getWithdrawMessage(withdrawnAccount);
    navigator.clipboard.writeText(message);
    toast({
      title: "Sucesso!",
      description: "Mensagem de acesso copiada para a área de transferência.",
    });
  }

  const formatTimestamp = (timestamp: Timestamp | null) => {
    if (!timestamp) return 'N/A';
    return format(timestamp.toDate(), 'dd/MM/yyyy HH:mm', { locale: ptBR });
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <Input 
              placeholder="Pesquisar por e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-auto md:w-64"
            />
          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger className="w-full sm:w-auto md:w-56">
              <SelectValue placeholder="Filtrar por serviço" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Serviços</SelectItem>
              {services?.map(service => (
                <SelectItem key={service.id} value={service.id}>
                  {service.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <Button onClick={() => handleOpenAddDialog(true)} className="w-full md:w-auto flex-shrink-0">
            <PlusCircle className="mr-2 h-4 w-4" />
            Adicionar Conta
          </Button>
          <Button onClick={() => handleOpenBulkAddDialog(true)} variant="outline" className="w-full md:w-auto flex-shrink-0">
            <Layers className="mr-2 h-4 w-4" />
            Adicionar em Massa
          </Button>
           <Button onClick={() => handleOpenWithdrawDialog(true)} variant="outline" className="w-full md:w-auto flex-shrink-0 border-green-500 text-green-500 hover:bg-green-500/10 hover:text-green-600 animate-pulse">
            <ArrowDownCircle className="mr-2 h-4 w-4" />
            Retirada Rápida
          </Button>
        </div>
      </div>
      
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serviço</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Senha</TableHead>
              <TableHead>Adicionado em</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingAccounts && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">Carregando contas...</TableCell>
              </TableRow>
            )}
            {!isLoadingAccounts && filteredAccounts?.map(account => (
              <TableRow key={account.id}>
                <TableCell className="font-medium">{account.serviceName}</TableCell>
                <TableCell>{account.email}</TableCell>
                <TableCell className="font-mono">************</TableCell>
                <TableCell>{formatTimestamp(account.createdAt)}</TableCell>
              </TableRow>
            ))}
            {!isLoadingAccounts && filteredAccounts?.length === 0 && (
               <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  {stockAccounts && stockAccounts.length > 0 ? 'Nenhuma conta encontrada com sua busca.' : 'Nenhuma conta no estoque ainda. Adicione uma para começar.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Account Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={handleOpenAddDialog}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Adicionar Novas Contas ao Estoque</DialogTitle>
            <DialogDescription>
              Preencha os dados das novas contas de streaming.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-grow overflow-y-auto pr-6">
            <div className="grid gap-6 py-4">
              {accounts.map((account) => (
                <div key={account.id} className="grid gap-4 p-4 border rounded-lg relative">
                   {accounts.length > 1 && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-2 right-2 h-6 w-6"
                        onClick={() => removeAccountRow(account.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                   )}
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                    <Label htmlFor={`service-${account.id}`} className="sm:text-right">
                      Serviço
                    </Label>
                    <div className="col-span-3">
                      <Select value={account.serviceId} onValueChange={(value) => handleAccountChange(account.id, 'serviceId', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um serviço" />
                        </SelectTrigger>
                        <SelectContent>
                          {services?.map((service) => (
                            <SelectItem key={service.id} value={service.id}>
                              {service.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                    <Label htmlFor={`email-${account.id}`} className="sm:text-right">
                      E-mail
                    </Label>
                    <Input id={`email-${account.id}`} type="email" placeholder="email@exemplo.com" className="col-span-3" value={account.email} onChange={(e) => handleAccountChange(account.id, 'email', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                    <Label htmlFor={`password-${account.id}`} className="sm:text-right">
                      Senha
                    </Label>
                    <Input id={`password-${account.id}`} type="password" placeholder="********" className="col-span-3" value={account.password} onChange={(e) => handleAccountChange(account.id, 'password', e.target.value)}/>
                  </div>
                </div>
              ))}
              <Button variant="outline" onClick={addAccountRow}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar outra conta
              </Button>
            </div>
          </div>
          <DialogFooter className="mt-auto pt-4 border-t">
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button type="submit" onClick={handleAddAccounts}>Adicionar Contas</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Bulk Add Dialog */}
      <Dialog open={isBulkAddDialogOpen} onOpenChange={handleOpenBulkAddDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar Contas em Massa</DialogTitle>
            <DialogDescription>
              Selecione o serviço e cole a lista de contas no formato <code className="bg-muted px-1 py-0.5 rounded">email:senha</code>, uma por linha.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="bulk-service-select">Serviço</Label>
              <Select value={bulkServiceId} onValueChange={setBulkServiceId}>
                <SelectTrigger id="bulk-service-select">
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
            </div>
            <div className="space-y-2">
              <Label htmlFor="bulk-accounts-text">Lista de Contas</Label>
              <Textarea
                id="bulk-accounts-text"
                placeholder="exemplo1@email.com:senha123&#10;exemplo2@email.com:outrasenha"
                className="min-h-[150px] font-mono text-xs"
                value={bulkAccountsText}
                onChange={(e) => setBulkAccountsText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button onClick={handleAddBulkAccounts}>Adicionar em Massa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fast Withdraw Dialog */}
      <Dialog open={isWithdrawDialogOpen} onOpenChange={handleOpenWithdrawDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Retirada Rápida do Estoque</DialogTitle>
            <DialogDescription>
              Selecione o serviço para retirar a conta mais antiga do estoque.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="service-withdraw">Serviço</Label>
              <Select value={serviceToWithdraw} onValueChange={setServiceToWithdraw} disabled={isWithdrawing}>
                <SelectTrigger id="service-withdraw">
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
            </div>
            <div className="space-y-2">
              <Label htmlFor="remover-select">Removido por:</Label>
              <Select value={remover} onValueChange={setRemover} disabled={isWithdrawing}>
                  <SelectTrigger id="remover-select">
                      <SelectValue placeholder="Selecione uma pessoa..." />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="Alicia">Alicia</SelectItem>
                      <SelectItem value="Jivago">Jivago</SelectItem>
                  </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
                <Checkbox id="support-account" checked={isSupportAccount} onCheckedChange={(checked) => setIsSupportAccount(!!checked)} disabled={isWithdrawing} />
                <label
                    htmlFor="support-account"
                    className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", isSupportAccount && "neon-amber")}
                >
                    Conta para Suporte (não gera lucro)
                </label>
            </div>
            <Alert variant="destructive">
              <AlertDescription>
                A conta mais antiga do serviço selecionado será removida permanentemente.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isWithdrawing}>Cancelar</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleFastWithdraw} disabled={isWithdrawing}>
              {isWithdrawing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isWithdrawing ? "Removendo..." : "Confirmar e Remover"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Post-Withdraw Dialog */}
      {withdrawnAccount && (
        <Dialog open={isPostWithdrawDialogOpen} onOpenChange={(open) => { if(!open) setWithdrawnAccount(null); setIsPostWithdrawDialogOpen(open) }}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Conta Retirada com Sucesso!</DialogTitle>
              <DialogDescription>
                Copie os dados de acesso abaixo. A conta já foi removida do estoque.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
                <Alert>
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Dados da Conta</AlertTitle>
                  <AlertDescription className="whitespace-pre-wrap font-mono text-xs p-3 bg-muted rounded-md mt-2">
                    {getWithdrawMessage(withdrawnAccount)}
                  </AlertDescription>
                </Alert>
                <Button variant="secondary" onClick={handleCopyToClipboard} className="w-full">
                  <ClipboardCopy className="mr-2 h-4 w-4" />
                  Copiar Mensagem
                </Button>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button>Fechar</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}
    
    