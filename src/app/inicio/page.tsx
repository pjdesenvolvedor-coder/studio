
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Warehouse } from "lucide-react";
import Logs from "@/app/logs/page";

type InicioProps = {
    stockCount: number;
    isLoading: boolean;
}

export default function Inicio({ stockCount, isLoading }: InicioProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Contas no Estoque</CardTitle>
          <Warehouse className="h-4 w-4 text-green-500 animate-pulse drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-24" />
          ) : (
             <div className="text-4xl font-bold">{stockCount}</div>
          )}
          <p className="text-xs text-muted-foreground">
            Total de contas disponíveis para uso.
          </p>
        </CardContent>
      </Card>
      
      <div className="md:col-span-1 xl:col-span-2">
        <Logs />
      </div>
    </div>
  );
}
