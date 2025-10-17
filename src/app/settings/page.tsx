"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";

export default function Configuracoes() {
  // Mock data for accounts
  const [accounts, setAccounts] = useState([
    { id: '1', name: 'Conta Principal' },
    { id: '2', name: 'Filial A' },
    { id: '3', name: 'Filial B' },
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Contas</CardTitle>
        <CardDescription>
          Adicione ou remova as contas que serão usadas para organizar seu estoque.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Adicionar Nova Conta</h3>
            <div className="flex items-end gap-4">
              <div className="flex-grow space-y-2">
                <Label htmlFor="new-account-name">Nome da Conta</Label>
                <Input id="new-account-name" placeholder="Ex: Matriz" />
              </div>
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar
              </Button>
            </div>
        </div>
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Contas Existentes</h3>
            <ul className="space-y-2">
                {accounts.map(account => (
                    <li key={account.id} className="flex items-center justify-between p-3 border rounded-md">
                        <span className="font-semibold">{account.name}</span>
                        <Button variant="ghost" size="icon">
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                    </li>
                ))}
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
