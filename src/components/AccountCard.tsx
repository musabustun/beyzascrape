'use client'

import { removeAccount } from '@/app/actions/account'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Trash2, TrendingDown, TrendingUp } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type AccountCardProps = {
  account: {
    id: string
    username: string
    fullName: string | null
    profilePicUrl: string | null
    latestStats: {
      followersCount: number
      followingCount: number
    }
    previousStats: {
      followersCount: number
      followingCount: number
    } | null
  }
}

export function AccountCard({ account }: AccountCardProps) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const diffFollowers = account.previousStats
    ? account.latestStats.followersCount - account.previousStats.followersCount
    : 0

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('Bu hesabı silmek istediğinize emin misiniz?')) return

    setDeleting(true)
    const result = await removeAccount(account.id)
    if (result.error) {
      toast.error(result.error)
      setDeleting(false)
    } else {
      toast.success('Hesap silindi')
      router.refresh()
    }
  }

  return (
    <div className="relative group">
      <Link href={`/account/${account.username}`}>
        <Card className="hover:border-primary/50 transition-colors cursor-pointer pt-6 h-full">
          <CardContent className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
              {account.profilePicUrl ? (
                <Image
                  src={account.profilePicUrl}
                  alt={account.username}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">
                  {account.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex flex-col flex-grow truncate">
              <span className="font-semibold truncate">@{account.username}</span>
              <span className="text-sm text-gray-500 truncate">{account.fullName || 'İsimsiz'}</span>

              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm font-medium">
                  {new Intl.NumberFormat('en-US').format(account.latestStats.followersCount)} Takipçi
                </span>

                {diffFollowers !== 0 && (
                  <span className={`text-xs flex items-center ${diffFollowers > 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {diffFollowers > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {Math.abs(diffFollowers)}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>

      <Button
        variant="destructive"
        size="icon"
        className="absolute -top-3 -right-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={handleDelete}
        disabled={deleting}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  )
}
