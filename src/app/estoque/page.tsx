"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Estoque() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [items, setItems] = useState([{ productId: '', quantity: 1 }]);

  // Mock data for products, assuming they would be fetched from a database
  const [products] = useState([
    { id: '1', name: 'Parafuso 5/16' },
    { id: '2', name: 'Arruela 3/8' },
    { id: '3', name: 'Porca M12' },
  ]);

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };
  
  const handleItemChange = (index: number, field: string, value: string | number) => {
    const newItems = [...items];
    if (field === 'productId') {
      newItems[index].productId = value as string;
    } else {
      newItems[index].quantity = Number(value);
    }
    setItems(newItems);
  };


  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Itens no Estoque</h2>
        <Button onClick={() => setIsDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Item
        </Button>
      </div>
      
      {/* Placeholder for stock items list */}
      <div className="border rounded-lg p-8 text-center">
        <p className="text-muted-foreground">Nenhum item no estoque ainda. Adicione um para começar.</p>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Adicionar Novo Item ao Estoque</DialogTitle>
            <DialogDescription>
              Preencha os dados para adicionar um novo item.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                E-mail
              </Label>
              <Input id="email" type="email" placeholder="email@exemplo.com" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">
                Senha
              </Label>
              <Input id="password" type="password" placeholder="********" className="col-span-3" />
            </div>
            
            <div className="space-y-4">
              <Label>Itens</Label>
              {items.map((item, index) => (
                <div key={index} className="flex items-end gap-2">
                  <div className="grid gap-2 flex-grow">
                     <Label htmlFor={`product-${index}`} className="sr-only">Produto</Label>
                     <Select
                        value={item.productId}
                        onValueChange={(value) => handleItemChange(index, 'productId', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um produto" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  </div>
                   <div className="grid gap-2">
                     <Label htmlFor={`quantity-${index}`} className="sr-only">Quantidade</Label>
                     <Input
                        id={`quantity-${index}`}
                        type="number"
                        placeholder="Qtd"
                        className="w-20"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        min="1"
                      />
                   </div>
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)} disabled={items.length <= 1}>
                      <Trash2 className="h-4 w-4 text-destructive"/>
                  </Button>
                </div>
              ))}
            </div>

            <Button variant="outline" onClick={handleAddItem}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar outro item
            </Button>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button type="submit">Adicionar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
