"use client"

import { useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Download, X } from "lucide-react"

interface ImageMessageProps {
  imageUrl: string
  filename: string
  timestamp: string
  sender: string
  isOwn: boolean
}

export function ImageMessage({ imageUrl, filename, timestamp, sender, isOwn }: ImageMessageProps) {
  const [showFullImage, setShowFullImage] = useState(false)

  const handleDownload = () => {
    const link = document.createElement("a")
    link.href = imageUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <>
      <div
        className={`max-w-xs lg:max-w-md rounded-lg overflow-hidden cursor-pointer ${
          isOwn ? "bg-blue-500" : "bg-white border border-gray-200"
        }`}
        onClick={() => setShowFullImage(true)}
      >
        {!isOwn && sender && (
          <div className="px-3 pt-2">
            <p className="text-xs font-medium text-gray-600">{sender}</p>
          </div>
        )}

        <div className="p-2">
          <img
            src={imageUrl || "/placeholder.svg"}
            alt={filename}
            className="w-full h-auto rounded max-h-48 object-cover"
            loading="lazy"
          />
        </div>

        <div className={`px-3 pb-2 flex items-center justify-between ${isOwn ? "text-blue-100" : "text-gray-500"}`}>
          <span className="text-xs truncate flex-1">{filename}</span>
          <span className="text-xs ml-2">{timestamp}</span>
        </div>
      </div>

      {/* Full Image Modal */}
      <Dialog open={showFullImage} onOpenChange={setShowFullImage}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10 bg-black/50 text-white hover:bg-black/70"
              onClick={() => setShowFullImage(false)}
            >
              <X className="h-4 w-4" />
            </Button>

            <img
              src={imageUrl || "/placeholder.svg"}
              alt={filename}
              className="w-full h-auto max-h-[80vh] object-contain"
            />

            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{filename}</p>
                  <p className="text-sm opacity-75">
                    Shared by {sender} • {timestamp}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleDownload} className="text-white hover:bg-white/20">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
