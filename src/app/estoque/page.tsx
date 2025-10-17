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
import { Separator } from '@/components/ui/separator';

type AccountEntry = {
  id: number;
  service: string;
  email: string;
  password: string;
};

export default function Estoque() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<AccountEntry[]>([
    { id: Date.now(), service: '', email: '', password: '' }
  ]);

  // Mock data for services, assuming they would be fetched from a database
  const [services] = useState([
    { id: '1', name: 'Netflix' },
    { id: '2', name: 'Amazon Prime Video' },
    { id: '3', name: 'Disney+' },
  ]);

  const addAccountRow = () => {
    setAccounts([...accounts, { id: Date.now(), service: '', email: '', password: '' }]);
  };

  const removeAccountRow = (id: number) => {
    setAccounts(accounts.filter(account => account.id !== id));
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Reset form when closing the dialog
      setAccounts([{ id: Date.now(), service: '', email: '', password: '' }]);
    }
    setIsDialogOpen(open);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Contas no Estoque</h2>
        <Button onClick={() => setIsDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Conta
        </Button>
      </div>
      
      {/* Placeholder for stock items list */}
      <div className="border rounded-lg p-8 text-center">
        <p className="text-muted-foreground">Nenhuma conta no estoque ainda. Adicione uma para começar.</p>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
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
                    <Label htmlFor={`service-${index}`} className="text-right">
                      Serviço
                    </Label>
                    <div className="col-span-3">
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um serviço" />
                        </SelectTrigger>
                        <SelectContent>
                          {services.map((service) => (
                            <SelectItem key={service.id} value={service.id}>
                              {service.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor={`email-${index}`} className="text-right">
                      E-mail
                    </Label>
                    <Input id={`email-${index}`} type="email" placeholder="email@exemplo.com" className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor={`password-${index}`} className="text-right">
                      Senha
                    </Label>
                    <Input id={`password-${index}`} type="password" placeholder="********" className="col-span-3" />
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
            <Button type="submit">Adicionar Contas</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
