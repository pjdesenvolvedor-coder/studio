
"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Warehouse } from "lucide-react";
import Logs from "@/app/logs/page";
import Relatorios from "@/app/relatorios/page";

type StockAccount = {
  id: string;
}

export default function Inicio() {
  const firestore = useFirestore();
  const accountsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "accounts");
  }, [firestore]);
  const { data: stockAccounts, isLoading: isLoadingAccounts } = useCollection<StockAccount>(accountsRef);
  const stockCount = stockAccounts?.length || 0;

  return (
    <div className="grid grid-cols-1 gap-8">
      {/* Top Section: Stock, Reports & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Stock Count + Reports */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-8">
                 <Card className="sm:col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Contas no Estoque</CardTitle>
                      <Warehouse className="h-4 w-4 text-green-500 animate-pulse drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                    </CardHeader>
                    <CardContent>
                      {isLoadingAccounts ? (
                        <Skeleton className="h-8 w-24" />
                      ) : (
                        <div className="text-4xl font-bold">{stockCount}</div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Total de contas disponíveis para uso.
                      </p>
                    </CardContent>
                  </Card>
                  {/* Reports Component now takes more space */}
                  <div className="sm:col-span-2">
                     <Relatorios />
                  </div>
            </div>
        </div>

        {/* Right Column: Activity Logs */}
        <div className="lg:col-span-1">
          <Logs />
        </div>
      </div>
    </div>
  );
}
