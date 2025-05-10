
import React from 'react';
import { NavLink } from "react-router-dom";
import {
  Package,
  Users,
  ClipboardList,
  FileText,
  CreditCard,
  Home,
  Database,
  LineChart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

type SidebarProps = React.HTMLAttributes<HTMLDivElement>;

export function Sidebar({ className, ...props }: SidebarProps) {
  const { user, signOut } = useAuth();

  return (
    <div className={cn("pb-12 h-full", className)} {...props}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            BENEVIS
          </h2>
          <div className="space-y-1">
            {user?.email && (
              <div className="px-4 text-sm text-gray-500">
                Logado como: {user.email}
              </div>
            )}
            <button
              onClick={() => signOut()}
              className="group flex w-full items-center space-x-2 rounded-md px-3 py-2 text-left text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            >
              <span>Sair</span>
            </button>
          </div>
        </div>
        
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            Módulos
          </h2>
          <div className="space-y-1">
            <NavLink
              to="/"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <Home className="h-4 w-4" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/produtos"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <Package className="h-4 w-4" />
              <span>Produtos</span>
            </NavLink>

            <NavLink
              to="/clientes"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <Users className="h-4 w-4" />
              <span>Clientes</span>
            </NavLink>

            <NavLink
              to="/pedidos"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <ClipboardList className="h-4 w-4" />
              <span>Pedidos</span>
            </NavLink>

            <NavLink
              to="/orcamentos"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <FileText className="h-4 w-4" />
              <span>Orçamentos</span>
            </NavLink>

            <NavLink
              to="/vendas"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <LineChart className="h-4 w-4" />
              <span>Vendas</span>
            </NavLink>

            <NavLink
              to="/contas"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <CreditCard className="h-4 w-4" />
              <span>Contas</span>
            </NavLink>

            {/* Separator to distinguish the backup option */}
            <div className="my-2 border-t border-gray-200"></div>
            
            <NavLink
              to="/backup"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-gray-500 transition-all hover:text-gray-900",
                  isActive ? "bg-gray-100 text-gray-900" : "text-gray-500"
                )
              }
            >
              <Database className="h-4 w-4" />
              <span>Backup e Restauração</span>
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}
