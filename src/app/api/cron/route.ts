import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { fetchInstagramProfile } from '@/lib/apify'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    // Basic auth check for Vercel Cron
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accounts = await prisma.account.findMany()

    for (const account of accounts) {
      try {
        const profile = await fetchInstagramProfile(account.username)

        await prisma.statistic.create({
          data: {
            accountId: account.id,
            followersCount: profile.followersCount,
            followingCount: profile.followingCount,
          }
        })

        // Opsiyonel: Profil resmi veya isim güncellendiyse ana tabloyu da güncelle
        await prisma.account.update({
          where: { id: account.id },
          data: {
            fullName: profile.fullName,
            profilePicUrl: profile.profilePicUrl,
          }
        })
      } catch (err: any) {
        console.error(`Failed to update statistics for ${account.username}:`, err.message)
      }
    }

    return NextResponse.json({ success: true, message: 'Tüm hesaplar başarıyla güncellendi.' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
