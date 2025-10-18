
"use client";

import React, { useState, useEffect } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutGrid,
  Settings,
  Wrench,
  HomeIcon,
  Briefcase,
  Lock,
  LogOut,
} from "lucide-react";

import Estoque from '@/app/estoque/page';
import Gerenciar from '@/app/gerenciar/page';
import Configuracoes from '@/app/settings/page';
import Inicio from '@/app/inicio/page';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

type AppSettings = {
  password?: string;
};

function LoginPage({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [passwordInput, setPasswordInput] = useState('');
  const { toast } = useToast();
  const firestore = useFirestore();

  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, "settings", "app-config");
  }, [firestore]);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsRef) {
      toast({
        variant: "destructive",
        title: "Erro de Configuração",
        description: "Não foi possível conectar ao banco de dados.",
      });
      return;
    }
    
    try {
      const docSnap = await getDoc(settingsRef);
      const appSettings = docSnap.data() as AppSettings;
      const storedPassword = appSettings?.password || 'sabioselvagem'; // Fallback to default

      if (passwordInput === storedPassword) {
        onLoginSuccess();
      } else {
        toast({
          variant: "destructive",
          title: "Senha Incorreta",
          description: "A senha que você inseriu não está correta. Tente novamente.",
        });
        setPasswordInput('');
      }
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Erro ao Logar",
        description: "Não foi possível verificar a senha. Tente novamente.",
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm mx-4">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
            <Lock className="w-6 h-6" />
            Acesso Restrito
          </CardTitle>
          <CardDescription>
            Insira a senha para acessar o sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Input
                id="password"
                type="password"
                placeholder="********"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
                className="text-center text-lg"
              />
            </div>
            <Button type="submit" className="w-full">
              Entrar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function MainApp() {
  const [activePage, setActivePage] = useState('inicio');
  const { toast } = useToast();

  const handleLogout = () => {
    sessionStorage.removeItem('isAuthenticated');
    window.location.reload(); // Reload to force the login screen
    toast({
      title: "Sessão Encerrada",
      description: "Você saiu do sistema.",
    });
  };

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
        return 'PJ Empreendimentos Estoque';
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold text-primary font-headline tracking-tight">
              PJ Empreendimentos Estoque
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
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleLogout}>
                <LogOut />
                Sair
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <div className="flex flex-col flex-1">
        <header className="sticky top-0 z-10 bg-background border-b backdrop-blur-sm">
          <div className="flex items-center justify-between h-16 px-4 sm:px-8">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline tracking-tight">
                  {getPageTitle()}
                </h1>
              </div>
              <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {renderPage()}
        </main>

        <footer className="py-4 border-t mt-auto">
          <div className="px-8 text-center text-sm text-muted-foreground">
            <p>Feito com <span className="text-red-500 animate-pulse drop-shadow-[0_0_3px_rgba(239,68,68,0.8)]">❤️</span> por PjDev.</p>
          </div>
        </footer>
      </div>
    </div>
  )
}


export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // This effect runs only on the client
    setIsClient(true);
    if (sessionStorage.getItem('isAuthenticated') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLoginSuccess = () => {
    sessionStorage.setItem('isAuthenticated', 'true');
    setIsAuthenticated(true);
  };
  
  if (!isClient) {
    // Render nothing on the server to avoid hydration mismatch
    return null;
  }

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return <MainApp />;
}
