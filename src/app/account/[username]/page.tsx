import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { AccountChart } from '@/components/AccountChart'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

type PageProps = {
  params: {
    username: string
  }
}

export default async function AccountDetailPage({ params }: PageProps) {
  const account = await prisma.account.findUnique({
    where: { username: params.username },
    include: {
      statistics: {
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!account) {
    notFound()
  }

  // Get the two most recent stats for calculating daily change
  const recentStats = account.statistics.slice(-2)
  const latestStat = recentStats[recentStats.length - 1]
  const previousStat = recentStats.length > 1 ? recentStats[recentStats.length - 2] : null

  const followerDiff = previousStat && latestStat
    ? latestStat.followersCount - previousStat.followersCount
    : 0

  return (
    <main className="container mx-auto p-4 max-w-5xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Hesap Detayı</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <Card className="col-span-1 md:col-span-4">
          <CardContent className="flex flex-col items-center gap-6 pt-6 sm:flex-row">
            <div className="relative flex-shrink-0 w-24 h-24 overflow-hidden bg-gray-100 rounded-full">
              {account.profilePicUrl ? (
                <Image
                  src={account.profilePicUrl}
                  alt={account.username}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full text-2xl font-medium text-gray-400">
                  {account.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center flex-grow text-center sm:items-start sm:text-left">
              <h2 className="text-2xl font-bold">@{account.username}</h2>
              <p className="text-gray-500">{account.fullName || 'İsimsiz'}</p>

              <a
                href={`https://instagram.com/${account.username}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center mt-1 text-sm text-blue-500 hover:underline"
              >
                Instagram'da Gör <ArrowUpRight className="w-3 h-3 ml-1" />
              </a>
            </div>

            {latestStat && (
              <div className="grid grid-cols-2 gap-8 p-4 text-center rounded-lg bg-muted/50">
                <div>
                  <p className="mb-1 text-sm text-gray-500">Takipçi</p>
                  <p className="text-2xl font-bold">
                    {new Intl.NumberFormat('tr-TR').format(latestStat.followersCount)}
                  </p>
                  {followerDiff !== 0 && (
                    <p className={`text-sm flex items-center justify-center mt-1 ${followerDiff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {followerDiff > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                      {Math.abs(followerDiff)} (Değişim)
                    </p>
                  )}
                </div>
                <div>
                  <p className="mb-1 text-sm text-gray-500">Takip Edilen</p>
                  <p className="text-2xl font-bold">
                    {new Intl.NumberFormat('tr-TR').format(latestStat.followingCount)}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {account.statistics.length > 0 ? (
          <AccountChart data={account.statistics} />
        ) : (
          <Card className="col-span-1 md:col-span-4">
            <CardContent className="py-12 text-center text-gray-500">
              Henüz istatistik verisi bulunmuyor.
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
