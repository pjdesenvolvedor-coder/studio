"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, Timestamp } from "firebase/firestore";
import { History, UserCircle, Tv, Mail } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from "@/components/ui/skeleton";

type ActivityLog = {
    id: string;
    remover: 'Alicia' | 'Jivago';
    accountEmail: string;
    accountService: string;
    timestamp: Timestamp;
}

export default function Logs() {
    const firestore = useFirestore();

    const logsRef = useMemoFirebase(() => {
        if (!firestore) return null;
        // Query to get logs and order them by most recent
        return query(collection(firestore, "activityLogs"), orderBy("timestamp", "desc"));
    }, [firestore]);

    const { data: logs, isLoading } = useCollection<ActivityLog>(logsRef);

    const formatTimestamp = (timestamp: Timestamp | null) => {
        if (!timestamp) return 'sem data';
        return formatDistanceToNow(timestamp.toDate(), { addSuffix: true, locale: ptBR });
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
             <div className="space-y-4">
                {isLoading && (
                    <>
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </>
                )}
                {!isLoading && logs && logs.length > 0 ? (
                    logs.map(log => (
                         <div key={log.id} className="flex items-center space-x-4 p-3 border-b last:border-b-0">
                            <UserCircle className={`h-8 w-8 ${log.remover === 'Alicia' ? 'text-pink-500' : 'text-blue-500'}`} />
                            <div className="flex-grow">
                                <p className="font-semibold">
                                    <span className={`font-bold ${log.remover === 'Alicia' ? 'text-pink-500' : 'text-blue-500'}`}>{log.remover}</span> removeu uma conta.
                                </p>
                                <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                                    <span className="flex items-center gap-1"><Tv className="w-3 h-3"/> {log.accountService}</span>
                                    <span className="flex items-center gap-1"><Mail className="w-3 h-3"/> {log.accountEmail}</span>
                                </div>
                            </div>
                            <time className="text-xs text-muted-foreground self-start">{formatTimestamp(log.timestamp)}</time>
                        </div>
                    ))
                ) : (
                    !isLoading && (
                         <div className="text-center py-8">
                            <p className="text-muted-foreground">Nenhuma atividade registrada ainda.</p>
                         </div>
                    )
                )}
             </div>
        </CardContent>
    </Card>
  );
}
