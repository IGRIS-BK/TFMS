import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type Props = {
  isopen: boolean
  setonOpen: React.Dispatch<React.SetStateAction<boolean>>
  title?: string
  children: React.ReactNode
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
