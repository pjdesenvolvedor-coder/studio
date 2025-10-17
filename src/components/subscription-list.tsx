"use client";

import { useState } from 'react';
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import { type Subscription } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageOpen, Trash2 } from "lucide-react";
import { Skeleton } from './ui/skeleton';

type SubscriptionListProps = {
  subscriptions: Subscription[];
  onRemove: (id: string) => void;
  isLoading: boolean;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const EmptyState = () => (
  <div className="text-center py-16">
    <div className="inline-block bg-secondary p-4 rounded-full">
      <PackageOpen className="h-12 w-12 text-muted-foreground" />
    </div>
    <h3 className="mt-4 text-lg font-medium text-foreground">Nenhuma Assinatura Ainda</h3>
    <p className="mt-1 text-sm text-muted-foreground">
      Adicione uma nova assinatura para vê-la listada aqui.
    </p>
  </div>
);

const LoadingState = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
        <div className="space-y-2 flex-grow">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <Skeleton className="h-10 w-10" />
      </div>
    ))}
  </div>
);

export default function SubscriptionList({ subscriptions, onRemove, isLoading }: SubscriptionListProps) {
  const [subscriptionToRemove, setSubscriptionToRemove] = useState<Subscription | null>(null);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Suas Assinaturas</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingState />
        </CardContent>
      </Card>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Suas Assinaturas</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Suas Assinaturas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold">Nome</TableHead>
                <TableHead className="text-right font-semibold">Custo</TableHead>
                <TableHead className="text-right font-semibold">Data de Renovação</TableHead>
                <TableHead className="w-[100px] text-right font-semibold">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subscriptions.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell className="font-medium">{sub.name}</TableCell>
                  <TableCell className="text-right">{formatCurrency(sub.cost)}</TableCell>
                  <TableCell className="text-right">{format(new Date(sub.renewalDate), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                  <TableCell className="text-right">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setSubscriptionToRemove(sub)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                          <span className="sr-only">Remover</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Essa ação não pode ser desfeita. Isso excluirá permanentemente a assinatura de "{subscriptionToRemove?.name}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              if (subscriptionToRemove) {
                                onRemove(subscriptionToRemove.id);
                              }
                            }}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Continuar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
