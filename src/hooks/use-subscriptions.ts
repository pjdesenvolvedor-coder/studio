"use client";

import { useState, useEffect, useCallback } from 'react';
import { type Subscription } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = 'subscriptions';

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedItems = localStorage.getItem(STORAGE_KEY);
      if (storedItems) {
        setSubscriptions(JSON.parse(storedItems));
      }
    } catch (error) {
      console.error("Falha ao carregar assinaturas do armazenamento local", error);
      setSubscriptions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveSubscriptions = useCallback((newSubscriptions: Subscription[]) => {
    try {
      setSubscriptions(newSubscriptions);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSubscriptions));
    } catch (error) {
      console.error("Falha ao salvar assinaturas no armazenamento local", error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as assinaturas.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const addSubscription = useCallback((subscription: Omit<Subscription, 'id'>) => {
    const newSubscription = { ...subscription, id: crypto.randomUUID() };
    const newSubscriptions = [...subscriptions, newSubscription].sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());
    saveSubscriptions(newSubscriptions);
    toast({
      title: "Sucesso",
      description: `Assinatura "${newSubscription.name}" adicionada.`,
    });
  }, [subscriptions, saveSubscriptions, toast]);

  const removeSubscription = useCallback((id: string) => {
    const subscriptionToRemove = subscriptions.find(sub => sub.id === id);
    const updatedSubscriptions = subscriptions.filter(sub => sub.id !== id);
    saveSubscriptions(updatedSubscriptions);
    if(subscriptionToRemove) {
      toast({
        title: "Sucesso",
        description: `Assinatura "${subscriptionToRemove.name}" removida.`,
      });
    }
  }, [subscriptions, saveSubscriptions, toast]);

  return { subscriptions, addSubscription, removeSubscription, isLoading };
}
