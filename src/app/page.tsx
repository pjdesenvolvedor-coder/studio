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
  ArrowDownUp,
  Pencil,
  History,
  Warehouse,
  Settings,
} from "lucide-react";

import Estoque from '@/app/estoque/page';
import Retirar from '@/app/retirar/page';
import Modificar from '@/app/modificar/page';
import Logs from '@/app/logs/page';
import Configuracoes from '@/app/settings/page';


export default function Home() {
  const [activePage, setActivePage] = useState('estoque');

  const renderPage = () => {
    switch (activePage) {
      case 'estoque':
        return <Estoque />;
      case 'retirar':
        return <Retirar />;
      case 'modificar':
        return <Modificar />;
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
      case 'retirar':
        return 'Retirar Item';
      case 'modificar':
        return 'Modificar Item';
      case 'logs':
        return 'Logs de Retirada';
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
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('retirar')} isActive={activePage === 'retirar'}>
                <ArrowDownUp />
                Retirar
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActivePage('modificar')} isActive={activePage === 'modificar'}>
                <Pencil />
                Modificar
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
