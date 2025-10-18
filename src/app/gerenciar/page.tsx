"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, ArrowDownCircle, ClipboardCopy, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc, serverTimestamp, addDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Terminal } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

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


export default function Gerenciar() {
  const [isModifyDialogOpen, setIsModifyDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<StockAccount | null>(null);
  const [accountToWithdraw, setAccountToWithdraw] = useState<StockAccount | null>(null);
  const [accountToModify, setAccountToModify] = useState<StockAccount | null>(null);
  const [remover, setRemover] = useState("");
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState('all');
  const [isSupportAccount, setIsSupportAccount] = useState(false);
  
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


  const handleOpenModifyDialog = (account: StockAccount | null) => {
    setAccountToModify(account);
    setIsModifyDialogOpen(!!account);
  }

  const handleOpenWithdrawDialog = (account: StockAccount | null) => {
    setAccountToWithdraw(account);
    setRemover(""); // Reset remover selection
    setIsSupportAccount(false);
    setIsWithdrawDialogOpen(!!account);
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
    const message = getWithdrawMessage(accountToWithdraw);
    navigator.clipboard.writeText(message);
    toast({
      title: "Sucesso!",
      description: "Mensagem de acesso copiada para a área de transferência.",
    });
  }

  const handleWithdrawAndRemove = async () => {
    if (!accountToWithdraw || !firestore || !activityLogsRef || isWithdrawing) {
      if (!remover) {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Por favor, selecione quem está removendo a conta.",
        });
      }
      return;
    }

    setIsWithdrawing(true);

    try {
      // Log the activity
      await addDoc(activityLogsRef, {
        remover: remover,
        accountEmail: accountToWithdraw.email,
        accountService: accountToWithdraw.serviceName,
        timestamp: serverTimestamp(),
        isSupport: isSupportAccount,
      });
      
      // Delete the account
      const docRef = doc(firestore, 'accounts', accountToWithdraw.id);
      await deleteDoc(docRef);

      toast({
        title: 'Sucesso!',
        description: `Conta de ${accountToWithdraw.serviceName} retirada do estoque por ${remover}.`,
      });

      handleOpenWithdrawDialog(null);
    } catch(error) {
       toast({
        variant: "destructive",
        title: 'Erro!',
        description: `Não foi possível remover a conta.`,
      });
    } finally {
      setIsWithdrawing(false);
    }
  }

  const handleDeleteAccount = () => {
    if (accountToDelete && firestore) {
      const docRef = doc(firestore, 'accounts', accountToDelete.id);
      deleteDocumentNonBlocking(docRef);
      toast({
        title: 'Sucesso!',
        description: 'Conta removida do estoque.',
      });
      setAccountToDelete(null);
    }
  }

  const handleUpdateAccount = () => {
    if (!accountToModify || !firestore) return;

    if(!accountToModify.email || !accountToModify.password) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "E-mail e senha não podem estar em branco.",
      });
      return;
    }

    const docRef = doc(firestore, 'accounts', accountToModify.id);
    const { id, ...dataToUpdate } = accountToModify; // Don't save the id back to the document
    
    const service = services?.find(s => s.id === dataToUpdate.serviceId);
    dataToUpdate.serviceName = service?.name || dataToUpdate.serviceName ||'Desconhecido';

    updateDocumentNonBlocking(docRef, dataToUpdate);

    toast({
      title: 'Sucesso!',
      description: 'Conta atualizada.',
    });
    handleOpenModifyDialog(null);
  };
  
  const formatTimestamp = (timestamp: Timestamp | null) => {
    if (!timestamp) return 'N/A';
    return format(timestamp.toDate(), 'dd/MM/yyyy HH:mm', { locale: ptBR });
  }

  return (
    <div>
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <Input 
                placeholder="Pesquisar por serviço ou e-mail..."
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
        </div>
      
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serviço</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Senha</TableHead>
              <TableHead>Adicionado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingAccounts && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">Carregando contas...</TableCell>
              </TableRow>
            )}
            {!isLoadingAccounts && filteredAccounts?.map(account => (
              <TableRow key={account.id}>
                <TableCell className="font-medium">{account.serviceName}</TableCell>
                <TableCell>{account.email}</TableCell>
                <TableCell className="font-mono">{account.password}</TableCell>
                <TableCell>{formatTimestamp(account.createdAt)}</TableCell>
                <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenModifyDialog(account)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleOpenWithdrawDialog(account)}>
                        <ArrowDownCircle className="h-5 w-5 text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                    </Button>
                     <AlertDialog onOpenChange={(open) => !open && setAccountToDelete(null)}>
                        <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="icon" onClick={() => setAccountToDelete(account)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                           </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                <AlertDialogDescription>
                                Essa ação não pode ser desfeita. Isso irá remover permanentemente a conta do estoque.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={handleDeleteAccount}>Sim, apagar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
            {!isLoadingAccounts && filteredAccounts?.length === 0 && (
               <TableRow>
                <TableCell colSpan={5} className="text-center h-24">
                  {stockAccounts && stockAccounts.length > 0 ? 'Nenhuma conta encontrada com sua busca.' : 'Nenhuma conta no estoque.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Withdraw Account Dialog */}
      {accountToWithdraw && (
         <Dialog open={isWithdrawDialogOpen} onOpenChange={(open) => !open && handleOpenWithdrawDialog(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Retirar Conta do Estoque</DialogTitle>
              <DialogDescription>
                Copie os dados de acesso, selecione quem está removendo e confirme.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
                <Alert>
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Prévia da Mensagem</AlertTitle>
                  <AlertDescription className="whitespace-pre-wrap font-mono text-xs p-3 bg-muted rounded-md mt-2">
                    {getWithdrawMessage(accountToWithdraw)}
                  </AlertDescription>
                </Alert>
              
                <Button variant="secondary" onClick={handleCopyToClipboard} className="w-full" disabled={isWithdrawing}>
                  <ClipboardCopy className="mr-2 h-4 w-4" />
                  Copiar Mensagem
                </Button>

                <div className='space-y-4'>
                    <div>
                        <Label htmlFor="remover-select">Removido por:</Label>
                        <Select value={remover} onValueChange={setRemover} disabled={isWithdrawing}>
                            <SelectTrigger id="remover-select" className="mt-2">
                                <SelectValue placeholder="Selecione uma pessoa..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Alicia">Alicia</SelectItem>
                                <SelectItem value="Jivago">Jivago</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Checkbox id="support-account-manual" checked={isSupportAccount} onCheckedChange={(checked) => setIsSupportAccount(!!checked)} disabled={isWithdrawing} />
                        <label
                            htmlFor="support-account-manual"
                            className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", isSupportAccount && "neon-amber")}
                        >
                            Conta para Suporte (não gera lucro)
                        </label>
                    </div>
                </div>

                <Alert variant="destructive">
                  <AlertDescription>
                   Ao clicar em "Confirmar e Remover", a conta será permanentemente apagada do seu estoque e a ação será registrada.
                  </AlertDescription>
                </Alert>
            </div>
            <DialogFooter className='gap-2 sm:gap-0 sm:space-x-2'>
              <DialogClose asChild>
                <Button variant="outline" className='w-full sm:w-auto' disabled={isWithdrawing}>Cancelar</Button>
              </DialogClose>
              <Button type="submit" variant="destructive" onClick={handleWithdrawAndRemove} className='w-full sm:w-auto' disabled={isWithdrawing}>
                {isWithdrawing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isWithdrawing ? "Removendo..." : "Confirmar e Remover do Estoque"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Modify Account Dialog */}
      {accountToModify && (
        <Dialog open={isModifyDialogOpen} onOpenChange={(open) => !open && handleOpenModifyDialog(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Modificar Conta</DialogTitle>
              <DialogDescription>
                Atualize os dados da conta de {accountToModify.serviceName}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
               <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                  <Label className="sm:text-right">Serviço</Label>
                  <Input className="col-span-3" value={accountToModify.serviceName} disabled />
                </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label htmlFor="email-modify" className="sm:text-right">
                  E-mail
                </Label>
                <Input 
                  id="email-modify" 
                  className="col-span-3" 
                  value={accountToModify.email} 
                  onChange={(e) => setAccountToModify({...accountToModify, email: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
                <Label htmlFor="password-modify" className="sm:text-right">
                  Senha
                </Label>
                <Input 
                  id="password-modify" 
                  type="text"
                  className="col-span-3" 
                  value={accountToModify.password} 
                  onChange={(e) => setAccountToModify({...accountToModify, password: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
               <DialogClose asChild>
                <Button variant="outline">Cancelar</Button>
              </DialogClose>
              <Button type="submit" onClick={handleUpdateAccount}>Salvar Alterações</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
    
    