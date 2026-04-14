'use server'

import prisma from '@/lib/prisma'
import { fetchInstagramProfile } from '@/lib/apify'
import { revalidatePath } from 'next/cache'

export async function addAccount(username: string) {
  try {
    const cleanUsername = username.replace('@', '').trim().toLowerCase()

    if (!cleanUsername) return { error: 'Kullanıcı adı gerekli.' }

    // Check if exists
    const existing = await prisma.account.findUnique({
      where: { username: cleanUsername }
    })

    if (existing) {
      return { error: 'Bu hesap zaten takip ediliyor.' }
    }

    // Fetch from Apify
    const profile = await fetchInstagramProfile(cleanUsername)

    // Save to DB
    await prisma.account.create({
      data: {
        username: profile.username,
        fullName: profile.fullName,
        profilePicUrl: profile.profilePicUrl,
        statistics: {
          create: {
            followersCount: profile.followersCount,
            followingCount: profile.followingCount,
          }
        }
      }
    })

    revalidatePath('/')
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Hesap eklenirken bir hata oluştu.' }
  }
}

export async function removeAccount(id: string) {
  try {
    await prisma.account.delete({
      where: { id }
    })
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    return { error: 'Hesap silinirken bir hata oluştu.' }
  }
}
