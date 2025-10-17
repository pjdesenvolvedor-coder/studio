"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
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
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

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

export default function Estoque() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<AccountEntry[]>([
    { id: Date.now(), serviceId: '', email: '', password: '' }
  ]);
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
        <Button onClick={() => handleOpenAddDialog(true)} className="w-full md:w-auto flex-shrink-0">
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
    </div>
  );
}
    