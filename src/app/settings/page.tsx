"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

type Service = {
  id: string;
  name: string;
};

export default function Configuracoes() {
  const [newServiceName, setNewServiceName] = useState("");
  const firestore = useFirestore();
  const { toast } = useToast();

  const servicesRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "services");
  }, [firestore]);

  const { data: services, isLoading } = useCollection<Service>(servicesRef);

  const handleAddService = () => {
    if (!newServiceName.trim()) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "O nome do serviço não pode estar vazio.",
      });
      return;
    }
    if (servicesRef) {
      addDocumentNonBlocking(servicesRef, { name: newServiceName });
      setNewServiceName("");
      toast({
        title: "Sucesso!",
        description: "Serviço adicionado.",
      });
    }
  };

  const handleDeleteService = (serviceId: string) => {
    if (firestore) {
      const serviceDocRef = doc(firestore, "services", serviceId);
      deleteDocumentNonBlocking(serviceDocRef);
      toast({
        title: "Sucesso!",
        description: "Serviço removido.",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Serviços</CardTitle>
        <CardDescription>
          Adicione ou remova os serviços de streaming que você deseja gerenciar.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Adicionar Novo Serviço</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div className="space-y-2">
                <Label htmlFor="new-service-name">Nome do Serviço</Label>
                <Input 
                  id="new-service-name" 
                  placeholder="Ex: Netflix" 
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                />
              </div>
              <Button className="md:w-fit" onClick={handleAddService}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar
              </Button>
            </div>
        </div>
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Serviços Existentes</h3>
            {isLoading && <p>Carregando serviços...</p>}
            <ul className="space-y-2">
                {services?.map(service => (
                    <li key={service.id} className="flex items-center justify-between p-3 border rounded-md">
                        <div>
                          <span className="font-semibold">{service.name}</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteService(service.id)}>
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                    </li>
                ))}
                 {!isLoading && services?.length === 0 && (
                    <p className="text-sm text-muted-foreground">Nenhum serviço cadastrado.</p>
                 )}
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
