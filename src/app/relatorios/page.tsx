
"use client";
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, Timestamp } from "firebase/firestore";
import { User, TrendingUp, DollarSign, Users, PieChart } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { startOfQuarter, startOfMonth, startOfWeek, startOfDay } from 'date-fns';

type ActivityLog = {
    id: string;
    remover: 'Alicia' | 'Jivago';
    accountEmail: string;
    accountService: string;
    timestamp: Timestamp;
}

type Service = {
  id: string;
  name: string;
  profit?: number;
};

export default function Relatorios() {
    const firestore = useFirestore();
    const [timeFilter, setTimeFilter] = useState('month');
    const [profitFilter, setProfitFilter] = useState('ambos'); // 'ambos', 'alicia', 'jivago'

    const logsRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, "activityLogs"), orderBy("timestamp", "desc"));
    }, [firestore]);
    const { data: logs } = useCollection<ActivityLog>(logsRef);

    const servicesRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, "services");
    }, [firestore]);
    const { data: services } = useCollection<Service>(servicesRef);

    const serviceProfitMap = useMemo(() => {
        if (!services) return new Map<string, number>();
        return new Map(services.map(service => [service.name, service.profit || 0]));
    }, [services]);

    const { aliciaCount, jivagoCount, totalProfit, serviceCounts } = useMemo(() => {
        if (!logs) return { aliciaCount: 0, jivagoCount: 0, totalProfit: 0, serviceCounts: {} };

        const now = new Date();
        let startDate: Date;

        switch (timeFilter) {
            case 'day':
                startDate = startOfDay(now);
                break;
            case 'week':
                startDate = startOfWeek(now);
                break;
            case '3months':
                startDate = startOfQuarter(now);
                break;
            case 'month':
            default:
                startDate = startOfMonth(now);
                break;
        }

        const filteredLogs = logs.filter(log => log.timestamp && log.timestamp.toDate() >= startDate);

        let aliciaCount = 0;
        let jivagoCount = 0;
        let aliciaProfit = 0;
        let jivagoProfit = 0;
        const serviceCounts: Record<string, number> = {};

        filteredLogs.forEach(log => {
            const profit = serviceProfitMap.get(log.accountService) || 0;
            
            // Increment service count
            serviceCounts[log.accountService] = (serviceCounts[log.accountService] || 0) + 1;

            if (log.remover === 'Alicia') {
                aliciaCount++;
                aliciaProfit += profit;
            } else if (log.remover === 'Jivago') {
                jivagoCount++;
                jivagoProfit += profit;
            }
        });
        
        let calculatedProfit: number;
        switch (profitFilter) {
            case 'alicia':
                calculatedProfit = aliciaProfit;
                break;
            case 'jivago':
                calculatedProfit = jivagoProfit;
                break;
            case 'ambos':
            default:
                calculatedProfit = aliciaProfit + jivagoProfit;
                break;
        }

        return { aliciaCount, jivagoCount, totalProfit: calculatedProfit, serviceCounts };

    }, [logs, timeFilter, profitFilter, serviceProfitMap]);
    

    const renderProfitTitle = () => {
        switch(profitFilter) {
            case 'alicia':
                return <span className="text-pink-500">Alicia</span>;
            case 'jivago':
                return <span className="text-blue-500">Jivago</span>;
            case 'ambos':
            default:
                return 'Ambos';
        }
    }

  return (
    <div className="grid grid-cols-1 gap-8">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className='flex items-center gap-4'>
                 <TrendingUp className="w-8 h-8 text-muted-foreground" />
                <div>
                    <CardTitle>Relatórios de Retiradas</CardTitle>
                    <CardDescription>Desempenho por pessoa e serviço.</CardDescription>
                </div>
            </div>
             <Select value={timeFilter} onValueChange={setTimeFilter}>
                <SelectTrigger className="w-full sm:w-auto">
                    <SelectValue placeholder="Filtrar por período" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="day">Hoje</SelectItem>
                    <SelectItem value="week">Esta Semana</SelectItem>
                    <SelectItem value="month">Este Mês</SelectItem>
                    <SelectItem value="3months">Últimos 3 Meses</SelectItem>
                </SelectContent>
            </Select>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-pink-500">Alicia</CardTitle>
                    <User className="h-4 w-4 text-pink-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{aliciaCount}</div>
                    <p className="text-xs text-muted-foreground">contas retiradas</p>
                </CardContent>
            </Card>
            <Card className="md:col-span-1">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-blue-500">Jivago</CardTitle>
                    <User className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                     <div className="text-2xl font-bold">{jivagoCount}</div>
                    <p className="text-xs text-muted-foreground">contas retiradas</p>
                </CardContent>
            </Card>
            <Card className="md:col-span-1">
                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Por Serviço</CardTitle>
                    <PieChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-1 text-sm">
                       {Object.keys(serviceCounts).length > 0 ? Object.entries(serviceCounts).map(([service, count]) => (
                           <div key={service} className="flex justify-between">
                               <span className="text-muted-foreground">{service}</span>
                               <span className="font-semibold">{count}</span>
                           </div>
                       )) : <p className="text-xs text-muted-foreground">Nenhuma retirada no período.</p>}
                    </div>
                </CardContent>
            </Card>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className='flex items-center gap-4'>
                 <DollarSign className="w-8 h-8 text-muted-foreground" />
                <div>
                    <CardTitle>Relatório de Lucro</CardTitle>
                    <CardDescription>Lucro líquido baseado nas retiradas.</CardDescription>
                </div>
            </div>
             <Select value={profitFilter} onValueChange={setProfitFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filtrar por pessoa" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="ambos">Ambos</SelectItem>
                    <SelectItem value="alicia">Alicia</SelectItem>
                    <SelectItem value="jivago">Jivago</SelectItem>
                </SelectContent>
            </Select>
        </CardHeader>
        <CardContent>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Lucro Líquido de{' '}{renderProfitTitle()}
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {totalProfit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </div>
                    <p className="text-xs text-muted-foreground">no período selecionado</p>
                </CardContent>
            </Card>
        </CardContent>
      </Card>
    </div>
  );
}
