import React, { type Dispatch, type SetStateAction } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Props {
  isopen: boolean
  setonOpen: Dispatch<SetStateAction<boolean>>
  children: React.ReactNode
  title?: string
}

const Modal = ({ isopen, setonOpen, children, title }: Props) => {
  return (
    <Dialog open={isopen} onOpenChange={setonOpen}>
      <DialogContent>

        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>

          {/* Only use DialogDescription for TEXT */}
          <DialogDescription>
            Please confirm your action below.
          </DialogDescription>
        </DialogHeader>

        {/* Move children OUTSIDE DialogDescription */}
        <div className="mt-4">
          {children}
        </div>

      </DialogContent>
    </Dialog>
  )
}

export default Modal
