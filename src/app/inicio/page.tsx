
"use client";
import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Warehouse } from "lucide-react";
import Logs from "@/app/logs/page";
import Relatorios from "@/app/relatorios/page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


type StockAccount = {
  id: string;
  serviceId: string;
}

type Service = {
  id: string;
  name: string;
};

export default function Inicio() {
  const [stockFilter, setStockFilter] = useState('all');
  const firestore = useFirestore();
  
  const accountsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "accounts");
  }, [firestore]);
  const { data: stockAccounts, isLoading: isLoadingAccounts } = useCollection<StockAccount>(accountsRef);

  const servicesRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "services");
  }, [firestore]);
  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesRef);

  const filteredStockCount = useMemo(() => {
    if (!stockAccounts) return 0;
    if (stockFilter === 'all') return stockAccounts.length;
    return stockAccounts.filter(acc => acc.serviceId === stockFilter).length;
  }, [stockAccounts, stockFilter]);

  const getServiceName = (serviceId: string) => {
    if (serviceId === 'all') return 'Todos os Serviços';
    return services?.find(s => s.id === serviceId)?.name || 'Serviço';
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Stock Count */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Contas no Estoque</CardTitle>
              <Warehouse className="h-4 w-4 text-green-500 animate-pulse drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                {isLoadingAccounts ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <div className="text-4xl font-bold">{filteredStockCount}</div>
                )}
                <p className="text-xs text-muted-foreground">
                  {getServiceName(stockFilter)}
                </p>
              </div>
              <Select value={stockFilter} onValueChange={setStockFilter} disabled={isLoadingServices}>
                <SelectTrigger>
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
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Reports */}
        <div className="lg:col-span-2 grid gap-8">
            <Relatorios />
        </div>
      </div>

      {/* Bottom Section: Logs */}
      <div>
        <Logs />
      </div>
    </div>
  );
}
