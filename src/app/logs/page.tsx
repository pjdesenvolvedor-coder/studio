import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History } from "lucide-react";

export default function Logs() {
  return (
    <Card>
        <CardHeader className="flex flex-row items-center gap-4">
            <History className="w-8 h-8 text-muted-foreground" />
            <CardTitle>Logs de Atividade</CardTitle>
        </CardHeader>
        <CardContent>
             <div className="text-center py-8">
                <p className="text-muted-foreground">Aqui você verá o histórico de retiradas do estoque.</p>
                <p className="text-sm text-muted-foreground mt-2">(Funcionalidade em desenvolvimento)</p>
             </div>
        </CardContent>
    </Card>
  );
}
