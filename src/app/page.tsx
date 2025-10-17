"use client";

import React, { useState } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  SidebarMenuBadge,
} from "@/components/ui/sidebar";
import {
  LayoutGrid,
  History,
  Warehouse,
  Settings,
  Wrench
} from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

import Estoque from '@/app/estoque/page';
import Gerenciar from '@/app/gerenciar/page';
import Logs from '@/app/logs/page';
import Configuracoes from '@/app/settings/page';

type StockAccount = {
  id: string;
}

export default function Home() {
  const [activePage, setActivePage] = useState('estoque');

  const firestore = useFirestore();
  const accountsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "accounts");
  }, [firestore]);
  const { data: stockAccounts, isLoading: isLoadingAccounts } = useCollection<StockAccount>(accountsRef);

  const renderPage = () => {
    switch (activePage) {
      case 'estoque':
        return <Estoque />;
      case 'gerenciar':
        return <Gerenciar />;
      case 'logs':
        return <Logs />;
      case 'settings':
        return <Configuracoes />;
      default:
        return (
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-4">Bem-vindo!</h2>
            <p className="text-muted-foreground">Selecione uma opção no menu lateral para começar.</p>
          </div>
        );
    }
  };

  const getPageTitle = () => {
    switch (activePage) {
      case 'estoque':
        return 'Visualizar Estoque';
      case 'gerenciar':
        return 'Gerenciar Contas';
      case 'logs':
        return 'Logs de Atividade';
      case 'settings':
        return 'Configurações';
      default:
        return 'Controle de Estoque';
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Warehouse className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold text-primary font-headline tracking-tight">
              Estoque App
            </h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('estoque')} isActive={activePage === 'estoque'}>
                <LayoutGrid />
                Visualizar estoque
              </SidebarMenuButton>
              {!isLoadingAccounts && stockAccounts && stockAccounts.length > 0 && (
                 <SidebarMenuBadge className="animate-pulse">
                    {stockAccounts.length}
                </SidebarMenuBadge>
              )}
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('gerenciar')} isActive={activePage === 'gerenciar'}>
                <Wrench />
                Gerenciar Contas
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('logs')} isActive={activePage === 'logs'}>
                <History />
                Logs
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('settings')} isActive={activePage === 'settings'}>
                <Settings />
                Configurações
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline tracking-tight">
                  {getPageTitle()}
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderPage()}
        </main>

        <footer className="py-4 border-t mt-auto">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Estoque App. Todos os direitos reservados.</p>
          </div>
        </footer>
      </SidebarInset>
    </div>
  );
}
