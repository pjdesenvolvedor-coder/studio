"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";

export default function Configuracoes() {
  // Mock data for streaming services
  const [services, setServices] = useState([
    { id: '1', name: 'Netflix' },
    { id: '2', name: 'Amazon Prime Video' },
    { id: '3', name: 'Disney+' },
  ]);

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
                <Input id="new-service-name" placeholder="Ex: Spotify" />
              </div>
              <Button className="md:w-fit">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar
              </Button>
            </div>
        </div>
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Serviços Existentes</h3>
            <ul className="space-y-2">
                {services.map(service => (
                    <li key={service.id} className="flex items-center justify-between p-3 border rounded-md">
                        <div>
                          <span className="font-semibold">{service.name}</span>
                        </div>
                        <Button variant="ghost" size="icon">
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                    </li>
                ))}
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
