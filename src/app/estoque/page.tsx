"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
}

export default function Estoque() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isModifyDialogOpen, setIsModifyDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<AccountEntry[]>([
    { id: Date.now(), serviceId: '', email: '', password: '' }
  ]);
  const [accountToDelete, setAccountToDelete] = useState<StockAccount | null>(null);
  const [accountToModify, setAccountToModify] = useState<StockAccount | null>(null);
  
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

  const handleOpenModifyDialog = (account: StockAccount | null) => {
    setAccountToModify(account);
    setIsModifyDialogOpen(!!account);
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
      });
    });

    toast({
      title: "Sucesso!",
      description: `${accounts.length} conta(s) adicionada(s) ao estoque.`,
    });

    handleOpenAddDialog(false);
  };

  const handleDeleteAccount = () => {
    if (accountToDelete && firestore) {
      const docRef = doc(firestore, 'accounts', accountToDelete.id);
      deleteDocumentNonBlocking(docRef);
      toast({
        title: 'Sucesso!',
        description: 'Conta retirada do estoque.',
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
    
    // Find the service name again in case the serviceId was changed, although we don't allow it in the UI
    const service = services?.find(s => s.id === dataToUpdate.serviceId);
    dataToUpdate.serviceName = service?.name || 'Desconhecido';

    updateDocumentNonBlocking(docRef, dataToUpdate);

    toast({
      title: 'Sucesso!',
      description: 'Conta atualizada.',
    });
    handleOpenModifyDialog(null);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Contas no Estoque</h2>
        <Button onClick={() => handleOpenAddDialog(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Conta
        </Button>
      </div>
      
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serviço</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Senha</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingAccounts && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">Carregando contas...</TableCell>
              </TableRow>
            )}
            {!isLoadingAccounts && stockAccounts?.map(account => (
              <TableRow key={account.id}>
                <TableCell className="font-medium">{account.serviceName}</TableCell>
                <TableCell>{account.email}</TableCell>
                <TableCell className="font-mono">************</TableCell>
                <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="mr-2" onClick={() => handleOpenModifyDialog(account)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                     <AlertDialog>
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
                                <AlertDialogCancel onClick={() => setAccountToDelete(null)}>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteAccount}>Continuar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
            {!isLoadingAccounts && stockAccounts?.length === 0 && (
               <TableRow>
                <TableCell colSpan={4} className="text-center h-24">Nenhuma conta no estoque ainda. Adicione uma para começar.</TableCell>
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
              {accounts.map((account, index) => (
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
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor={`service-${account.id}`} className="text-right">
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
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor={`email-${account.id}`} className="text-right">
                      E-mail
                    </Label>
                    <Input id={`email-${account.id}`} type="email" placeholder="email@exemplo.com" className="col-span-3" value={account.email} onChange={(e) => handleAccountChange(account.id, 'email', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor={`password-${account.id}`} className="text-right">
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
               <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Serviço</Label>
                  <Input className="col-span-3" value={accountToModify.serviceName} disabled />
                </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email-modify" className="text-right">
                  E-mail
                </Label>
                <Input 
                  id="email-modify" 
                  className="col-span-3" 
                  value={accountToModify.email} 
                  onChange={(e) => setAccountToModify({...accountToModify, email: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="password-modify" className="text-right">
                  Senha
                </Label>
                <Input 
                  id="password-modify" 
                  type="password"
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
