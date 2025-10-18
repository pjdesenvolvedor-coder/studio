
"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, Timestamp, doc } from "firebase/firestore";
import { History, UserCircle, Tv, Mail, Trash2 } from "lucide-react";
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
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

type ActivityLog = {
    id: string;
    remover: 'Alicia' | 'Jivago';
    accountEmail: string;
    accountService: string;
    timestamp: Timestamp;
}

export default function Logs() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [logToDelete, setLogToDelete] = useState<ActivityLog | null>(null);

    const logsRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, "activityLogs"), orderBy("timestamp", "desc"));
    }, [firestore]);

    const { data: logs, isLoading } = useCollection<ActivityLog>(logsRef);

    const formatTimestamp = (timestamp: Timestamp | null) => {
        if (!timestamp) return 'sem data';
        return formatDistanceToNow(timestamp.toDate(), { addSuffix: true, locale: ptBR });
    }

    const handleDeleteLog = () => {
        if (!logToDelete || !firestore) return;
        const docRef = doc(firestore, 'activityLogs', logToDelete.id);
        deleteDocumentNonBlocking(docRef);
        toast({
            title: 'Sucesso!',
            description: 'Registro de log removido.',
        });
        setLogToDelete(null);
    }

  return (
    <Card>
        <CardHeader className="flex flex-row items-center gap-4">
            <History className="w-8 h-8 text-muted-foreground" />
            <div>
                <CardTitle>Logs de Atividade</CardTitle>
                <CardDescription>Histórico de retiradas de contas do estoque.</CardDescription>
            </div>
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
                                        <span className="flex items-center gap-1 truncate"><Mail className="w-3 h-3"/> {log.accountEmail}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <time className="text-xs text-muted-foreground whitespace-nowrap">{formatTimestamp(log.timestamp)}</time>
                                  <AlertDialog onOpenChange={(open) => !open && setLogToDelete(null)}>
                                      <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setLogToDelete(log)}>
                                            <Trash2 className="h-3 w-3 text-destructive/70 hover:text-destructive" />
                                        </Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Apagar Log?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                            Essa ação não pode ser desfeita. Isso irá remover permanentemente o registro de atividade.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={handleDeleteLog}>Sim, apagar</AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                  </AlertDialog>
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
