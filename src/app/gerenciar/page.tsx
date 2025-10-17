"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, ArrowDownCircle } from "lucide-react";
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
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

export default function Gerenciar() {
  const [isModifyDialogOpen, setIsModifyDialogOpen] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<StockAccount | null>(null);
  const [accountToModify, setAccountToModify] = useState<StockAccount | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState('all');
  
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
    
    const service = services?.find(s => s.id === dataToUpdate.serviceId);
    dataToUpdate.serviceName = service?.name || dataToUpdate.serviceName ||'Desconhecido';

    updateDocumentNonBlocking(docRef, dataToUpdate);

    toast({
      title: 'Sucesso!',
      description: 'Conta atualizada.',
    });
    handleOpenModifyDialog(null);
  }

  return (
    <div className="p-8">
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
              <TableHead className="text-right">Ações</TableHead>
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
                <TableCell className="font-mono">{account.password}</TableCell>
                <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="mr-2" onClick={() => handleOpenModifyDialog(account)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                     <AlertDialog onOpenChange={(open) => !open && setAccountToDelete(null)}>
                        <AlertDialogTrigger asChild>
                           <Button variant="ghost" size="icon" onClick={() => setAccountToDelete(account)}>
                                <ArrowDownCircle className="h-5 w-5 text-yellow-500 animate-pulse drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" />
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
                                <AlertDialogAction onClick={handleDeleteAccount}>Continuar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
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
                                <AlertDialogAction onClick={handleDeleteAccount}>Continuar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
            {!isLoadingAccounts && filteredAccounts?.length === 0 && (
               <TableRow>
                <TableCell colSpan={4} className="text-center h-24">
                  {stockAccounts && stockAccounts.length > 0 ? 'Nenhuma conta encontrada com sua busca.' : 'Nenhuma conta no estoque.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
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
    