import { StatCard } from "@/components/ui/stat-card";
import { User as UserIcon, Star } from "lucide-react";
import { useLoaderData } from "react-router-dom";
import type { User } from "@/types/user";

export default function Dashboard() {
  const user = useLoaderData() as User;
    return (
    <>
      <h1 className="text-2xl font-bold">Bonjour, {user?.email}</h1>
      <p className="text-sm text-muted-foreground">
        Voici l'activité de vos établissements aujourd'hui.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={<UserIcon />} label="Nombre de clients" value={10000} />
        <StatCard icon={<Star/>} label="Note globale" value={4.8} />
      </div>
    </>
  )
}