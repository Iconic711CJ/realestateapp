import { supabase } from './supabase'

// Get public URL for a storage path
export function getStorageUrl(bucket: string, path: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
}

// Upload file to Supabase Storage
export async function uploadFile(
    bucket: string,
    path: string,
    file: File,
    options?: { upsert?: boolean }
): Promise<{ url: string; storagePath: string }> {
    const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
            cacheControl: '3600',
            upsert: options?.upsert ?? false,
        })

    if (error) throw error

    const url = getStorageUrl(bucket, data.path)
    return { url, storagePath: data.path }
}

// Delete file from storage
export async function deleteFile(bucket: string, paths: string[]): Promise<void> {
    const { error } = await supabase.storage.from(bucket).remove(paths)
    if (error) throw error
}

// Upload property media
export async function uploadPropertyMedia(
    sellerId: string,
    propertyId: string,
    file: File,
    type: 'image' | 'video' | 'floor_plan' = 'image'
): Promise<{ url: string; storagePath: string }> {
    const ext = file.name.split('.').pop()
    const timestamp = Date.now()
    const prefix = type === 'video' ? 'video' : type === 'floor_plan' ? 'floorplan' : 'img'
    const path = `${sellerId}/${propertyId}/${prefix}_${timestamp}.${ext}`
    return uploadFile('property-media', path, file)
}

// Upload avatar
export async function uploadAvatar(userId: string, file: File): Promise<string> {
    const ext = file.name.split('.').pop()
    const path = `${userId}/avatar.${ext}`
    const { url } = await uploadFile('avatars', path, file, { upsert: true })
    return url
}
