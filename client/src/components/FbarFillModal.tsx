import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { BookOpen, ClipboardPen, ArrowRight, FileText } from "lucide-react";

interface FbarFillModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDownloadGuide: () => void;
  onStartPrefill: () => void;
}

export function FbarFillModal({ open, onOpenChange, onDownloadGuide, onStartPrefill }: FbarFillModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-fbar-fill">
        <DialogHeader>
          <div className="flex items-center gap-2.5 sm:gap-3 mb-1">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-500/10 flex items-center justify-center">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <DialogTitle className="text-lg sm:text-xl">FBAR (FinCEN 114)</DialogTitle>
              <DialogDescription className="mt-0.5">
                Choose how you'd like to get started with your filing
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-2.5 sm:space-y-3 mt-2">
          <button
            type="button"
            className="w-full text-left rounded-xl border border-border p-3.5 sm:p-5 bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onDownloadGuide}
            data-testid="button-fbar-filing-guide"
          >
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-0.5 sm:mb-1">Filing Guide</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  A field-by-field walkthrough of the FBAR form. Explains what each section means, what information goes where, and how to fill it out.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0 mt-1 sm:mt-2" />
            </div>
          </button>

          <button
            type="button"
            className="w-full text-left rounded-xl border border-border p-3.5 sm:p-5 bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onStartPrefill}
            data-testid="button-fbar-prefill-form"
          >
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <ClipboardPen className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-0.5 sm:mb-1">Fill & Download Form</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Answer a few questions about your foreign accounts and download a pre-filled FinCEN 114 ready for submission.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0 mt-1 sm:mt-2" />
            </div>
          </button>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-2">
          This does not constitute tax advice. Review with a qualified professional before filing.
        </p>
      </DialogContent>
    </Dialog>
  );
}
