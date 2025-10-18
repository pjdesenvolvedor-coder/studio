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
} from "@/components/ui/sidebar";
import {
  LayoutGrid,
  Settings,
  Wrench,
  HomeIcon,
  Warehouse,
} from "lucide-react";

import Estoque from '@/app/estoque/page';
import Gerenciar from '@/app/gerenciar/page';
import Configuracoes from '@/app/settings/page';
import Inicio from '@/app/inicio/page';


export default function Home() {
  const [activePage, setActivePage] = useState('inicio');

  const renderPage = () => {
    switch (activePage) {
      case 'inicio':
        return <Inicio />;
      case 'estoque':
        return <Estoque />;
      case 'gerenciar':
        return <Gerenciar />;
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
      case 'inicio':
        return 'Início';
      case 'estoque':
        return 'Visualizar Estoque';
      case 'gerenciar':
        return 'Gerenciar Contas';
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
              <SidebarMenuButton onClick={() => setActivePage('inicio')} isActive={activePage === 'inicio'}>
                <HomeIcon />
                Início
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('estoque')} isActive={activePage === 'estoque'}>
                <LayoutGrid />
                Visualizar estoque
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('gerenciar')} isActive={activePage === 'gerenciar'}>
                <Wrench />
                Gerenciar Contas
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
          <div className="flex items-center justify-between h-16 px-8">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline tracking-tight">
                  {getPageTitle()}
                </h1>
              </div>
          </div>
        </header>

        <div className="flex justify-center">
            <main className="flex-grow p-8 max-w-7xl">
                {renderPage()}
            </main>
        </div>

        <footer className="py-4 border-t mt-auto">
          <div className="px-8 text-center text-sm text-muted-foreground">
            <p>Feito com <span className="text-red-500 animate-pulse drop-shadow-[0_0_3px_rgba(239,68,68,0.8)]">❤️</span> por PjDev.</p>
          </div>
        </footer>
      </SidebarInset>
    </div>
  );
}
