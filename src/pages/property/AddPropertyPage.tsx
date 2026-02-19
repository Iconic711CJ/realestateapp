import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
    Building2, MapPin, ListPlus, ImagePlus,
    ChevronRight, ChevronLeft, Check, Loader2,
    Trash2
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'react-hot-toast'
import { cn } from '@/lib/utils'

const propertySchema = z.object({
    title: z.string().min(10, 'Title must be at least 10 characters'),
    description: z.string().min(20, 'Description must be at least 20 characters'),
    price: z.number().min(1, 'Price must be greater than 0'),
    property_type: z.enum(['apartment', 'house', 'villa', 'land', 'commercial', 'office', 'warehouse', 'farm', 'townhouse', 'studio']),
    listing_type: z.enum(['sale', 'rent']),
    address: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    country: z.string().min(2, 'Country is required'),
    bedrooms: z.number().optional().nullable(),
    bathrooms: z.number().optional().nullable(),
    area_sqft: z.number().optional().nullable(),
    amenities: z.array(z.string()).default([]),
})

type PropertyFormValues = z.infer<typeof propertySchema>

export default function AddPropertyPage() {
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [images, setImages] = useState<File[]>([])
    const [previews, setPreviews] = useState<string[]>([])
    const { profile } = useAuthStore()
    const navigate = useNavigate()

    const form = useForm<PropertyFormValues>({
        resolver: zodResolver(propertySchema),
        defaultValues: {
            country: 'United States',
            amenities: [],
            property_type: 'apartment',
            listing_type: 'sale'
        }
    })

    const nextStep = () => setStep(s => s + 1)
    const prevStep = () => setStep(s => s - 1)

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files)
            setImages(prev => [...prev, ...newFiles])

            const newPreviews = newFiles.map(file => URL.createObjectURL(file))
            setPreviews(prev => [...prev, ...newPreviews])
        }
    }

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index))
        setPreviews(prev => prev.filter((_, i) => i !== index))
    }

    const onSubmit = async (values: PropertyFormValues) => {
        if (!profile) {
            toast.error('You must be logged in to list a property')
            return
        }

        if (images.length === 0) {
            toast.error('Please upload at least one image')
            setStep(4)
            return
        }

        try {
            setIsSubmitting(true)

            // 1. Insert Property
            const { data: property, error: propError } = await supabase
                .from('properties')
                .insert({
                    ...values,
                    seller_id: profile.id,
                    status: 'pending_review',
                })
                .select()
                .single()

            if (propError) throw propError

            // 2. Upload Images
            const uploadPromises = images.map(async (file, index) => {
                const fileExt = file.name.split('.').pop()
                const fileName = `${property.id}/${Math.random()}.${fileExt}`
                const filePath = `property-images/${fileName}`

                const { error: uploadError } = await supabase.storage
                    .from('properties')
                    .upload(filePath, file)

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage
                    .from('properties')
                    .getPublicUrl(filePath)

                return {
                    property_id: property.id,
                    url: publicUrl,
                    storage_path: filePath,
                    is_cover: index === 0,
                    media_type: 'image',
                    sort_order: index
                }
            })

            const mediaItems = await Promise.all(uploadPromises)

            // 3. Insert Media URLs
            const { error: mediaError } = await supabase
                .from('property_media')
                .insert(mediaItems)

            if (mediaError) throw mediaError

            // 4. Update cover_image_url for property
            await supabase
                .from('properties')
                .update({ cover_image_url: mediaItems[0].url })
                .eq('id', property.id)

            toast.success('Property listed successfully! It will be reviewed soon.')
            navigate('/seller/my-listings')
        } catch (error: any) {
            toast.error(error.message || 'Something went wrong')
            console.error(error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="mx-auto max-w-2xl px-4 pb-20 pt-4 animate-fade-in">
            {/* Progress Header */}
            <div className="mb-8 flex items-center justify-between">
                {[
                    { label: 'Basic', icon: Building2 },
                    { label: 'Location', icon: MapPin },
                    { label: 'Details', icon: ListPlus },
                    { label: 'Media', icon: ImagePlus },
                ].map((s, i) => (
                    <div key={s.label} className="flex flex-col items-center gap-2">
                        <div
                            className={cn(
                                "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                                step > i + 1 ? "bg-indigo-600 border-indigo-600 text-white" :
                                    step === i + 1 ? "border-indigo-600 text-indigo-600 shadow-sm" :
                                        "border-zinc-200 text-zinc-400"
                            )}
                        >
                            {step > i + 1 ? <Check className="h-5 w-5" /> : <s.icon className="h-4 w-4" />}
                        </div>
                        <span className={cn("text-[10px] font-bold uppercase tracking-wider", step >= i + 1 ? "text-indigo-600" : "text-zinc-400")}>
                            {s.label}
                        </span>
                    </div>
                ))}
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 rounded-3xl border border-zinc-100 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
                {step === 1 && (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold">Basic Information</h1>
                            <p className="text-sm text-zinc-500">Let's start with the core details of your property.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Property Title</Label>
                                <Input
                                    id="title"
                                    placeholder="e.g. Modern Apartment with Ocean View"
                                    {...form.register('title')}
                                />
                                {form.formState.errors.title && <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Listing Type</Label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            type="button"
                                            variant={form.watch('listing_type') === 'sale' ? 'default' : 'outline'}
                                            className="rounded-xl h-10"
                                            onClick={() => form.setValue('listing_type', 'sale')}
                                        >
                                            For Sale
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={form.watch('listing_type') === 'rent' ? 'default' : 'outline'}
                                            className="rounded-xl h-10"
                                            onClick={() => form.setValue('listing_type', 'rent')}
                                        >
                                            For Rent
                                        </Button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="price">Price ($)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        {...form.register('price', { valueAsNumber: true })}
                                    />
                                    {form.formState.errors.price && <p className="text-xs text-red-500">{form.formState.errors.price.message}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Property Type</Label>
                                <select
                                    className="w-full rounded-xl border border-zinc-200 bg-white h-11 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    {...form.register('property_type')}
                                >
                                    <option value="apartment">Apartment</option>
                                    <option value="house">House</option>
                                    <option value="villa">Villa</option>
                                    <option value="studio">Studio</option>
                                    <option value="office">Office</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold">Location</h1>
                            <p className="text-sm text-zinc-500">Where is your property located?</p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="address">Full Address</Label>
                                <Input id="address" {...form.register('address')} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input id="city" {...form.register('city')} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="country">Country</Label>
                                    <Input id="country" {...form.register('country')} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold">Details & Amenities</h1>
                            <p className="text-sm text-zinc-500">Provide more specifics about the space.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bedrooms">Bedrooms</Label>
                                    <Input id="bedrooms" type="number" {...form.register('bedrooms', { valueAsNumber: true })} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bathrooms">Bathrooms</Label>
                                    <Input id="bathrooms" type="number" {...form.register('bathrooms', { valueAsNumber: true })} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="area_sqft">Sq Ft</Label>
                                    <Input id="area_sqft" type="number" {...form.register('area_sqft', { valueAsNumber: true })} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Detailed Description</Label>
                                <Textarea id="description" placeholder="Describe the best features of the property..." {...form.register('description')} />
                                {form.formState.errors.description && <p className="text-xs text-red-500">{form.formState.errors.description.message}</p>}
                            </div>

                            <div className="space-y-3">
                                <Label>Popular Amenities</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['WiFi', 'Parking', 'Pool', 'Gym', 'Garden', 'AC', 'Security', 'Balcony'].map(amenity => (
                                        <label key={amenity} className="flex items-center gap-2 rounded-xl border border-zinc-100 p-3 text-sm cursor-pointer hover:bg-zinc-50">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 rounded border-zinc-300 text-indigo-600"
                                                onChange={(e) => {
                                                    const current = form.getValues('amenities')
                                                    if (e.target.checked) {
                                                        form.setValue('amenities', [...current, amenity])
                                                    } else {
                                                        form.setValue('amenities', current.filter(a => a !== amenity))
                                                    }
                                                }}
                                            />
                                            {amenity}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold">Property Media</h1>
                            <p className="text-sm text-zinc-500">Photos are the most important part of your listing.</p>
                        </div>

                        <div className="space-y-4">
                            <div
                                className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 py-12 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/10 cursor-pointer"
                                onClick={() => document.getElementById('image-upload')?.click()}
                            >
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
                                    <ImagePlus className="h-7 w-7" />
                                </div>
                                <p className="text-sm font-semibold">Click to upload photos</p>
                                <p className="mt-1 text-xs text-zinc-500">PNG, JPG up to 10MB (min 1 recommended)</p>
                                <input
                                    id="image-upload"
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageChange}
                                />
                            </div>

                            {previews.length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                    {previews.map((preview, i) => (
                                        <div key={i} className="group relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
                                            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(i)}
                                                className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </button>
                                            {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-indigo-600 px-1 text-[8px] font-bold text-white uppercase">Cover</span>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex gap-4 pt-4">
                    {step > 1 && (
                        <Button type="button" variant="outline" className="flex-1 rounded-xl h-12" onClick={prevStep}>
                            <ChevronLeft className="mr-2 h-4 w-4" /> Back
                        </Button>
                    )}
                    {step < 4 ? (
                        <Button type="button" className="flex-1 rounded-xl h-12" onClick={nextStep}>
                            Next <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button type="submit" className="flex-1 rounded-xl h-12" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Listing Property...
                                </>
                            ) : (
                                'Submit Listing'
                            )}
                        </Button>
                    )}
                </div>
            </form>
        </div>
    )
}
