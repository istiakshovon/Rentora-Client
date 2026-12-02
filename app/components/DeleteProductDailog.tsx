'use client'

import { useRouter } from 'next/navigation'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { deleteProduct } from "@/lib/actions/products"
import { useState } from "react"
import { toast } from "@/components/ui/toast"
import { Trash2Icon } from "lucide-react"
import type { Equipment } from "@/lib/types"


export function DeleteProductDailog({ 
  product, 
  onDelete 
}: { 
  product: Equipment; 
  onDelete?: (id: string) => void 
}) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    try {
      const res = await deleteProduct(product._id)
      console.log('deleting', product._id, res)


      if (res && (res.deletedCount > 0 || res.success || res.id)) {
        setOpen(false)
        
        toast.add({
          title: "Post deleted",
          description: "The post has been permanently deleted",
        })

        if (onDelete) {
          onDelete(product._id)
        }

        router.refresh()
      } else {
        toast.add({
          title: "Error",
          description: "Failed to delete the product.",
        })
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="destructive"><Trash2Icon /></Button>}
      />
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete equipment?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete this equipment listing. You cannot undo
            this action.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}
            variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
