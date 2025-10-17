"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import AddSubscriptionForm from "@/components/add-subscription-form";
import SubscriptionList from "@/components/subscription-list";
import { useSubscriptions } from "@/hooks/use-subscriptions";

export default function Home() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { subscriptions, addSubscription, removeSubscription, isLoading } = useSubscriptions();

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline tracking-tight">
                Controle de Assinaturas
              </h1>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Adicionar Assinatura
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <SubscriptionList
            subscriptions={subscriptions}
            onRemove={removeSubscription}
            isLoading={isLoading}
          />
        </main>

        <footer className="py-4 border-t">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Controle de Assinaturas. Todos os direitos reservados.</p>
          </div>
        </footer>
      </div>
      <AddSubscriptionForm
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={addSubscription}
      />
    </>
  );
}
