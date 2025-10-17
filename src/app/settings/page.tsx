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
    { id: '1', name: 'Conta Principal', email: 'principal@email.com' },
    { id: '2', name: 'Filial A', email: 'filiala@email.com' },
    { id: '3', name: 'Filial B', email: 'filialb@email.com' },
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Contas</CardTitle>
        <CardDescription>
          Adicione, edite ou remova as contas que serão usadas para organizar seu estoque.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Adicionar Nova Conta</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-account-name">Nome da Conta</Label>
                  <Input id="new-account-name" placeholder="Ex: Matriz" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-account-email">Email</Label>
                  <Input id="new-account-email" type="email" placeholder="email@exemplo.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-account-password">Senha</Label>
                  <Input id="new-account-password" type="password" placeholder="********" />
                </div>
              </div>
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar Conta
              </Button>
            </div>
        </div>
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Contas Existentes</h3>
            <ul className="space-y-2">
                {accounts.map(account => (
                    <li key={account.id} className="flex items-center justify-between p-3 border rounded-md">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
                          <span className="font-semibold">{account.name}</span>
                          <span className="text-sm text-muted-foreground">{account.email}</span>
                        </div>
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
