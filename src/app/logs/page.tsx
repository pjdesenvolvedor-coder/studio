
"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, Timestamp, doc, writeBatch, getDocs } from "firebase/firestore";
import { History, UserCircle, Tv, Mail, Trash2, AlertTriangle, Shield } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from '@/components/ui/button';
import { 
    AlertDialog, 
    AlertDialogAction, 
    AlertDialogCancel, 
    AlertDialogContent, 
    AlertDialogDescription, 
    AlertDialogFooter, 
    AlertDialogHeader, 
    AlertDialogTitle, 
    AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type ActivityLog = {
    id: string;
    remover: 'Alicia' | 'Jivago';
    accountEmail: string;
    accountService: string;
    timestamp: Timestamp;
    isSupport?: boolean;
}

export default function Logs() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const logsRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, "activityLogs"), orderBy("timestamp", "desc"));
    }, [firestore]);

    const { data: logs, isLoading } = useCollection<ActivityLog>(logsRef);

    const formatTimestamp = (timestamp: Timestamp | null) => {
        if (!timestamp) return 'sem data';
        return formatDistanceToNow(timestamp.toDate(), { addSuffix: true, locale: ptBR });
    }

    const handleDeleteAllLogs = async () => {
        if (!firestore || !logsRef) return;

        try {
            const querySnapshot = await getDocs(logsRef);
            if (querySnapshot.empty) {
                toast({
                    title: 'Tudo limpo!',
                    description: 'Não há logs para apagar.',
                });
                return;
            }
            
            const batch = writeBatch(firestore);
            querySnapshot.forEach(doc => {
                batch.delete(doc.ref);
            });
            
            await batch.commit();

            toast({
                title: 'Sucesso!',
                description: 'Todos os registros de log foram removidos.',
            });
        } catch (error) {
            console.error("Error deleting all logs:", error);
            toast({
                variant: 'destructive',
                title: 'Erro!',
                description: 'Não foi possível apagar os logs. Tente novamente.',
            });
        }
    }


  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div className='flex items-center gap-4'>
                 <History className="w-8 h-8 text-muted-foreground" />
                <div>
                    <CardTitle>Logs de Atividade</CardTitle>
                    <CardDescription>Histórico de retiradas de contas.</CardDescription>
                </div>
            </div>
            
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={!logs || logs.length === 0}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Limpar Tudo
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className='flex items-center gap-2'><AlertTriangle />Você tem certeza absoluta?</AlertDialogTitle>
                        <AlertDialogDescription>
                        Essa ação não pode ser desfeita. Isso irá remover permanentemente <strong>todos</strong> os registros de atividade do banco de dados.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={handleDeleteAllLogs}>
                            Sim, apagar tudo
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </CardHeader>
        <CardContent>
            <ScrollArea className="h-[450px] pr-4">
                 <div className="space-y-4">
                    {isLoading && (
                        <>
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                        </>
                    )}
                    {!isLoading && logs && logs.length > 0 ? (
                        logs.map(log => (
                             <div key={log.id} className="flex items-start space-x-4 p-3 border-b last:border-b-0">
                                <UserCircle className={`h-8 w-8 flex-shrink-0 ${log.remover === 'Alicia' ? 'text-pink-500' : 'text-blue-500'}`} />
                                <div className="flex-grow">
                                    <p className="font-semibold">
                                        <span className={`font-bold ${log.remover === 'Alicia' ? 'text-pink-500' : 'text-blue-500'}`}>{log.remover}</span> removeu uma conta.
                                    </p>
                                    <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                                        <span className="flex items-center gap-1"><Tv className="w-3 h-3"/> {log.accountService}</span>
                                        <span className="flex items-center gap-1 truncate">
                                            <Mail className="w-3 h-3"/> 
                                            {log.accountEmail}
                                            {log.isSupport && (
                                                <Shield className="w-3 h-3 ml-2 neon-amber" />
                                            )}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <time className="text-xs text-muted-foreground whitespace-nowrap">{formatTimestamp(log.timestamp)}</time>
                                </div>
                            </div>
                        ))
                    ) : (
                        !isLoading && (
                             <div className="text-center py-8 h-[450px] flex items-center justify-center">
                                <p className="text-muted-foreground">Nenhuma atividade registrada ainda.</p>
                             </div>
                        )
                    )}
                 </div>
            </ScrollArea>
        </CardContent>
    </Card>
  );
}
