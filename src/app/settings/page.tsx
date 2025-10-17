"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";

export default function Configuracoes() {
  // Mock data for products
  const [products, setProducts] = useState([
    { id: '1', name: 'Parafuso 5/16' },
    { id: '2', name: 'Arruela 3/8' },
    { id: '3', name: 'Porca M12' },
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Produtos</CardTitle>
        <CardDescription>
          Adicione ou remova os produtos que podem ser controlados no estoque.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Adicionar Novo Produto</h3>
            <div className="flex items-end gap-4">
              <div className="flex-grow space-y-2">
                <Label htmlFor="new-product-name">Nome do Produto</Label>
                <Input id="new-product-name" placeholder="Ex: Parafuso Sextavado 1/4" />
              </div>
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar
              </Button>
            </div>
        </div>
        <div className="space-y-4">
            <h3 className="text-lg font-medium">Produtos Existentes</h3>
            <ul className="space-y-2">
                {products.map(product => (
                    <li key={product.id} className="flex items-center justify-between p-3 border rounded-md">
                        <span className="font-semibold">{product.name}</span>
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
