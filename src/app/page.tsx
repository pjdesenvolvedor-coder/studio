"use client";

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
} from "lucide-react";

export default function Home() {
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
              <SidebarMenuButton href="#" isActive>
                <LayoutGrid />
                Visualizar estoque
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="#">
                <ArrowDownUp />
                Retirar
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="#">
                <Pencil />
                Modificar
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton href="#">
                <History />
                Logs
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
                  Controle de Estoque
                </h1>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* O conteúdo da página selecionada no menu aparecerá aqui */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-4">Bem-vindo!</h2>
            <p className="text-muted-foreground">Selecione uma opção no menu lateral para começar.</p>
          </div>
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
