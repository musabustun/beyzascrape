import prisma from "@/lib/prisma";
import { AddAccountModal } from "@/components/AddAccountModal";
import Image from "next/image";
import Link from "next/link";
import { TrendingUp, TrendingDown, Users, UserPlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const accounts = await prisma.account.findMany({
    include: {
      statistics: {
        orderBy: { createdAt: "desc" },
        take: 2,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="container mx-auto p-4 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between w-full items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Beyzascrape Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Instagram hesaplarının takipçi değişimlerini analiz et!
          </p>
        </div>
        <AddAccountModal />
      </div>

      {accounts.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2">
          <CardContent className="pt-6">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Henüz hesap eklenmemiş</h3>
            <p className="text-gray-500 mt-1 max-w-sm mb-6">
              Sağ üst köşedeki "Hesap Ekle" butonuna basarak ilk Instagram hesabını takibe al.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => {
            const latestStat = account.statistics[0];
            const previousStat = account.statistics[1];

            const followerDiff = latestStat && previousStat 
              ? latestStat.followersCount - previousStat.followersCount 
              : 0;

            return (
              <Card key={account.id} className="overflow-hidden hover:shadow-md transition-all">
                <CardContent className="p-0">
                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 relative">
                        {account.profilePicUrl ? (
                          <Image
                            src={account.profilePicUrl}
                            alt={account.username}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl font-medium text-gray-400">
                            {account.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="overflow-hidden">
                        <h3 className="font-bold text-lg truncate">@{account.username}</h3>
                        <p className="text-sm text-gray-500 truncate">{account.fullName || 'İsimsiz Profile'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <p className="text-xs text-gray-500 font-medium mb-1 tracking-wider uppercase">Takipçi</p>
                        <p className="text-xl font-bold">
                          {latestStat ? new Intl.NumberFormat('tr-TR').format(latestStat.followersCount) : '-'}
                        </p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <p className="text-xs text-gray-500 font-medium mb-1 tracking-wider uppercase">Takip Ettiği</p>
                        <p className="text-xl font-bold">
                           {latestStat ? new Intl.NumberFormat('tr-TR').format(latestStat.followingCount) : '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t bg-gray-50/50 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       {followerDiff !== 0 ? (
                         <div className={`flex items-center text-sm font-medium ${followerDiff > 0 ? "text-green-600" : "text-red-600"}`}>
                           {followerDiff > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                           {followerDiff > 0 ? "+" : ""}{new Intl.NumberFormat('tr-TR').format(followerDiff)} (Son güncelleme)
                         </div>
                       ) : (
                         <span className="text-sm text-gray-500 font-medium whitespace-nowrap">
                           Yeni Eklendi
                         </span>
                       )}
                    </div>
                    
                    <Link href={`/account/${account.username}`}>
                      <Button variant="secondary" size="sm" className="font-medium text-xs">
                        Grafiği Gör
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
