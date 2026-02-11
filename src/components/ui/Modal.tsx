import React, { type Dispatch, type SetStateAction } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
interface Props{
    isopen:boolean;
    setonOpen: Dispatch<SetStateAction<boolean>>;
    children: React.ReactNode;
    title: string | undefined
}

const Modal = ({isopen, setonOpen, children, title}:Props) => {
  return (
<Dialog open={isopen} onOpenChange={setonOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>
        {children}
      </DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>  )
}

export default Modal